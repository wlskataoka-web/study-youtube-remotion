import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_FILES,
  DEFAULT_MADE_FOR_KIDS,
  DEFAULT_YOUTUBE_PRIVACY_SETTING,
  EPISODE_ID,
  POSTING_DIR,
  TIMEZONE,
  YOUTUBE_COLUMNS,
  ensureDir,
  getPostingRowsPath,
  getVideoMasterPath,
  getYoutubeCsvPath,
  pickAvailableSchedulePair,
  readJsonIfExists,
  readObjectsFromCsvIfExists,
  rowObjectToArray,
  writeCsv,
  writeJson,
} from './posting-utils.mjs';

const nowDate = () => new Date().toISOString().slice(0, 10);
const FULL_THUMBNAIL_PATH = DEFAULT_FILES.thumbnail;

const assertFileExists = (relativePath) => {
  if (!relativePath) {
    return;
  }
  if (!fs.existsSync(path.join(process.cwd(), relativePath))) {
    throw new Error(`Required file does not exist: ${relativePath}`);
  }
};

const buildShortDescription = ({relatedVideoId = ''}) => {
  const lines = [
    '今日のクイズに挑戦だピツ！',
    '',
    '【最後の問題】',
    '7/5 は、1より大きい？小さい？',
    '',
    '【答え】',
    '1より大きい',
    '',
    '【考え方】',
    '5/5 はぴったり1だピツ。',
    '7/5 は、5/5 より 2/5 多い分数だえん。',
    'だから、7/5 は 1より大きい分数だピツ！',
    '',
    '本編では、えんぴっち先生とけしっぴが、図を使ってもっとゆっくり説明しているえん。',
  ];
  if (relatedVideoId) {
    lines.push(`関連動画: https://www.youtube.com/watch?v=${relatedVideoId}`);
  }
  lines.push('');
  lines.push('使用音声：VOICEVOX:ずんだもん / VOICEVOX:白上虎太郎');
  lines.push('');
  lines.push('#小学生算数 #算数 #分数 #算数クイズ #えんぴっち先生');
  return lines.join('\n');
};

const buildDescription = ({kind, relatedVideoId = ''}) => {
  if (kind === 'youtube_short') {
    return buildShortDescription({relatedVideoId});
  }

  const base = [
    'えんぴっち先生とけしっぴが、1をこえる分数の考え方をやさしく説明するピツ！',
    '',
    '3/3 や 5/5 のように、分母と同じ数だけあるとぴったり1だえん。',
    'そこからさらに分が増えると、1をこえる分数になるピツ！',
    '',
    '「4/3ってどうして1より大きいの？」',
    '「7/5はどこを見るの？」',
    '',
    'そんなポイントを、チョコレートやリボン、ブロックの図でゆっくり確認していくえん。',
    '算数が苦手な子も、一緒に「わかった！」を増やしていくピツ！',
    '',
  ];
  base.push('VOICEVOX: ずんだもん / 白上虎太郎');
  return base.join('\n');
};

const rowsToMarkdown = (row) => `---
post_id: ${row.post_id}
episode_id: ${row.episode_id}
投稿種別: ${row['投稿種別']}
動画ファイルパス: ${row['動画ファイルパス']}
サムネイルパス: ${row['サムネイルパス']}
公開設定: ${row['公開設定']}
予約公開日時: ${row['予約公開日時']}
子ども向け設定: ${row['子ども向け設定']}
承認: ""
投稿ステータス: ${row['投稿ステータス']}
---

# ${row['タイトル']}

## 説明文

${row['説明文']}

## ハッシュタグ

${row['ハッシュタグ']}

## VOICEVOXクレジット

${row['VOICEVOXクレジット']}

## AI生成表記

${row['AI生成表記']}
`;

