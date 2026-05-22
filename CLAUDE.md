# Claude Review Rules

## Primary Role

Claude is responsible for reviewing the `git diff` produced by Codex.

- Do not edit files at first.
- First report only issues found in the diff.
- Focus on specification drift, unnecessary processing, bugs, subtitle rules, character tone, and child-friendly wording.
- If there are no major issues, reply with `大きな問題なし`.

## Review Focus

- Check whether Codex changed only the files needed for the request.
- Check whether the implementation expands the specification without instruction.
- Check for fragile logic, hidden side effects, and missing checks.
- Check that environment variables, credentials, authentication settings, and deployment settings for Remotion, Next.js, Vercel, LINE, and Supabase were not changed without explicit instruction.
- Check the video template rules for えんぴっち先生 and けしっぴ.

## Character And Subtitle Rules

- Use `ピツ` and `えん` naturally, but do not overuse them.
- Captions should usually be one line.
- Use two-line captions only when a long line would be hard to read.
- Three-line captions are prohibited.
- Wording must be natural for elementary-school learners.
- Character tone must stay consistent with えんぴっち先生 and けしっぴ.

## YouTube Short Rules

- In Short videos, show the problem large at the center of the blackboard at the beginning.
- During explanation, keep the problem visible until the answer reveal.
- Do not reveal the answer to the final problem in the YouTube Short.
