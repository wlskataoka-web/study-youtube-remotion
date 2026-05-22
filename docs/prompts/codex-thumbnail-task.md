# Codex Thumbnail Task Prompt

Use this for thumbnails, cover images, rendered thumbnail paths, or image references.

Before editing, read:

- `docs/project-rules.md`
- `docs/thumbnail-rules.md`
- `docs/video-template-rules.md` for fraction display rules

Task:

```text
作りたいサムネイル:
テーマ:
表示したい問題や文言:
出力ファイル名:
参照する動画:
```

Rules:

- Use a theme-specific base filename for the latest thumbnail.
- Back up an existing base thumbnail with the next available `-vN` suffix before replacing it.
- Keep spreadsheet, CSV, and JSON references pointed at the latest base filename unless requested otherwise.
- Visual fractions must use stacked notation with a horizontal bar.
- Do not change unrelated video templates, posting settings, secrets, or auth files.

Relevant command:

```powershell
npm.cmd run thumbnail:render:fraction-over-one
```

After editing, summarize changed files, output path changes, and whether a thumbnail render was run.