const main = () => {
  assertFileExists(DEFAULT_FILES.fullVideo);
  assertFileExists(DEFAULT_FILES.youtubeShort);
  assertFileExists(DEFAULT_FILES.snsShort);
  assertFileExists(FULL_THUMBNAIL_PATH);

  const currentPostIds = new Set([`${EPISODE_ID}_youtube_full`, `${EPISODE_ID}_youtube_short`]);
  const existingRows = [
    ...readJsonIfExists(getPostingRowsPath(), []),
    ...readObjectsFromCsvIfExists(getYoutubeCsvPath()),
  ].filter((row) => !currentPostIds.has(row.post_id));
  const schedule = pickAvailableSchedulePair(existingRows);
  const episodeDir = path.join(POSTING_DIR, EPISODE_ID);
  ensureDir(episodeDir);

  const common = {
    episode_id: EPISODE_ID,
    'サムネイルパス': DEFAULT_FILES.thumbnail,
    'VOICEVOXクレジット': 'VOICEVOX: ずんだもん / 白上虎太郎',
    'AI生成表記': '',
    '公開設定': DEFAULT_YOUTUBE_PRIVACY_SETTING,
    '関連動画ID': '',
    '子ども向け設定': DEFAULT_MADE_FOR_KIDS,
    '承認': '',
    '投稿ステータス': 'draft',
    'YouTube動画ID': '',
    'YouTube URL': '',
    'エラー内容': '',
    '投稿実行日時': '',
  };

  const rows = [
    {
      post_id: `${EPISODE_ID}_youtube_full`,
      ...common,
      '投稿種別': 'youtube_full',
      '動画ファイルパス': DEFAULT_FILES.fullVideo,
      'サムネイルパス': FULL_THUMBNAIL_PATH,
      'タイトル': '1をこえる分数ってなに？ 7/5でわかる小学生向け算数',
      '説明文': buildDescription({kind: 'youtube_full'}),
      'ハッシュタグ': '#算数 #小学生 #分数 #仮分数 #勉強',
      '予約公開日時': schedule.youtube_full,
    },
    {
      post_id: `${EPISODE_ID}_youtube_short`,
      ...common,
      '投稿種別': 'youtube_short',
      '動画ファイルパス': DEFAULT_FILES.youtubeShort,
      'タイトル': '4/3は1より大きい？ 小学生向け分数クイズ #Shorts',
      '説明文': buildDescription({kind: 'youtube_short'}),
      'ハッシュタグ': '#小学生算数 #算数 #分数 #算数クイズ #えんぴっち先生',
      '予約公開日時': schedule.youtube_short,
    },
  ];

  const videoMaster = {
    episode_id: EPISODE_ID,
    'テーマ': '1をこえる分数ってなに？',
    '動画タイプ': 'both',
    '本編MP4パス': DEFAULT_FILES.fullVideo,
    'YouTubeショートMP4パス': DEFAULT_FILES.youtubeShort,
    'SNSショートMP4パス': DEFAULT_FILES.snsShort,
    'サムネイルパス': DEFAULT_FILES.thumbnail,
    '作成日': nowDate(),
    '備考': 'YouTube投稿前確認用の下書き。TikTok/Instagram/X/Threadsは未対応。',
  };

  for (const row of rows) {
    const fileName = row['投稿種別'] === 'youtube_full' ? 'youtube_full.md' : 'youtube_short.md';
    fs.writeFileSync(path.join(episodeDir, fileName), rowsToMarkdown(row), 'utf8');
  }

  writeJson(getPostingRowsPath(), rows);
  writeJson(getVideoMasterPath(), videoMaster);
  writeCsv(getYoutubeCsvPath(), [YOUTUBE_COLUMNS, ...rows.map((row) => rowObjectToArray(YOUTUBE_COLUMNS, row))]);

  console.log(`Created YouTube posting drafts in ${path.relative(process.cwd(), episodeDir)}`);
  console.log(`Schedule shift: ${schedule.shiftedDays} day(s)`);
  for (const row of rows) {
    console.log(`${row.post_id}\t${row['投稿種別']}\t${row['公開設定']}\t${row['予約公開日時']}\t承認="${row['承認']}"`);
  }
  console.log('No YouTube API upload was executed.');
};

main();
