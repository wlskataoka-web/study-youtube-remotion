import {
  SHEETS,
  YOUTUBE_COLUMNS,
  getAccessToken,
  getPostingRowsPath,
  getSheetValues,
  getYoutubeCsvPath,
  isApproved,
  readJsonIfExists,
  readObjectsFromCsvIfExists,
  sheetConfigFromEnv,
} from './posting-utils.mjs';

const objectsFromSheetValues = (values) => {
  if (values.length < 2) {
    return [];
  }
  const [header, ...body] = values;
  return body.map((row) => Object.fromEntries(header.map((column, index) => [column, row[index] ?? ''])));
};

const loadRows = async () => {
  const config = sheetConfigFromEnv();
  if (config.spreadsheetId) {
    try {
      const token = await getAccessToken();
      const values = await getSheetValues(config, token, SHEETS.youtube);
      return {source: `Google Sheets: ${config.spreadsheetId}`, rows: objectsFromSheetValues(values)};
    } catch (error) {
      console.log(`Google Sheets OAuth is not ready: ${error.message}`);
    }
  }

  const csvRows = readObjectsFromCsvIfExists(getYoutubeCsvPath());
  if (csvRows.length > 0) {
    return {source: getYoutubeCsvPath(), rows: csvRows};
  }

  return {source: getPostingRowsPath(), rows: readJsonIfExists(getPostingRowsPath(), [])};
};

const main = async () => {
  const {source, rows} = await loadRows();
  const approvedRows = rows.filter((row) => {
    const status = String(row['投稿ステータス'] ?? '').trim();
    return isApproved(row) && status !== 'uploaded';
  });

  console.log(`Source: ${source}`);
  console.log(`Rows: ${rows.length}`);
  console.log(`Approved upload candidates: ${approvedRows.length}`);

  if (approvedRows.length === 0) {
    console.log('No rows are eligible. 承認列が OK の行だけが投稿対象です。');
    console.log('No YouTube API upload was executed.');
    return;
  }

  console.log('投稿対象:');
  for (const row of approvedRows) {
    const missing = YOUTUBE_COLUMNS.filter((column) => !(column in row));
    if (missing.length > 0) {
      console.log(`- ${row.post_id ?? '(post_id missing)'}: missing columns: ${missing.join(', ')}`);
      continue;
    }
    console.log(`- post_id: ${row.post_id}`);
    console.log(`  投稿種別: ${row['投稿種別']}`);
    console.log(`  タイトル: ${row['タイトル']}`);
    console.log(`  動画ファイルパス: ${row['動画ファイルパス']}`);
    console.log(`  公開設定: ${row['公開設定']}`);
    console.log(`  予約公開日時: ${row['予約公開日時']}`);
    console.log(`  子ども向け設定: ${row['子ども向け設定']}`);
  }

  console.log('This is a listing command only. No YouTube API upload was executed.');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
