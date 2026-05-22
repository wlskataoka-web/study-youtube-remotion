# Project Rules

## Codex Work Rules

- Modify only the files needed for the requested task.
- Do not broaden the specification or add unrelated behavior.
- Keep the change scope small because Claude will review the resulting `git diff` after Codex work.
- After work, summarize the changed files and the reason for each change.
- When feasible, run `npm run build` and/or `npm run lint`, or the closest relevant check.
- Do not change environment variables, credentials, authentication settings, or deployment settings for Remotion, Next.js, Vercel, LINE, or Supabase unless explicitly requested.
- Follow the video template rules for えんぴっち先生 and けしっぴ.

## Short And Main Video Connection Rules

Follow `docs/video-template-rules.md` whenever creating or updating a YouTube Short and its related full video.

Required checks:

- The final problem in the YouTube Short must be the same problem as the first quiz in the full video.
- That shared problem must match the current video theme.
- For the theme `答えが1をこえる分数の足し算`, the shared problem must have an answer greater than 1.
- The full video must not mention the Short or assume the viewer watched it.
- The YouTube Short must not reveal the answer to its final problem.

## Full Video Example Section Rules

Follow the example-section rules in `docs/video-template-rules.md`.

Required checks:

- Each example must show the full problem on the board before explanation starts.
- Do not start an example from only a denominator, numerator, concrete object, or intermediate calculation.
- Rotate concrete objects and representations across examples and videos.
- Each example must include a theme-related observation after the answer.
- Concrete objects must be introduced as whole amount -> divided parts -> selected parts.
- Dense visuals such as HP gauges and number lines must use two-line or staged explanations instead of crowded single-screen explanations.
- Explanations for answers greater than 1 must show exactly 1 first, then the extra part beyond 1.
- Number lines must clearly show that 0 to 1 is one whole and must mark the position of 1.
- Required pronunciation fixes must also be added to the VOICEVOX reading rules.

## Full Video Check Problem Rules

Follow the full-video check problem rules in `docs/video-template-rules.md`.

Required checks:

- The full video's first quiz and final check problem must be different problems.
- The final check problem must match the current theme.
- For the theme `答えが1をこえる分数の足し算`, the final check problem must have an answer greater than 1.
- The final check problem should be a new problem for viewers to solve after watching the lesson.
