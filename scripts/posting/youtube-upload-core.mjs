import fs from 'node:fs';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {
  LOG_COLUMNS,
  ROOT,
  SHEETS,
  YOUTUBE_COLUMNS,
  YOUTUBE_UPLOAD_SCOPE,
  appendSheetValues,
  getAccessToken,
  getOAuthScopes,
  getSheetValues,
  isApproved,
  readOAuthToken,
  readObjectsFromCsvIfExists,
  rowObjectToArray,
  sheetConfigFromEnv,
  updateSheetValues,
  writeCsv,
  writeJson,
  getPostingRowsPath,
  getYoutubeCsvPath,
} from './posting-utils.mjs';

const youtubeUploadEndpoint = 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status';
const youtubeThumbnailEndpoint = (videoId) =>
  `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}`;
const execFileAsync = promisify(execFile);

const LINE_BOT_PROJECT_DIR =
  process.env.LINE_BOT_PROJECT_DIR ?? 'C:\\Users\\takuy\\Desktop\\enpichi-keshippi-line-bot';
const LINE_BOT_CATEGORY_ARGS = {
  grade: process.env.LINE_BOT_YOUTUBE_GRADE ?? 'grade4',
  subject: process.env.LINE_BOT_YOUTUBE_SUBJECT ?? 'math',
  unit: process.env.LINE_BOT_YOUTUBE_UNIT ?? 'fractions',
  category: process.env.LINE_BOT_YOUTUBE_CATEGORY ?? '',
};

const objectsFromSheetValues = (values) => {
  if (values.length < 2) {
    return [];
  }
  const [header, ...body] = values;
  return body.map((row) => Object.fromEntries(header.map((column, index) => [column, row[index] ?? ''])));
};
const filterRowsByEpisode = (rows) => {
  const episodeId = String(process.env.POSTING_EPISODE_ID ?? process.env.EPISODE_ID_FILTER ?? '').trim();
  if (!episodeId) {
    return rows;
  }
  return rows.filter((row) => row.episode_id === episodeId || row.episodeId === episodeId);
};

export const loadYoutubeRows = async () => {
  if (process.env.POSTING_SOURCE === 'local' || process.env.POSTING_LOCAL_ONLY === '1') {
    return {source: getYoutubeCsvPath(), config: {spreadsheetId: ''}, token: '', rows: filterRowsByEpisode(readObjectsFromCsvIfExists(getYoutubeCsvPath()))};
  }

  const config = sheetConfigFromEnv();
  if (config.spreadsheetId) {
    const token = await getAccessToken();
    const values = await getSheetValues(config, token, SHEETS.youtube);
    return {source: `Google Sheets: ${config.spreadsheetId}`, config, token, rows: filterRowsByEpisode(objectsFromSheetValues(values))};
  }

  return {source: getYoutubeCsvPath(), config, token: '', rows: filterRowsByEpisode(readObjectsFromCsvIfExists(getYoutubeCsvPath()))};
};

const parseBoolean = (value) => ['true', 'TRUE', '1', 'yes', 'YES'].includes(String(value ?? '').trim());

const parseTokyoDateTimeToIso = (value) => {
  const match = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/.exec(String(value ?? '').trim());
  if (!match) {
    throw new Error(`予約公開日時は YYYY/MM/DD HH:mm 形式で入力してください: ${value}`);
  }
  const [, year, month, day, hour, minute] = match;
  const utcMs = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour) - 9, Number(minute));
  return new Date(utcMs).toISOString();
};

const combineDescription = (row) => {
  const description = String(row['説明文'] ?? '').trim();
  const hashtags = String(row['ハッシュタグ'] ?? '').trim();
  if (hashtags && description.includes(hashtags)) {
    return description;
  }
  return [description, hashtags].filter(Boolean).join('\n\n');
};

