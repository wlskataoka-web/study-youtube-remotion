# Codex Instructions

This repository is usually edited with Codex first. Before making changes, read:

1. `docs/project-rules.md`
2. The relevant prompt template under `docs/prompts/`

Use these templates by task type:

- Video creation or video fixes: `docs/prompts/codex-video-task.md`
- Bugs, layout issues, or build errors: `docs/prompts/codex-fix-task.md`
- YouTube descriptions, posting copy, or SNS text: `docs/prompts/codex-posting-task.md`
- Thumbnails, cover images, or image paths: `docs/prompts/codex-thumbnail-task.md`

## Work Rules

- Modify only the files needed for the requested task.
- Keep the change scope small.
- Do not broaden the specification or add unrelated behavior.
- Do not change source code, templates, configs, posting settings, environment variables, credentials, or authentication settings unless explicitly requested.
- Never output or modify `.env`, API keys, OAuth tokens, credentials, or other secrets.
- If a rule is unclear, mark it as `未確認` instead of deciding by guesswork.
- After work, summarize changed files and the reason for each change.
- When feasible, run the closest relevant check from `docs/project-rules.md`.

`scripts/review-by-claude.cmd` may exist, but normal operation does not depend on automatic review, hooks, or sub-agent integration.
