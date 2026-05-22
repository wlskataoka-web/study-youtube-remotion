# Codex Fix Task Prompt

Use this for bugs, display issues, timing issues, audio/script mismatches, or build errors.

Before editing, read:

- `docs/project-rules.md`
- The specific rule document related to the issue:
  - video/layout: `docs/video-template-rules.md`
  - Short behavior: `docs/short-video-template.md`
  - posting: `docs/youtube-posting-workflow.md`
  - thumbnail: `docs/thumbnail-rules.md`

Task:

```text
不具合:
再現手順:
期待する状態:
対象ファイルや画面:
```

Rules:

- Fix the smallest confirmed cause.
- Do not rewrite templates or refactor unrelated code.
- Do not change `package.json`, `src/`, `remotion.config.ts`, or template source unless the fix explicitly requires it.
- If the cause is unclear, investigate first and mark assumptions as `未確認`.
- Do not touch secrets, auth, deployment settings, or generated credentials.

Checks:

```powershell
npx.cmd tsc --noEmit
npm.cmd run check:script-audio
npm.cmd run check:youtube-short-script-audio
npm.cmd run check:sns-short-script-audio
```

Run only the checks relevant to the fix, then summarize changed files and verification.