export const buildYoutubeMetadata = (row) => {
  const privacy = String(row['公開設定'] ?? '').trim();
  const metadata = {
    snippet: {
      title: String(row['タイトル'] ?? '').trim(),
      description: combineDescription(row),
      tags: String(row['ハッシュタグ'] ?? '')
        .split(/\s+/)
        .map((tag) => tag.replace(/^#/, '').trim())
        .filter(Boolean),
      categoryId: '27',
    },
    status: {
      privacyStatus: privacy === 'scheduled' ? 'private' : privacy,
      selfDeclaredMadeForKids: parseBoolean(row['子ども向け設定']),
    },
  };

  if (privacy === 'scheduled') {
    metadata.status.publishAt = parseTokyoDateTimeToIso(row['予約公開日時']);
  }

  return metadata;
};

const requireExistingFile = (label, relativePath, {required}) => {
  const value = String(relativePath ?? '').trim();
  if (!value) {
    if (required) {
      throw new Error(`${label} が空です。`);
    }
    return '';
  }
  const absolutePath = path.resolve(ROOT, value);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`${label} が見つかりません: ${value}`);
  }
  return absolutePath;
};

export const validateYoutubeRow = (row) => {
  const status = String(row['投稿ステータス'] ?? '').trim();
  if (!isApproved(row)) {
    throw new Error(`承認が OK ではありません: ${row.post_id}`);
  }
  if (status === 'uploaded') {
    throw new Error(`投稿ステータス uploaded は対象外です: ${row.post_id}`);
  }
  requireExistingFile('動画ファイルパス', row['動画ファイルパス'], {required: true});
  requireExistingFile('サムネイルパス', row['サムネイルパス'], {required: false});
  if (!String(row['タイトル'] ?? '').trim()) {
    throw new Error(`タイトルが空です: ${row.post_id}`);
  }
  if (!String(row['説明文'] ?? '').trim()) {
    throw new Error(`説明文が空です: ${row.post_id}`);
  }
  const privacy = String(row['公開設定'] ?? '').trim();
  if (!['private', 'unlisted', 'scheduled'].includes(privacy)) {
    throw new Error(`公開設定は private / unlisted / scheduled のいずれかにしてください: ${row.post_id}`);
  }
  if (privacy === 'scheduled' && !String(row['予約公開日時'] ?? '').trim()) {
    throw new Error(`scheduled の場合は予約公開日時が必須です: ${row.post_id}`);
  }
  buildYoutubeMetadata(row);
};

const getApprovedCandidates = (rows) =>
  rows.filter((row) => isApproved(row) && String(row['投稿ステータス'] ?? '').trim() !== 'uploaded');

const tokenHasScope = (scope) => {
  const token = readOAuthToken();
  return String(token?.scope ?? '').split(/\s+/).includes(scope);
};

const youtubeUrlFromVideoId = (videoId) => `https://www.youtube.com/watch?v=${videoId}`;

const getPostingType = (row) =>
  String(
    row.postingType ??
      row.posting_type ??
      row.type ??
      row['投稿種別'] ??
      row[YOUTUBE_COLUMNS[2]] ??
      '',
  ).trim();

const isYoutubeFullVideoRow = (row) => getPostingType(row) === 'youtube_full';

const persistLocalYoutubeRows = (rows) => {
  writeJson(getPostingRowsPath(), rows);
  writeCsv(getYoutubeCsvPath(), [YOUTUBE_COLUMNS, ...rows.map((row) => rowObjectToArray(YOUTUBE_COLUMNS, row))]);
};

const uploadVideo = async ({token, row, metadata}) => {
  const videoPath = path.resolve(ROOT, row['動画ファイルパス']);
  const fileSize = fs.statSync(videoPath).size;
  const initResponse = await fetch(youtubeUploadEndpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': 'video/mp4',
      'X-Upload-Content-Length': String(fileSize),
    },
    body: JSON.stringify(metadata),
  });
  if (!initResponse.ok) {
    throw new Error(`YouTube upload session failed: ${initResponse.status} ${await initResponse.text()}`);
  }
  const uploadUrl = initResponse.headers.get('location');
  if (!uploadUrl) {
    throw new Error('YouTube upload session did not return a Location header.');
  }

  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'video/mp4',
      'Content-Length': String(fileSize),
    },
    body: fs.createReadStream(videoPath),
    duplex: 'half',
  });
  if (!uploadResponse.ok) {
    throw new Error(`YouTube video upload failed: ${uploadResponse.status} ${await uploadResponse.text()}`);
  }
  return uploadResponse.json();
};

