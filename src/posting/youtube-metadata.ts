export type YouTubePostingRow = {
  post_id: string;
  投稿種別: string;
  動画ファイルパス: string;
  サムネイルパス: string;
  タイトル: string;
  説明文: string;
  ハッシュタグ: string;
  公開設定: 'private' | 'unlisted' | 'scheduled' | string;
  予約公開日時: string;
  子ども向け設定: string | boolean;
  承認: string;
  投稿ステータス: string;
};

export type YouTubeVideoMetadata = {
  snippet: {
    title: string;
    description: string;
    tags: string[];
    categoryId: string;
  };
  status: {
    privacyStatus: 'private' | 'unlisted' | string;
    selfDeclaredMadeForKids: boolean;
    publishAt?: string;
  };
};

const parseBoolean = (value: string | boolean): boolean =>
  value === true || ['true', 'TRUE', '1', 'yes', 'YES'].includes(String(value).trim());

export const parseTokyoDateTimeToIso = (value: string): string => {
  const match = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/.exec(String(value).trim());
  if (!match) {
    throw new Error(`予約公開日時は YYYY/MM/DD HH:mm 形式で入力してください: ${value}`);
  }
  const [, year, month, day, hour, minute] = match;
  const utcMs = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour) - 9, Number(minute));
  return new Date(utcMs).toISOString();
};

export const buildYouTubeMetadata = (row: YouTubePostingRow): YouTubeVideoMetadata => {
  const privacy = String(row.公開設定 ?? '').trim();
  const hashtags = String(row.ハッシュタグ ?? '').trim();
  const description = String(row.説明文 ?? '').trim();
  const metadata: YouTubeVideoMetadata = {
    snippet: {
      title: String(row.タイトル ?? '').trim(),
      description: hashtags && description.includes(hashtags) ? description : [description, hashtags].filter(Boolean).join('\n\n'),
      tags: hashtags
        .split(/\s+/)
        .map((tag) => tag.replace(/^#/, '').trim())
        .filter(Boolean),
      categoryId: '27',
    },
    status: {
      privacyStatus: privacy === 'scheduled' ? 'private' : privacy,
      selfDeclaredMadeForKids: parseBoolean(row.子ども向け設定),
    },
  };

  if (privacy === 'scheduled') {
    metadata.status.publishAt = parseTokyoDateTimeToIso(row.予約公開日時);
  }

  return metadata;
};
