# Claude Code Instructions

This repository may be edited with Claude Code when Codex is unavailable. Before making changes, read:

1. `docs/project-rules.md`
2. The relevant prompt template under `docs/prompts/`

Use these templates by task type:

- Video creation or video fixes: `docs/prompts/codex-video-task.md`
- Bugs, layout issues, or build errors: `docs/prompts/codex-fix-task.md`
- YouTube descriptions, posting copy, or SNS text: `docs/prompts/codex-posting-task.md`
- Thumbnails, cover images, or image paths: `docs/prompts/codex-thumbnail-task.md`

## Work Rules

- Follow the same rules as Codex so either tool can continue the other tool's work.
- Modify only the files needed for the requested task.
- Keep the change scope small and avoid unrelated refactors.
- Do not change source code, templates, configs, posting settings, environment variables, credentials, or authentication settings unless explicitly requested.
- Never output or modify `.env`, API keys, OAuth tokens, credentials, or other secrets.
- If asked for a review, review the current diff first and do not edit files unless the user asks for fixes.
- If there are no major review findings, reply with `大きな問題なし`.

`scripts/review-by-claude.cmd` may remain in the repository, but normal operation should not rely on automatic review, hooks, or sub-agent integration.