const uploadThumbnail = async ({token, row, videoId}) => {
  const thumbnailPath = String(row['サムネイルパス'] ?? '').trim();
  if (!thumbnailPath) {
    return null;
  }
  const absolutePath = path.resolve(ROOT, thumbnailPath);
  const response = await fetch(youtubeThumbnailEndpoint(videoId), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'image/png',
    },
    body: fs.createReadStream(absolutePath),
    duplex: 'half',
  });
  if (!response.ok) {
    throw new Error(`YouTube thumbnail upload failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
};

const updateYoutubeRow = async ({config, token, rows, postId, patch}) => {
  const updatedRows = rows.map((row) => (row.post_id === postId ? {...row, ...patch} : row));
  persistLocalYoutubeRows(updatedRows);
  if (config.spreadsheetId && token) {
    await updateSheetValues(config, token, SHEETS.youtube, [
      YOUTUBE_COLUMNS,
      ...updatedRows.map((row) => rowObjectToArray(YOUTUBE_COLUMNS, row)),
    ]);
  }
  return updatedRows;
};

const lineBotCategoryFromRow = (row) =>
  String(row.lineBotCategory ?? row['LINE Botカテゴリ'] ?? row.episode_id ?? row.episodeId ?? '')
    .trim()
    .replace(/-/g, '_');

export const saveYoutubeFullUrlToLineBot = async ({row, videoId, youtubeUrl}) => {
  if (!isYoutubeFullVideoRow(row)) {
    return {skipped: true, reason: `postingType is ${getPostingType(row) || '(empty)'}`};
  }

  const scriptPath = path.join(LINE_BOT_PROJECT_DIR, 'scripts', 'save-youtube-upload-result.mjs');
  const category = LINE_BOT_CATEGORY_ARGS.category || lineBotCategoryFromRow(row);
  const youtubeTitle = String(process.env.LINE_BOT_YOUTUBE_TITLE ?? row['タイトル'] ?? '').trim();
  const args = [
    scriptPath,
    `--videoId=${videoId}`,
    `--youtubeTitle=${youtubeTitle}`,
    `--label=${youtubeTitle}`,
    `--grade=${LINE_BOT_CATEGORY_ARGS.grade}`,
    `--subject=${LINE_BOT_CATEGORY_ARGS.subject}`,
    `--unit=${LINE_BOT_CATEGORY_ARGS.unit}`,
    `--category=${category}`,
  ];
  const command = `node ${args.map((arg) => JSON.stringify(arg)).join(' ')}`;

  try {
    const {stdout, stderr} = await execFileAsync(process.execPath, args, {
      cwd: LINE_BOT_PROJECT_DIR,
      windowsHide: true,
      maxBuffer: 1024 * 1024,
    });
    console.log(`LINE Bot URL save succeeded: videoId=${videoId} youtubeUrl=${youtubeUrl}`);
    if (stdout.trim()) {
      console.log(stdout.trim());
    }
    if (stderr.trim()) {
      console.warn(stderr.trim());
    }
    return {skipped: false, ok: true, command};
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const stdout = typeof error?.stdout === 'string' ? error.stdout.trim() : '';
    const stderr = typeof error?.stderr === 'string' ? error.stderr.trim() : '';
    console.warn('LINE Bot URL save failed. YouTube upload remains successful.');
    console.warn(`videoId=${videoId}`);
    console.warn(`youtubeUrl=${youtubeUrl}`);
    console.warn(`command=${command}`);
    console.warn(`error=${message}`);
    if (stdout) {
      console.warn(`stdout=${stdout}`);
    }
    if (stderr) {
      console.warn(`stderr=${stderr}`);
    }
    return {skipped: false, ok: false, command, error: message};
  }
};

const appendLog = async ({config, token, row, result, videoId = '', url = '', error = '', command}) => {
  if (!config.spreadsheetId || !token) {
    return;
  }
  const now = new Date().toISOString();
  const logRow = {
    log_id: `${row.post_id}_${Date.now()}`,
    post_id: row.post_id,
    episode_id: row.episode_id,
    platform: 'youtube',
    投稿種別: row['投稿種別'],
    実行日時: now,
    実行結果: result,
    YouTube動画ID: videoId,
    'YouTube URL': url,
    エラー内容: error,
    実行コマンド: command,
    備考: '',
  };
  await appendSheetValues(config, token, SHEETS.log, [rowObjectToArray(LOG_COLUMNS, logRow)]);
};

export const runYoutubeUpload = async ({dryRun}) => {
  const {source, config, token, rows} = await loadYoutubeRows();
  let allRows = rows;
  const candidates = getApprovedCandidates(allRows);
  const oauthScopes = getOAuthScopes();

  console.log(`Source: ${source}`);
  console.log(`Rows: ${rows.length}`);
  console.log(`Approved upload candidates: ${candidates.length}`);
  console.log(`Mode: ${dryRun ? 'dry-run' : 'upload'}`);

  if (!dryRun && (!oauthScopes.includes(YOUTUBE_UPLOAD_SCOPE) || !tokenHasScope(YOUTUBE_UPLOAD_SCOPE))) {
    throw new Error(`YouTube upload scope is missing. Add ${YOUTUBE_UPLOAD_SCOPE} to GOOGLE_OAUTH_SCOPES and regenerate token.json.`);
  }
  const uploadToken = !dryRun ? token || await getAccessToken() : token;

  if (candidates.length === 0) {
    console.log('No rows are eligible. 承認列が OK の行だけが投稿対象です。');
    return;
  }

  for (const row of candidates) {
    validateYoutubeRow(row);
    const metadata = buildYoutubeMetadata(row);
    console.log('---');
    console.log(`post_id: ${row.post_id}`);
    console.log(`投稿種別: ${row['投稿種別']}`);
    console.log(`動画ファイルパス: ${row['動画ファイルパス']}`);
    console.log(`サムネイルパス: ${row['サムネイルパス']}`);
    console.log(`タイトル: ${row['タイトル']}`);
    console.log('説明文:');
    console.log(row['説明文']);
    console.log(`ハッシュタグ: ${row['ハッシュタグ']}`);
    console.log('LINE送信用文:');
    console.log(row['LINE送信用文'] ?? '');
    console.log(`YouTube動画URL: ${row['YouTube動画URL'] ?? row['YouTube URL'] ?? ''}`);
    console.log(`公開設定: ${row['公開設定']}`);
    console.log(`予約公開日時: ${row['予約公開日時']}`);
    console.log(`子ども向け設定: ${row['子ども向け設定']}`);
    console.log('YouTube metadata:');
    console.log(JSON.stringify(metadata, null, 2));

    if (dryRun) {
      continue;
    }

    try {
      const uploaded = await uploadVideo({token: uploadToken, row, metadata});
      const videoId = uploaded.id;
      if (!videoId) {
        throw new Error(`YouTube upload response did not include video id: ${JSON.stringify(uploaded)}`);
      }
      await uploadThumbnail({token: uploadToken, row, videoId});
      const url = youtubeUrlFromVideoId(videoId);
      allRows = await updateYoutubeRow({
        config,
        token,
        rows: allRows,
        postId: row.post_id,
        patch: {
          投稿ステータス: 'uploaded',
          YouTube動画ID: videoId,
          'YouTube URL': url,
          エラー内容: '',
          投稿実行日時: new Date().toISOString(),
        },
      });
      await appendLog({config, token, row, result: 'success', videoId, url, command: 'posting:upload-youtube'});
      console.log(`YouTube upload succeeded: videoId=${videoId} youtubeUrl=${url}`);
      await saveYoutubeFullUrlToLineBot({row, videoId, youtubeUrl: url});
      console.log(`Uploaded: ${url}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      allRows = await updateYoutubeRow({config, token, rows: allRows, postId: row.post_id, patch: {エラー内容: message}});
      await appendLog({config, token, row, result: 'error', error: message, command: 'posting:upload-youtube'});
      throw error;
    }
  }

  if (dryRun) {
    console.log('Dry-run only. No YouTube API upload was executed.');
  }
};
