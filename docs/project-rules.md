# Project Rules

This file is the shared rule entry point for Codex and Claude Code. Read this before editing, then read the task-specific prompt in `docs/prompts/`.

## Project Shape

- Remotion project for elementary-school math videos.
- The project is also adding junior-high social studies Shorts as a separate template path. Existing elementary math rules and templates remain in place unless explicitly changed.
- Main entry: `src/index.ts`.
- Compositions are defined in `src/Root.tsx`.
- Current compositions:
  - `FractionAddition`: full video, 1920x1080.
  - `FractionAdditionYouTubeShort`: YouTube Short, 1080x1920.
  - `FractionAdditionSnsShort`: SNS Short, 1080x1920.
  - `FractionOverOneThumbnail`: thumbnail, 1920x1080.
  - `NumberIntroduction`: full video, 1920x1080.
  - `NumberIntroductionYouTubeShort`: YouTube Short, 1080x1920.
  - `NumberIntroductionSnsShort`: SNS Short, 1080x1920.
  - `NumberComparison`: full video, 1920x1080.
  - `NumberComparisonYouTubeShort`: YouTube Short, 1080x1920.
  - `NumberComparisonSnsShort`: SNS Short, 1080x1920.
  - `SocialTriviaShort`: junior-high social studies Short, 1080x1920.
- Full video files are under `src/fraction-addition/`.
- Short video files are under `src/short-fraction-addition/`.
- Social studies Short files are under `src/short-social-quiz/`.
- Shared components are under `src/components/`.
- Posting metadata code is under `src/posting/`.
- Thumbnail code is under `src/thumbnails/`.
- VOICEVOX reading rules are under `src/voicevox/`.
- Final MP4 files are grouped under `output/`.
- Images, thumbnails, posting data, and other non-MP4 generated files may remain under `outputs/`.
- Full video, YouTube Short, and SNS Short MP4 files must all render to `output/`, not `outputs/`.

## Source Of Truth Documents

- General video connection and full-video rules: `docs/video-template-rules.md`.
- Short video rules: `docs/short-video-template.md`.
- Social studies Short rules: `docs/social-short-template.md`.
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

NumberComparison（固定ファイル名・YouTube自動投稿用）:

```powershell
# 本編 → G:\マイドライブ\えんぴっち\number-comparison-test-full.mp4
npm.cmd run build:number-comparison

# YouTubeショート → G:\マイドライブ\えんぴっち\number-comparison-test-youtube-short.mp4
npm.cmd run build:number-comparison:youtube-short

# SNSショート（YouTube自動投稿対象外）→ output/sns-short/number-comparison-test-sns-short.mp4
npm.cmd run build:number-comparison:sns-short
```

本編・YouTubeショートは Google Drive 投稿用フォルダ（`G:\マイドライブ\えんぴっち`）に直接出力される。
SNSショートは `output/sns-short/` に出力し、YouTube自動投稿スキャン対象外として管理する。

MP4 render outputs:

```text
output/full/
output/youtube-short/
output/sns-short/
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
- Full videos should usually end with summary, final check, and a short goodbye; add next-video previews only when explicitly requested.

## Grade-Appropriate Kanji and Text Rules

- Use only kanji learned by the target grade level or below in all video text: problem text, explanations, captions, board text, narration, and CTAs.
  - 1st-grade content: use only 1st-grade kanji; write all others in hiragana.
  - 5th-grade content: use only kanji learned through 5th grade; write all others in hiragana.
  - If no grade is specified, treat as general elementary-school level and avoid difficult kanji.
- For math terms that are clearer in kanji, consider furigana, plain alternatives, or hiragana spelling based on the target grade.
- After drafting, check that kanji difficulty matches the target grade before finalizing.

## Blackboard Problem Display Rules

- The original problem must stay visible on the board throughout the explanation; do not remove or replace it.
- In particular, for the full video's first quiz, keep the problem text, expression, and diagram on the board at all times.
- Show hints and thinking steps alongside the original problem, not in place of it.
- If space is tight, the problem may be scaled down and shifted to the side, but it must remain readable.
- Do not fully replace the problem with other text or diagrams before the answer is revealed.
- Avoid transitions or animations that temporarily hide the problem.
- Final check: in each explanation scene, a viewer must be able to tell from the screen alone which problem is being solved.
- Every quiz must have an explicit answer scene that announces the answer before the topic changes to something new.
- Do not mix later practice content into the full video's first quiz.
- Keep one learning objective per scene.
- The full video's first quiz flow must be: problem -> thinking time -> answer -> explanation.
- During the first quiz explanation, keep the original problem and diagram visible on the blackboard.
- Practice scenes such as `1から10` counting must be separate scenes after the quiz answer and explanation.

## Short And Full Video Connection

- The final problem in the YouTube Short must be the same problem as the first quiz in the full video.
- That shared problem must match the current video theme.
- For `答えが1をこえる分数の足し算`, the shared answer must be greater than 1.
- The full video must not mention the Short or assume the viewer watched it.
- The YouTube Short must not reveal the answer to its final problem.
- YouTube Shorts should not rely on comments because elementary-school content may be treated as made for kids.
- YouTube Shorts should end with `答えは概要欄で確かめよう`; keep the final problem visible and do not use comment prompts.

## Short Video Readability Rules

- YouTube Short and SNS Short captions must stay inside the 9:16 safe area.
- Do not place captions at the very bottom; keep enough bottom margin.
- Captions are usually one line, two lines at most, and never three lines.
- Split long narration with `captionParts` so each caption is short.
- In Shorts, blackboard text, captions, characters, and CTAs must not overlap in a way that hurts readability.
- Use only kanji learned by the target grade level or below; write all other words in hiragana.
- For 1st-grade videos, keep blackboard text and captions mostly hiragana.
- Short blackboard text must be short, large, and readable on smartphones.
- For 1st-grade videos, words such as `数`, `問題`, `答え`, `練習`, `説明`, and `最後` should generally be written in hiragana.
- Keep one learning objective per scene.
- Before rendering, check key YouTube Short and SNS Short scenes to confirm captions are not outside the frame.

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
- YouTube Short descriptions must include the final problem, answer, short explanation, hashtags, and VOICEVOX credits so viewers can check the final answer in the description.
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
