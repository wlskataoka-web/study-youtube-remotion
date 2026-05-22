export const GOOGLE_SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
export const YOUTUBE_UPLOAD_SCOPE = 'https://www.googleapis.com/auth/youtube.upload';

export type YouTubeUploadMode = 'dry-run' | 'upload';

export type YouTubeUploadResult = {
  videoId: string;
  url: string;
};

export const youtubeVideoUrl = (videoId: string): string => `https://www.youtube.com/watch?v=${videoId}`;

