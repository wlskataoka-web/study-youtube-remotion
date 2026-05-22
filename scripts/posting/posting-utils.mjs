import fs from 'node:fs';
import path from 'node:path';

export const ROOT = process.cwd();
export const POSTING_DIR = path.join(ROOT, 'outputs', 'posting');
export const EPISODE_ID = 'improper-fractions';
export const TIMEZONE = 'Asia/Tokyo';
export const DEFAULT_MADE_FOR_KIDS = 'true';
export const DEFAULT_YOUTUBE_PRIVACY_SETTING = 'scheduled';

export const VIDEO_MASTER_COLUMNS = [
  'episode_id',
  'テーマ',
  '動画タイプ',
  '本編MP4パス',
  'YouTubeショートMP4パス',
  'SNSショートMP4パス',
  'サムネイルパス',
  '作成日',
  '備考',
];

export const YOUTUBE_COLUMNS = [
  'post_id',
  'episode_id',
  'episodeId',
  '投稿種別',
  '動画タイプ',
  '動画ファイルパス',
  'サムネイルパス',
  'サムネイル画像パス',
  'タイトル',
  '説明文',
  'ハッシュタグ',
  'ショート最後の問題',
  '答え',
  '解説',
  'LINE送信用文',
  'VOICEVOXクレジット',
  'AI生成表記',
  '公開設定',
  '予約公開日時',
  '関連動画ID',
  '子ども向け設定',
  '承認',
  '投稿ステータス',
  'YouTube動画ID',
  'YouTube URL',
  'YouTube動画URL',
  'エラー内容',
  '投稿実行日時',
];

export const LOG_COLUMNS = [
  'log_id',
  'post_id',
  'episode_id',
  'platform',
  '投稿種別',
  '実行日時',
  '実行結果',
  'YouTube動画ID',
  'YouTube URL',
  'エラー内容',
  '実行コマンド',
  '備考',
];

export const SETTINGS_COLUMNS = ['key', 'value', '備考'];

export const GOOGLE_SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
export const YOUTUBE_UPLOAD_SCOPE = 'https://www.googleapis.com/auth/youtube.upload';

export const SHEETS = {
  videoMaster: '動画マスター',
  youtube: 'YouTube投稿管理',
  log: '投稿ログ',
  settings: '設定',
};

export const DEFAULT_FILES = {
  fullVideo: 'outputs/videos/full/fraction-addition.mp4',
  youtubeShort: 'outputs/videos/youtube-short/fraction-addition-youtube-short.mp4',
  snsShort: 'outputs/videos/sns-short/fraction-addition-sns-short.mp4',
  thumbnail: 'outputs/images/other/improper-fractions-thumbnail.png',
};

export const DEFAULT_SCHEDULE = {
  youtube_full: '2026/05/23 18:00',
  youtube_short: '2026/05/24 18:00',
};

export const ensureDir = (dir) => fs.mkdirSync(dir, {recursive: true});

export const readJsonIfExists = (filePath, fallback) => {
  if (!fs.existsSync(filePath)) {
    return fallback;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

export const writeJson = (filePath, data) => {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
};

export const toCsv = (rows) =>
  rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value ?? '');
          return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(','),
    )
    .join('\n');

export const writeCsv = (filePath, rows) => {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, `${toCsv(rows)}\n`, 'utf8');
};

export const rowObjectToArray = (columns, row) => columns.map((column) => row[column] ?? '');

export const normalizeApproval = (value) => String(value ?? '').trim();

export const isApproved = (row) => normalizeApproval(row['承認']) === 'OK';

export const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (quoted) {
      if (char === '"' && next === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (char !== '\r') {
      cell += char;
    }
  }

  if (cell || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
};

export const readObjectsFromCsvIfExists = (filePath) => {
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const rows = parseCsv(fs.readFileSync(filePath, 'utf8')).filter((row) => row.some(Boolean));
  if (rows.length < 2) {
    return [];
  }
  const [header, ...body] = rows;
  return body.map((row) => Object.fromEntries(header.map((column, index) => [column, row[index] ?? ''])));
};

export const addDays = (dateTime, days) => {
  const match = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/.exec(dateTime);
  if (!match) {
    throw new Error(`Invalid schedule date: ${dateTime}`);
  }
  const [, year, month, day, hour, minute] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days, hour, minute));
  return `${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${String(date.getUTCDate()).padStart(2, '0')} ${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`;
};

const PUBLISH_HOUR_JST = 15;

const tokyoDateParts = (date) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const value = (type) => Number(parts.find((part) => part.type === type)?.value);
  return {
    year: value('year'),
    month: value('month'),
    day: value('day'),
    hour: value('hour'),
    minute: value('minute'),
  };
};

