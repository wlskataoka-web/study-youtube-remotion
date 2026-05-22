import {
  LOG_COLUMNS,
  SETTINGS_COLUMNS,
  SHEETS,
  VIDEO_MASTER_COLUMNS,
  YOUTUBE_COLUMNS,
  DEFAULT_MADE_FOR_KIDS,
  DEFAULT_YOUTUBE_PRIVACY_SETTING,
  getAccessToken,
  getOAuthCredentialsPath,
  getOAuthTokenPath,
  getPostingRowsPath,
  getSheetValues,
  getVideoMasterCsvPath,
  getVideoMasterPath,
  getYoutubeCsvPath,
  mergeRowsByKey,
  pickAvailableSchedulePair,
  readJsonIfExists,
  readObjectsFromCsvIfExists,
  rowObjectToArray,
  sheetConfigFromEnv,
  updateSheetValues,
  ensureSheets,
  writeCsv,
  writeJson,
} from './posting-utils.mjs';

const defaultSettingsRows = [
  {key: 'youtube_default_privacy_status', value: DEFAULT_YOUTUBE_PRIVACY_SETTING, '備考': '初期設定。本編・YouTubeショートとも予約公開。APIではprivacyStatus=private + publishAtで扱う。'},
  {key: 'default_made_for_kids', value: DEFAULT_MADE_FOR_KIDS, '備考': '小学生向け算数チャンネルのため通常はtrue。投稿ごとに子ども向け設定列で確認する。'},
  {key: 'youtube_shorts_comment_policy', value: 'do_not_depend_on_comments', '備考': '子ども向け設定ではコメントが使えない可能性があるため、YouTubeショートはコメント誘導に頼らない。'},
  {key: 'voicevox_credit', value: 'VOICEVOX: ずんだもん / 白上虎太郎', '備考': '説明文に入れる共通クレジット。'},
  {key: 'timezone', value: 'Asia/Tokyo', '備考': '予約公開日時の運用タイムゾーン。'},
  {key: 'enabled_platforms', value: 'youtube', '備考': '今回はYouTubeのみ。SNS自動投稿は未実装。'},
];

const PRESERVED_YOUTUBE_COLUMNS = [
  '承認',
  '投稿ステータス',
  'YouTube動画ID',
  'YouTube URL',
  'エラー内容',
  '投稿実行日時',
];

