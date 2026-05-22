# Codex Video Task Prompt

Use this when asking Codex to create or update a full video, YouTube Short, or SNS Short.

Before editing, read:

- `docs/project-rules.md`
- `docs/video-template-rules.md`
- `docs/short-video-template.md`
- `docs/fraction-roadmap.md` when choosing or checking a fraction topic

Task:

```text
ここに依頼内容を書く。
対象: full / YouTube Short / SNS Short / 関連する複数動画
テーマ:
変更したい問題:
変更したい説明:
守ってほしい制約:
```

Rules:

- Modify only the files needed for the requested video change.
- Keep the Short final problem and full first quiz connection rules.
- Do not reveal the YouTube Short final problem answer inside the Short.
- Keep captions to one line when possible, two lines only when needed, never three.
- Keep board math readable and use stacked horizontal-bar fractions for visual fractions.
- If script or voice text changes, regenerate or note the needed VOICEVOX audio step.
- Do not change secrets, auth, deployment settings, or unrelated templates.

After editing, run the closest relevant checks when feasible and summarize changed files.