const jstSlotToDate = ({year, month, day}) => new Date(Date.UTC(year, month - 1, day, PUBLISH_HOUR_JST - 9, 0));

const formatJstSlot = (date) => {
  const {year, month, day} = tokyoDateParts(date);
  return `${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')} ${String(PUBLISH_HOUR_JST).padStart(2, '0')}:00`;
};

const addDaysToDate = (date, days) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

const usedPublishSlots = (existingRows) => new Set(
  existingRows
    .map((row) => row['予約公開日時'])
    .filter(Boolean),
);

export const findNextAvailable15JstSlot = (existingRows, {now = new Date(), startDate = null} = {}) => {
  const used = usedPublishSlots(existingRows);
  const currentParts = tokyoDateParts(now);
  let candidate = startDate ?? jstSlotToDate(currentParts);

  if (!startDate && now.getTime() >= candidate.getTime()) {
    candidate = addDaysToDate(candidate, 1);
  }

  while (used.has(formatJstSlot(candidate))) {
    candidate = addDaysToDate(candidate, 1);
  }

  return formatJstSlot(candidate);
};

export const getNextAvailablePublishSlot = findNextAvailable15JstSlot;

export const assignYouTubePublishSchedule = (existingRows, {now = new Date()} = {}) => {
  const youtubeRows = existingRows.filter((row) => ['youtube_full', 'youtube_short'].includes(row['投稿種別']));
  const youtubeFull = findNextAvailable15JstSlot(youtubeRows, {now});
  const youtubeShort = findNextAvailable15JstSlot(
    [...youtubeRows, {'予約公開日時': youtubeFull}],
    {now, startDate: addDaysToDate(jstSlotToDate(tokyoDateParts(new Date(Date.UTC(
      Number(youtubeFull.slice(0, 4)),
      Number(youtubeFull.slice(5, 7)) - 1,
      Number(youtubeFull.slice(8, 10)),
      PUBLISH_HOUR_JST - 9,
      0,
    )))), 1)},
  );

  return {
    youtube_full: youtubeFull,
    youtube_short: youtubeShort,
    shiftedDays: 0,
  };
};

export const pickAvailableSchedulePair = assignYouTubePublishSchedule;

export const getPostingRowsPath = () => path.join(POSTING_DIR, 'youtube-posting-rows.json');
export const getVideoMasterPath = () => path.join(POSTING_DIR, 'video-master-row.json');
export const getYoutubeCsvPath = () => path.join(POSTING_DIR, 'youtube-posting-management.csv');
export const getVideoMasterCsvPath = () => path.join(POSTING_DIR, 'video-master.csv');
export const getOAuthCredentialsPath = () => path.join(ROOT, 'credentials.json');
export const getOAuthTokenPath = () => path.join(ROOT, 'token.json');

const loadEnvFile = (filePath) => {
  if (!fs.existsSync(filePath)) {
    return;
  }
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }
    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] ??= value;
  }
};

export const loadLocalEnv = () => {
  loadEnvFile(path.join(ROOT, '.env'));
  loadEnvFile(path.join(ROOT, '.env.local'));
};

export const sheetConfigFromEnv = () => ({
  ...(loadLocalEnv(), {}),
  spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID ?? process.env.GOOGLE_SHEET_ID ?? process.env.SPREADSHEET_ID ?? '',
});

export const getOAuthScopes = () => {
  loadLocalEnv();
  const scopes = process.env.GOOGLE_OAUTH_SCOPES;
  if (scopes) {
    return scopes
      .split(/[,\s]+/)
      .map((scope) => scope.trim())
      .filter(Boolean);
  }
  return [GOOGLE_SHEETS_SCOPE];
};

export const readOAuthClient = () => {
  const credentialsPath = getOAuthCredentialsPath();
  if (!fs.existsSync(credentialsPath)) {
    throw new Error(`OAuth credentials not found: ${credentialsPath}`);
  }
  const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
  const client = credentials.installed ?? credentials.web;
  if (!client?.client_id || !client?.client_secret) {
    throw new Error('credentials.json must contain an installed or web OAuth client.');
  }
  return {
    clientId: client.client_id,
    clientSecret: client.client_secret,
    redirectUris: client.redirect_uris ?? [],
  };
};

export const readOAuthToken = () => readJsonIfExists(getOAuthTokenPath(), null);

export const writeOAuthToken = (token) => writeJson(getOAuthTokenPath(), token);

const tokenEndpoint = 'https://oauth2.googleapis.com/token';

export const createOAuthAuthorizationUrl = ({redirectUri, state, scopes = getOAuthScopes()}) => {
  const client = readOAuthClient();
  const params = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};

