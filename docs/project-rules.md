# Project Rules

This file is the shared rule entry point for Codex and Claude Code. Read this before editing, then read the task-specific prompt in `docs/prompts/`.

## Project Shape

- Remotion project for elementary-school math videos.
- Main entry: `src/index.ts`.
- Compositions are defined in `src/Root.tsx`.
- Current compositions:
  - `FractionAddition`: full video, 1920x1080.
  - `FractionAdditionYouTubeShort`: YouTube Short, 1080x1920.
  - `FractionAdditionSnsShort`: SNS Short, 1080x1920.
  - `FractionOverOneThumbnail`: thumbnail, 1920x1080.
- Full video files are under `src/fraction-addition/`.
- Short video files are under `src/short-fraction-addition/`.
- Shared components are under `src/components/`.
- Posting metadata code is under `src/posting/`.
- Thumbnail code is under `src/thumbnails/`.
- VOICEVOX reading rules are under `src/voicevox/`.
- Output files are grouped under `outputs/`.

## Source Of Truth Documents

- General video connection and full-video rules: `docs/video-template-rules.md`.
- Short video rules: `docs/short-video-template.md`.
- Posting copy rules: `docs/posting-copy-rules.md`.
- YouTube posting workflow: `docs/youtube-posting-workflow.md`.
- Thumbnail rules: `docs/thumbnail-rules.md`.
- Fraction series planning notes: `docs/fraction-roadmap.md`.

When these files conflict with older notes, prefer the more specific current document. If the conflict is still unclear, write `未確認` and ask the user instead of guessing.

## Files Not To Change Unless Explicitly Requested

- `package.json`
- `package-lock.json`
- `remotion.config.ts`
- `src/`
- video template implementation files
- `.env*`
- `credentials.json`
- `token.json`
- Remotion, Next.js, Vercel, LINE, Supabase, Google, or YouTube authentication/deployment settings

Do not create `.codex/config.toml` or `.claude/settings.json`.
Do not configure automatic review, hooks, or sub-agent integration.
`scripts/review-by-claude.cmd` may remain, but normal operation does not rely on it.

## Commands

Main commands from `package.json`:

```powershell
npm.cmd run start
npm.cmd run build
npm.cmd run build:full
npm.cmd run build:youtube-short
npm.cmd run build:sns-short
npm.cmd run prepare:outputs
npm.cmd run organize:outputs
```

Relevant checks and generation commands:

```powershell
npm.cmd run check:script-audio
npm.cmd run check:youtube-short-script-audio
npm.cmd run check:sns-short-script-audio
npm.cmd run generate:voicevox
npm.cmd run generate:voicevox:youtube-short
npm.cmd run generate:voicevox:sns-short
npx.cmd tsc --noEmit
```

Thumbnail command:

```powershell
npm.cmd run thumbnail:render:fraction-over-one
```

Posting commands:

```powershell
npm.cmd run posting:create-youtube-draft
npm.cmd run posting:sync-youtube-sheet
npm.cmd run posting:list-approved-youtube
npm.cmd run posting:youtube-dry-run
```

Run the real YouTube upload command only after explicit user approval:

```powershell
npm.cmd run posting:upload-youtube
```

## Video Rules

- Follow `docs/video-template-rules.md` for full videos and video pairs.
- Follow `docs/short-video-template.md` for YouTube Shorts and SNS Shorts.
- Captions are usually one line.
- Use two-line captions only when needed.
- Never show three caption lines at once.
- Keep wording easy for elementary-school viewers.
- Keep board text, captions, voice text, and mouth timing aligned.
- Regenerate VOICEVOX audio after script or voice line changes.
- Required pronunciation fixes must be added to VOICEVOX reading rules as well as `voiceText`.

## Short And Full Video Connection

- The final problem in the YouTube Short must be the same problem as the first quiz in the full video.
- That shared problem must match the current video theme.
- For `答えが1をこえる分数の足し算`, the shared answer must be greater than 1.
- The full video must not mention the Short or assume the viewer watched it.
- The YouTube Short must not reveal the answer to its final problem.
- YouTube Shorts should not rely on comments because elementary-school content may be treated as made for kids.

## Full Video Example Rules

- Each example must show the full problem before explanation starts.
- Do not start an example from only a denominator, numerator, object, or intermediate calculation.
- Rotate concrete objects and representations across examples and videos.
- Each example must include a theme-related observation after the answer.
- Concrete objects must be introduced as whole amount, divided parts, then selected parts.
- Dense visuals such as HP gauges and number lines must use staged or two-line explanations.
- For answers greater than 1, show exactly 1 first, then the extra part beyond 1.
- Number lines must clearly show 0 to 1 as one whole and must mark 1.
- The full video's first quiz and final check problem must be different.
- The final check problem must be new for the viewer and match the current theme.
- For `答えが1をこえる分数の足し算`, the final check answer must be greater than 1.

## Fraction Display Rules

- Visual fractions on boards, diagrams, and thumbnails must use stacked notation with a horizontal bar.
- Numerator is centered above the bar.
- Denominator is centered below the bar.
- Keep fraction styling consistent within a scene.
- Slash notation may be used in captions and voice scripts when useful for reading conversion.

## Character And Voice Rules

- えんぴっち先生 is the teacher and explains gently and clearly.
- けしっぴ is the student and reacts from a child's point of view.
- Use `ピツ` and `えん` naturally, without forcing them into every line.
- Prioritize math clarity over character catchphrases.
- VOICEVOX voices currently used in templates:
  - えんぴっち先生: `ずんだもん`
  - けしっぴ: `白上虎太郎`
- Only the speaking character should open and close the mouth.
- The non-speaking character should stay on `mouth-close.png`.

## Posting Rules

- Follow `docs/posting-copy-rules.md` and `docs/youtube-posting-workflow.md`.
- YouTube descriptions should use えんぴっち先生's guide voice.
- Keep VOICEVOX credits and YouTube hashtags.
- YouTube Short descriptions must include the final problem, answer, short explanation, hashtags, and VOICEVOX credits.
- Do not add AI generation wording to YouTube descriptions unless the rule changes.
- Draft creation leaves `承認` blank.
- Only rows where `承認` is exactly `OK` are upload candidates.
- `posting:youtube-dry-run` is safe for validation.
- `posting:upload-youtube` requires explicit human approval.
- Do not modify already-uploaded YouTube IDs, URLs, uploaded status, or reservation settings unless explicitly requested.

## Thumbnail Rules

- Follow `docs/thumbnail-rules.md`.
- Use a theme-specific base filename for the latest thumbnail.
- Before replacing a thumbnail, back up the existing base file with the next available `-vN` suffix.
- CSV, JSON, and spreadsheet references should normally point to the latest base filename.

## 未確認

- Whether future episodes should be added as new compositions or replace the existing fraction-addition files is 未確認.
- Whether SNS platforms beyond YouTube should be automated is 未確認.
- Whether real YouTube uploads should be run from this workspace during normal work is 未確認 unless the user explicitly approves a specific upload.
- Whether `scripts/review-by-claude.cmd` should be updated or removed is 未確認; leave it as-is unless requested.
