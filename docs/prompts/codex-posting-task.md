# Codex Posting Task Prompt

Use this for YouTube titles, descriptions, hashtags, posting drafts, spreadsheet rows, or SNS copy.

Before editing, read:

- `docs/project-rules.md`
- `docs/posting-copy-rules.md`
- `docs/youtube-posting-workflow.md`
- `docs/video-template-rules.md` when the copy references a Short or full video problem

Task:

```text
作りたい文言:
対象: YouTube本編 / YouTubeショート / SNS / 投稿管理データ
動画テーマ:
最後の問題:
答え:
必要なハッシュタグ:
```

Rules:

- Keep えんぴっち先生の案内口調を自然に使う。
- Keep VOICEVOX credits and YouTube hashtags.
- YouTube Short descriptions must include the final problem, answer, and short explanation.
- Do not rely on YouTube comments as the only CTA for elementary-school content.
- Do not add AI generation wording to YouTube descriptions unless explicitly requested.
- Do not upload to YouTube.
- Run `posting:youtube-dry-run` only when validating upload metadata, and run real upload only after explicit approval.
- Never output or modify credentials, tokens, `.env`, or API keys.

After editing, summarize changed files and whether any posting command was run.