export const exchangeOAuthCode = async ({code, redirectUri}) => {
  const client = readOAuthClient();
  const params = new URLSearchParams({
    code,
    client_id: client.clientId,
    client_secret: client.clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });
  const response = await fetch(tokenEndpoint, {method: 'POST', body: params});
  if (!response.ok) {
    throw new Error(`OAuth code exchange failed: ${response.status} ${await response.text()}`);
  }
  const body = await response.json();
  const token = {
    ...body,
    expires_at: Date.now() + Number(body.expires_in ?? 0) * 1000,
  };
  writeOAuthToken(token);
  return token;
};

export const refreshOAuthToken = async (token = readOAuthToken()) => {
  if (!token?.refresh_token) {
    throw new Error('OAuth refresh token not found. Run: npm.cmd run posting:auth-google-oauth');
  }
  const client = readOAuthClient();
  const params = new URLSearchParams({
    client_id: client.clientId,
    client_secret: client.clientSecret,
    refresh_token: token.refresh_token,
    grant_type: 'refresh_token',
  });
  const response = await fetch(tokenEndpoint, {method: 'POST', body: params});
  if (!response.ok) {
    throw new Error(`OAuth token refresh failed: ${response.status} ${await response.text()}`);
  }
  const body = await response.json();
  const refreshed = {
    ...token,
    ...body,
    refresh_token: token.refresh_token,
    expires_at: Date.now() + Number(body.expires_in ?? 0) * 1000,
  };
  writeOAuthToken(refreshed);
  return refreshed;
};

export const getAccessToken = async () => {
  const token = readOAuthToken();
  if (!token) {
    throw new Error('OAuth token not found. Run: npm.cmd run posting:auth-google-oauth');
  }
  if (token.access_token && Number(token.expires_at ?? 0) > Date.now() + 60_000) {
    return token.access_token;
  }
  const refreshed = await refreshOAuthToken(token);
  return refreshed.access_token;
};

const sheetsFetch = async (config, token, endpoint, options = {}) => {
  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });
  if (!response.ok) {
    throw new Error(`Sheets API failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
};

export const getSpreadsheet = async (config, token) => sheetsFetch(config, token, '');

export const ensureSheets = async (config, token, sheetNames) => {
  const spreadsheet = await getSpreadsheet(config, token);
  const existing = new Set(spreadsheet.sheets.map((sheet) => sheet.properties.title));
  const requests = sheetNames
    .filter((title) => !existing.has(title))
    .map((title) => ({addSheet: {properties: {title}}}));
  if (requests.length === 0) {
    return;
  }
  await sheetsFetch(config, token, ':batchUpdate', {
    method: 'POST',
    body: JSON.stringify({requests}),
  });
};

export const getSheetValues = async (config, token, sheetName) => {
  const encodedRange = encodeURIComponent(`'${sheetName}'`);
  const response = await sheetsFetch(config, token, `/values/${encodedRange}`);
  return response.values ?? [];
};

export const updateSheetValues = async (config, token, sheetName, rows) => {
  const sheetRange = encodeURIComponent(`'${sheetName}'`);
  await sheetsFetch(config, token, `/values/${sheetRange}:clear`, {
    method: 'POST',
    body: JSON.stringify({}),
  });

  const encodedRange = encodeURIComponent(`'${sheetName}'!A1`);
  await sheetsFetch(config, token, `/values/${encodedRange}?valueInputOption=USER_ENTERED`, {
    method: 'PUT',
    body: JSON.stringify({range: `'${sheetName}'!A1`, majorDimension: 'ROWS', values: rows}),
  });
};

export const appendSheetValues = async (config, token, sheetName, rows) => {
  const encodedRange = encodeURIComponent(`'${sheetName}'!A1`);
  await sheetsFetch(config, token, `/values/${encodedRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`, {
    method: 'POST',
    body: JSON.stringify({range: `'${sheetName}'!A1`, majorDimension: 'ROWS', values: rows}),
  });
};

export const mergeRowsByKey = (columns, existingRows, incomingRows, keyColumn) => {
  const existingObjects = existingRows.length > 1
    ? existingRows.slice(1).map((row) => Object.fromEntries(columns.map((column, index) => [column, row[index] ?? ''])))
    : [];
  const merged = new Map(existingObjects.map((row) => [row[keyColumn], row]));

  for (const incoming of incomingRows) {
    const current = merged.get(incoming[keyColumn]) ?? {};
    merged.set(incoming[keyColumn], {...current, ...incoming});
  }

  return [columns, ...Array.from(merged.values()).map((row) => rowObjectToArray(columns, row))];
};