const main = async () => {
  let youtubeRows = readJsonIfExists(getPostingRowsPath(), []);
  const videoMaster = readJsonIfExists(getVideoMasterPath(), null);
  const videoMasterRows = readObjectsFromCsvIfExists(getVideoMasterCsvPath());

  if ((!videoMaster && videoMasterRows.length === 0) || youtubeRows.length === 0) {
    throw new Error('Draft rows not found. Run: node scripts/posting/create-youtube-draft.mjs');
  }

  const config = sheetConfigFromEnv();
  let token = '';
  if (config.spreadsheetId) {
    try {
      token = await getAccessToken();
    } catch (error) {
      console.log(`OAuth token is not ready: ${error.message}`);
    }
  }

  if (!config.spreadsheetId || !token) {
    writeCsv(getVideoMasterCsvPath(), [VIDEO_MASTER_COLUMNS, ...(videoMasterRows.length ? videoMasterRows : [videoMaster]).map((row) => rowObjectToArray(VIDEO_MASTER_COLUMNS, row))]);
    writeCsv(getYoutubeCsvPath(), [YOUTUBE_COLUMNS, ...youtubeRows.map((row) => rowObjectToArray(YOUTUBE_COLUMNS, row))]);
    console.log('Google Sheets OAuth setup is incomplete. Wrote local CSV preview files only:');
    console.log(`- spreadsheetId: ${config.spreadsheetId ? 'set' : 'missing'}`);
    console.log(`- credentials.json: ${readJsonIfExists(getOAuthCredentialsPath(), null) ? 'set' : 'missing'}`);
    console.log(`- token.json: ${readJsonIfExists(getOAuthTokenPath(), null) ? 'set' : 'missing'}`);
    console.log(`- ${getVideoMasterCsvPath()}`);
    console.log(`- ${getYoutubeCsvPath()}`);
    console.log('Run npm.cmd run posting:auth-google-oauth after placing OAuth credentials.json in the project root.');
    console.log('No YouTube API upload was executed.');
    return;
  }

  await ensureSheets(config, token, [SHEETS.videoMaster, SHEETS.youtube, SHEETS.log, SHEETS.settings]);

  const existingVideoMaster = await getSheetValues(config, token, SHEETS.videoMaster);
  const existingYoutube = await getSheetValues(config, token, SHEETS.youtube);
  const existingLog = await getSheetValues(config, token, SHEETS.log);
  const existingSettings = await getSheetValues(config, token, SHEETS.settings);
  const existingYoutubeObjects = existingYoutube.length > 1
    ? existingYoutube
        .slice(1)
        .map((row) => Object.fromEntries(YOUTUBE_COLUMNS.map((column, index) => [column, row[index] ?? ''])))
    : [];
  const currentPostIds = new Set(youtubeRows.map((row) => row.post_id));
  const schedule = pickAvailableSchedulePair(existingYoutubeObjects.filter((row) => !currentPostIds.has(row.post_id)));
  const existingByPostId = new Map(existingYoutubeObjects.map((row) => [row.post_id, row]));
  youtubeRows = youtubeRows.map((row) => ({
    ...row,
    '予約公開日時': row['予約公開日時'] || schedule[row['投稿種別']] || '',
  }));
  youtubeRows = youtubeRows.map((row) => {
    const existing = existingByPostId.get(row.post_id);
    if (!existing) {
      return row;
    }
    const preserved = {};
    for (const column of PRESERVED_YOUTUBE_COLUMNS) {
      if (existing[column]) {
        preserved[column] = existing[column];
      }
    }
    return {...row, ...preserved};
  });
  writeJson(getPostingRowsPath(), youtubeRows);
  const incomingVideoMasterRows = videoMasterRows.length ? videoMasterRows : [videoMaster];
  writeCsv(getVideoMasterCsvPath(), [VIDEO_MASTER_COLUMNS, ...incomingVideoMasterRows.map((row) => rowObjectToArray(VIDEO_MASTER_COLUMNS, row))]);
  writeCsv(getYoutubeCsvPath(), [YOUTUBE_COLUMNS, ...youtubeRows.map((row) => rowObjectToArray(YOUTUBE_COLUMNS, row))]);

  await updateSheetValues(
    config,
    token,
    SHEETS.videoMaster,
    mergeRowsByKey(VIDEO_MASTER_COLUMNS, existingVideoMaster, incomingVideoMasterRows, 'episode_id'),
  );

  await updateSheetValues(
    config,
    token,
    SHEETS.youtube,
    mergeRowsByKey(YOUTUBE_COLUMNS, existingYoutube, youtubeRows, 'post_id'),
  );

  if (existingLog.length === 0) {
    await updateSheetValues(config, token, SHEETS.log, [LOG_COLUMNS]);
  }

  if (existingSettings.length === 0) {
    await updateSheetValues(config, token, SHEETS.settings, [
      SETTINGS_COLUMNS,
      ...defaultSettingsRows.map((row) => rowObjectToArray(SETTINGS_COLUMNS, row)),
    ]);
  }

  console.log(`Synced ${youtubeRows.length} YouTube draft row(s) to spreadsheet ${config.spreadsheetId}.`);
  console.log(`Schedule shift: ${schedule.shiftedDays} day(s)`);
  console.log('Existing 承認 / 投稿ステータス values are preserved when syncing existing rows.');
  console.log('Rows are uploadable only when 承認 is OK.');
  console.log('No YouTube API upload was executed.');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
