# YouTube Posting Workflow

投稿文のルールは `docs/posting-copy-rules.md` も参照する。

This workflow creates YouTube posting drafts and syncs them to a review spreadsheet.

It does not upload videos to YouTube. TikTok, Instagram, X, and Threads automation are also out of scope for this phase.

## Scope

Implemented:

- Create YouTube full and YouTube Short posting drafts under `outputs/posting/`
- Create row data for the `動画マスター` and `YouTube投稿管理` sheets
- Sync rows to Google Sheets when credentials are configured
- Write local CSV preview files when Google Sheets credentials are not configured
- List rows where `承認` is exactly `OK`

Not implemented:

- YouTube API upload
- Public publishing
- Scheduled publishing execution
- TikTok / Instagram / X / Threads posting

## Spreadsheet Tabs

The spreadsheet uses these tabs:

- `動画マスター`
- `YouTube投稿管理`
- `投稿ログ`
- `設定`

Future SNS posting tabs can be added later, for example:

- `TikTok投稿管理`
- `Instagram投稿管理`
- `X投稿管理`
- `Threads投稿管理`

## 動画マスター Columns

```text
episode_id
テーマ
動画タイプ
本編MP4パス
YouTubeショートMP4パス
SNSショートMP4パス
サムネイルパス
作成日
備考
```

## YouTube投稿管理 Columns

```text
post_id
episode_id
投稿種別
動画ファイルパス
サムネイルパス
タイトル
説明文
ハッシュタグ
VOICEVOXクレジット
AI生成表記
公開設定
予約公開日時
関連動画ID
子ども向け設定
承認
投稿ステータス
YouTube動画ID
YouTube URL
エラー内容
投稿実行日時
```

## Approval Rules

Only rows where `承認` is exactly `OK` are upload candidates.

These values are not upload candidates:

- blank
- `NG`
- `確認中`
- `ok`
- `ＯＫ`

Draft creation intentionally leaves `承認` blank.

## Made For Kids Policy

This channel is an elementary-school math channel. The default value for `子ども向け設定` is `true`.

Operational policy:

- Normal math lesson videos use `madeForKids = true`.
- Future YouTube API upload code should read the `子ども向け設定` column and pass it as the made-for-kids setting.
- Keep the `子ども向け設定` column fixed in `YouTube投稿管理` so each post can still be reviewed.
- If a future video is for parents, guardians, or channel operations rather than children, set the row to `false` during spreadsheet review.
- YouTube Shorts must not depend on comment prompts because comments may be unavailable for made-for-kids videos.

## Default Publishing Settings

Initial rows use these settings:

- Full video: `scheduled`
- YouTube Short: `scheduled`
- Made for kids: `true`
- Full video scheduled review time: `2026/05/20 18:00`
- YouTube Short scheduled review time: `2026/05/21 18:00`

When a future YouTube API upload implementation handles `公開設定 = scheduled`, it must send:

```text
privacyStatus: private
publishAt: 予約公開日時
```

The spreadsheet value stays `scheduled` so humans can distinguish scheduled uploads from ordinary private uploads.

If either datetime is already used by an existing YouTube posting row, both dates are shifted back by one day until both are free.

Example:

```text
Full:          2026/05/21 18:00
YouTube Short: 2026/05/22 18:00
```

## Commands

Create local Markdown drafts and row data:

```powershell
npm.cmd run posting:create-youtube-draft
```

Sync to Google Sheets, or write local CSV previews if credentials are not configured:

```powershell
npm.cmd run posting:sync-youtube-sheet
```

List upload candidates. This only lists rows and never uploads:

```powershell
npm.cmd run posting:list-approved-youtube
```

Preview approved YouTube uploads. This validates rows and prints the metadata that would be sent to YouTube, but never uploads:

```powershell
npm.cmd run posting:youtube-dry-run
```

Run the real YouTube upload only after explicit approval:

```powershell
npm.cmd run posting:upload-youtube
```

## Google OAuth Credentials

Google Sheets sync uses user OAuth. Service account keys are not used because some Google Workspace organizations block service account key creation.

Create an OAuth client in Google Cloud Console and save the downloaded file as:

```text
credentials.json
```

Then authenticate once:

```powershell
npm.cmd run posting:auth-google-oauth
```

The auth command opens a browser URL and writes:

```text
token.json
```

Do not commit these files:

```text
credentials.json
token.json
```

The spreadsheet ID is read from `.env.local`:

```powershell
$env:GOOGLE_SHEETS_SPREADSHEET_ID = "..."
```

Current default OAuth scope:

```text
https://www.googleapis.com/auth/spreadsheets
```

YouTube upload requires this additional scope:

```text
https://www.googleapis.com/auth/youtube.upload
```

Before running the real upload command, set both scopes and regenerate `token.json`:

```text
GOOGLE_OAUTH_SCOPES=https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/youtube.upload
```

Then delete `token.json` and run:

```powershell
npm.cmd run posting:auth-google-oauth
```

If OAuth setup is incomplete, `sync-youtube-sheet.mjs` writes these preview files instead:

```text
outputs/posting/video-master.csv
outputs/posting/youtube-posting-management.csv
```

## Generated Files

Draft command output:

```text
outputs/posting/fraction-over-one-001/youtube_full.md
outputs/posting/fraction-over-one-001/youtube_short.md
outputs/posting/video-master-row.json
outputs/posting/youtube-posting-rows.json
outputs/posting/youtube-posting-management.csv
```

## YouTube Upload Safety Notes

- `posting:youtube-dry-run` does not call the YouTube upload API.
- `posting:upload-youtube` must only be run after explicit human approval.
- `承認` is blank by default.
- Listing approved rows does not upload anything.
- `承認 = OK` の行だけ対象にする。
- `投稿ステータス = uploaded` の行は対象外にする。
- 動画ファイルが存在しない場合はエラーにする。
- タイトル・説明文が空ならエラーにする。
- `scheduled` の場合は予約公開日時を必須にする。
- `scheduled` はYouTube API送信時に `privacyStatus: private` と `publishAt` に変換する。
- 投稿成功後のみ、YouTube動画ID、YouTube URL、投稿ステータス、投稿実行日時を書き戻す。
- 失敗時はエラー内容を投稿ログに書き戻す。
