# Short Video Template

This is the shared template for YouTube Shorts and SNS Shorts. When older short-video instructions conflict with this file, follow this file.

## 1. Shared Opening Flow

Use this opening flow for both YouTube Shorts and SNS Shorts:

```text
Hook line -> Question -> Thinking beat -> Reasoning -> Hint -> Answer
```

Do not use this flow:

```text
Question -> Immediate answer -> Reason
```

The answer must not appear immediately after the opening question. Give viewers a short moment to think, then show the reasoning and hint first.

## 2. Hook And Blackboard Roles

The hook is spoken by a character and shown as a caption. The blackboard must show the actual problem, not the hook text.

Good examples:

```text
Voice/caption: これ、わかるピツ？
Blackboard:    9/8 は 1より大きい？
```

```text
Voice/caption: これ分かった人すごい！
Blackboard:    4/3 は仮分数かな？
```

Rotate hooks by theme and platform. Avoid using the same hook every time.

Hook examples:

```text
これ分かった人すごい！
これ解けたら算数つよい！
これ分かったら小学4年生レベル！
分数クイズ、いくよ！
今日の算数チャレンジ！
答えを言う前に考えてみて！
これ、わかるピツ？
えんぴっち先生から挑戦だピツ！
```

Use separate data fields when possible:

```text
hookText = "これ、わかるピツ？"
questionText = "9/8 は 1より大きい？"
```

## 3. Opening Blackboard Layout

At the very beginning, show the question large in the center of the blackboard. Viewers should understand the problem in the first 1 to 2 seconds.

During explanation, the question may move toward the top or side and become slightly smaller to make room for hints. However, the question must remain visible until the answer is revealed.

Good flow:

```text
Opening:   large centered question
Reasoning: smaller visible question + hint below or beside it
Answer:    answer-focused board is OK
```

Rules:

- Do not start with the question small or tucked into a corner.
- Do not replace the question with hints before the answer.
- Add hints below or beside the question.
- Keep the question readable if it moves or resizes.
- Keep captions, characters, and blackboard text from overlapping.

## 4. Fraction Reasoning Flow

For fraction questions that compare with 1, show the benchmark for 1 before the comparison.

Example for `9/8`:

```text
9/8 は 1より大きい？
少し考える間
8/8 = 1
9/8 は 8/8 より大きい
答え：1より大きい
```

Keep the fraction set consistent from question to answer.

- If the question is `9/8`, use `8/8` and `9/8`.
- If the question is `4/3`, use `3/3` and `4/3`.
- If the question is `6/6`, use `6/6`.

Do not explain a `9/8` question with unrelated benchmark fractions such as `3/3`.

## 5. Fraction Display

Visual math fractions on the blackboard, diagrams, and thumbnails must use stacked notation with a straight horizontal bar.

Good visual structure:

```text
  4
 ---
  3
```

Bad visual structure:

```text
4/3
```

Rules:

- The fraction bar must be horizontal.
- The numerator must be centered above the bar.
- The denominator must be centered below the bar.
- Keep fraction styles consistent within a scene.
- Captions and voice scripts may use slash notation when needed for readability or reading conversion.

## 6. Captions And Voice

Captions should be short and easy for elementary-school viewers to read.

Rules:

- Captions should usually be one line.
- Use two-line captions only when needed.
- Never use three-line captions.
- Split long spoken lines with `captionParts`.
- Do not break words in the middle.
- Never split `ピツ` or `えん` across lines.
- Do not leave unnatural caption fragments such as `9/8 は` alone on screen.
- Keep captions aligned with the spoken line.
- Use `voiceText` for pronunciation fixes such as `仮分数 -> かぶんすう`.

Good examples:

```text
これ、わかるピツ？
```

```text
それより
1つ多いえん
```

```text
答えはコメントで
教えてピツ！
```

## 7. SFX

Use SFX sparingly. Prefer existing project SFX assets and settings.

Good moments:

- Question appears: light attention sound.
- Thinking beat: quiet thinking sound only if it does not interfere with speech.
- Hint appears: light pop sound.
- Answer appears: bright correct sound.
- Final CTA: light closing sound.

Do not play SFX on every cut. Keep SFX volume low enough that the voice remains clear.

## 8. Final Problem

The final problem in a short video must not be answered inside the short.

Example:

```text
Blackboard: 4/3 は仮分数かな？
Voice:      4/3は仮分数かな？
Caption:    4/3は仮分数かな？
```

After this point, keep the final problem visible on the blackboard while the CTA plays. Do not repeat the same final problem in the CTA voice or caption.

## 9. Platform Differences

### YouTube Short

YouTube Shorts may include a path to the full video or description, as long as the final problem's answer is not revealed in the short.

Recommended CTA:

```text
答えは概要欄で確認だピツ！
考え方は本編で見てね！
```

For elementary-school math content, assume comments may be unavailable. Do not rely on comments as the only YouTube CTA.

### SNS Short

SNS Shorts should work as a standalone short and should not strongly direct viewers to YouTube.

Required final CTA for the current shared SNS template:

```text
答えはコメントで
教えてピツ！
```

The final problem stays on the blackboard while this CTA plays. The answer is not shown in the video.

## 10. Pre-Render Checklist

Before rendering a YouTube Short or SNS Short, verify:

- The opening has a short hook.
- The blackboard shows the problem, not only the hook text.
- The opening problem starts large and centered on the blackboard.
- During reasoning, the problem remains visible until the answer appears.
- The answer does not appear immediately after the opening problem.
- The flow is `problem -> thinking beat -> reasoning -> hint -> answer`.
- Fraction reasoning uses the same fraction family as the question.
- Visual fractions use horizontal bars.
- Captions are at most two lines.
- `ピツ` and `えん` are not split by line breaks.
- SFX is used only at useful moments.
- The final problem is not answered inside the short.
- YouTube Short uses a YouTube-appropriate CTA.
- SNS Short includes `答えはコメントで教えてピツ！`.
