# Video Template Rules

## Short And Main Video Connection

These rules are template rules, not one-off fixes. Apply them whenever creating or updating a YouTube Short and its related full video.

### 1. Match The Connecting Problem

The final problem shown in the YouTube Short and the first quiz shown in the full video must be the same problem.

- YouTube Short final problem: the problem shown immediately before the full-video CTA.
- Full video first quiz: the first problem shown in the `まずクイズ` section.

Example:

```text
Short final problem: 2/3 + 2/3 = ?
Full first quiz:     2/3 + 2/3 = ?
```

### 2. Match The Theme

The shared problem must match the current theme.

For the theme `答えが1をこえる分数の足し算`, the shared problem must have an answer greater than 1.

Bad example:

```text
1/5 + 2/5 = 3/5
```

This does not match the theme because the answer does not exceed 1.

Good example:

```text
2/3 + 2/3 = 4/3
```

This matches the theme because the answer exceeds 1.

### 3. Do Not Reference The Short In The Full Video

The full video must work naturally for viewers who did not watch the Short. Do not use phrases such as:

- `ショートの続き`
- `ショートで出した問題`
- `さっきの問題`
- `ショートを見た人`
- `ショートの問題、覚えてる？`

Use neutral wording such as:

- `まずはこの問題から！`
- `今日のテーマをこの問題で見ていくピツ`

### 4. Do Not Reveal The Final Short Answer In The Short

The YouTube Short may show and read the final problem, but it must not reveal that final problem's answer inside the Short.

The final Short CTA should be in captions and voice only, not written on the board. Keep the final problem visible on the board while the CTA plays.

### 5. Required Checklist Before Rendering

Before regenerating audio or rendering MP4 files, verify:

- The YouTube Short final problem and full video first quiz are the same.
- The shared problem matches the theme.
- For `答えが1をこえる分数の足し算`, the shared answer is greater than 1.
- The full video does not reference the Short.
- The YouTube Short does not reveal the answer to its final problem.
- Captions, voice text, board display, and mouth timing are aligned.

For this repository, run the relevant checks after editing:

```powershell
npm.cmd run voicevox:generate
npm.cmd run check:script-audio
npm.cmd run check:youtube-short-script-audio
npx.cmd tsc --noEmit
```

## Short Video Template

For all YouTube Short and SNS Short creation or updates, follow `docs/short-video-template.md`.

That document is the single source of truth for:

- Opening hooks.
- Blackboard question display.
- Opening reasoning flow.
- Fraction-specific short explanations.
- Short caption rules.
- Short SFX rules.
- Final problem and CTA rules.
- YouTube Short vs SNS Short differences.

## MP4 Output Rules

These rules apply whenever rendering final MP4 files for full videos, YouTube Shorts, and SNS Shorts.

### 1. Overwrite The Same Episode And Video Type

When rebuilding a video for the same `episodeId` and the same video type, write the new MP4 to the same output path and overwrite the old MP4.

Do not create extra backup copies or timestamped variants only to preserve older MP4 renders. MP4 files are final output artifacts, not source-of-truth project files.

Examples:

```text
outputs/videos/full/improper-fractions.mp4
outputs/videos/youtube-short/improper-fractions-youtube-short.mp4
outputs/videos/sns-short/improper-fractions-sns-short.mp4
```

If any of these files already exist, a rebuild of that same episode and video type may overwrite the existing file.

### 2. Keep Posting Data Pointing To The Stable Path

Posting data and spreadsheet rows should continue to point to the stable MP4 path for the episode and video type.

For example, the `improper-fractions` full video row should keep using:

```text
outputs/videos/full/improper-fractions.mp4
```

Do not change posting rows to a new filename just because the MP4 was rebuilt.

### 3. Do Not Change Uploaded YouTube Metadata

Overwriting a local MP4 must not change already-uploaded YouTube data.

Do not modify these fields just because a local MP4 was rebuilt:

- YouTube video URL
- YouTube video ID
- `uploaded` posting status
- Reservation or publish settings for an already-uploaded video

Do not rerun YouTube upload commands for already-uploaded rows unless explicitly requested.

### 4. Source Files Are Not Output Artifacts

This overwrite rule applies only to local MP4 output files.

Do not delete source code, scene definitions, scripts, captions, audio source settings, posting data, or spreadsheet management data as part of MP4 cleanup.
## Fraction Notation Display Rules
These rules are template rules for all videos. Apply them whenever displaying fractions on the board, in diagrams, thumbnails, or other visual math text.

### 1. Use Horizontal Fraction Bars

Fractions must use a straight horizontal bar. Do not use slash-style fractions such as `4/3` for visual board notation when the fraction is being shown as math.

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

### 2. Align Numerator And Denominator

The numerator must be centered above the bar, and the denominator must be centered below the bar.

- Numerator: top center
- Fraction bar: straight horizontal line
- Denominator: bottom center

### 3. Keep Fraction Styles Consistent

Use the shared fraction component or an equivalent componentized display for all visual fractions.

- Keep the bar horizontal in every fraction.
- Keep numerator and denominator alignment consistent.
- Keep line thickness, spacing, and sizing consistent within the same board or scene.
- Use scaled variants only when needed for layout, while preserving the same stacked structure.
- Captions and voice text may use slash notation when needed for readability or reading conversion, but board math should use the horizontal fraction display.

## Full Video Example Sections

These rules are template rules for full-video example sections. Apply them whenever creating or updating example scenes.

### 1. Show The Whole Problem First

Before starting an explanation, each example must show the full problem on the board.

Good example:

```text
3/5 + 4/5 = ?
```

Do not begin an example by showing only partial information such as:

- only a denominator
- only a numerator
- only `1 + 2`
- only the concrete object
- only an intermediate step

The viewer should know the complete problem before any explanation starts.

### 2. Use Different Angles Across Examples

Each example should add a different angle, concrete object, or observation. Do not reuse the same pattern every time.

Avoid making every video rely on the same fixed set such as:

- pizza
- beaker
- marbles

Use examples to teach different intuitions, not just to repeat the same visual with different numbers.

### 3. Rotate Concrete Objects

Rotate concrete objects and representations across examples and videos.

Possible options:

- chocolate pieces
- ribbons
- tape
- blocks
- game HP gauges
- point cards
- number lines
- fraction bars
- measuring cups
- train route segments
- sticker sheets
- progress meters

Pick objects that fit the theme and make the math easier to understand.

When a previous video or earlier example used a number line heavily, prefer a different representation next, such as blocks, point cards, ribbons, fraction bars, or measuring cups. Avoid repeated visual patterns unless the repetition is intentionally teaching comparison.

### 4. Required Board Order For Each Example

Each example board sequence should follow this order:

1. Example title
2. Full problem
3. Denominator and numerator check
4. Intermediate calculation
5. Answer
6. Observation related to the current theme

For the theme `答えが1をこえる分数の足し算`, the final observation should explicitly connect to the theme, for example:

```text
4/3 は 1 をこえる分数
```

### 5. Example Quality Checklist

Before rendering, verify every full-video example:

- The full problem appears before the explanation.
- The example uses a concrete object or representation that is not just a repeated default.
- The object helps explain the current theme.
- The final check problem is not the same as any example problem.
- The board reaches the answer.
- The final observation connects back to the theme.

### 6. Concrete Object Explanation Order

When using concrete objects such as chocolate, ribbons, tape, blocks, HP gauges, or number lines, show the meaning in this order:

1. Whole amount
2. How the whole is divided
3. How many parts are being used

For example, chocolate should be shown as:

```text
1枚の板チョコ
それを4こに分ける
そのうち1こ分が 1/4
そのうち2こ分が 2/4
```

Do not start from only the selected parts if the viewer has not first seen the whole and the partition.

Use large, simple visuals that an elementary-school viewer can read at a glance. Avoid fine subdivisions, thin objects, small decorative details, or crowded labels when the key idea is partition and amount.

For visuals that exceed 1, separate the exactly-1 amount and the extra amount visually with color, spacing, rows, or labels. The board should make the sequence clear:

```text
ぴったり1
さらに余る分
```

Examples:

```text
チョコ: まず1枚 -> 3つに分ける -> 3/3 = 1 -> さらに1/3
リボン: 太い1本 -> 5つに分ける -> 5/5 = 1 -> さらに2/5
ブロック: 8こで1セット -> 8/8 = 1 -> さらに1こ分
```

### 7. Split Dense Explanations

For dense visuals such as HP gauges and number lines, avoid packing everything into one line or one crowded board state. Use two lines or staged board states.

Good example:

```text
HPを4つに分ける
そのうち3つ分で 3/4
```

For explanations where the answer exceeds 1, always show the reason in this order:

1. Exactly 1
2. Extra part beyond 1

For `1をこえる分数` explanations, the "exactly 1" fraction must use the same denominator as the problem being explained. Do not explain a fraction with a different denominator unless it is clearly introduced as a separate example.

Examples:

```text
4/3 を説明するなら:
3/3 = 1
4/3 = 3/3 + 1/3
```

```text
7/5 を説明するなら:
5/5 = 1
7/5 = 5/5 + 2/5
```

```text
9/8 を説明するなら:
8/8 = 1
9/8 = 8/8 + 1/8
```

Good examples:

```text
8/8 = 1
9/8 は 1 より大きい
```

```text
まず 8/8 で 1
そのあと 1/8 がさらにある
だから 9/8
```

### 8. Number Line Requirements

When using a number line:

- Make clear that the interval from 0 to 1 is one whole.
- Clearly mark the position of 1.
- If 0 to 1 is divided into 8 equal parts, label or explain it as 8 equal parts.
- Show movement from 0 in order so the viewer can see where fractions such as `5/8` and `4/8` come from.
- When the result exceeds 1, extend the line past 1 and show the extra part beyond 1.

### 9. Voice Reading Rules

When a term has a required reading, add it to the VOICEVOX reading conversion rules as well as the script `voiceText`.

Required reading:

```text
数直線 -> すうちょくせん
仮分数 -> かぶんすう
帯分数 -> おびぶんすう
真分数 -> しんぶんすう
```

For these math terms, keep board text and captions in normal kanji form. Put the corrected reading in `voiceText` or the shared reading rules so VOICEVOX does not use an everyday but incorrect reading.

## Full Video Caption Rules

These rules are template rules for full-video captions. Apply them whenever creating or updating the main video script.

- Captions should usually be one line.
- Keep caption parts around 10 Japanese characters when possible.
- Use 12 to 14 Japanese characters as a normal upper target.
- Use two-line captions only when the meaning would be unclear as one line.
- Never use three-line captions.
- For long spoken lines, keep the `voiceText` natural and split `captionParts` into short timed chunks.
- Leave necessary formulas and details on the board; captions should support the audio, not carry every detail.

## YouTube Shorts Comment Policy

For elementary-school math content, assume YouTube may treat uploads as made for kids and comments may be unavailable. Do not rely on comments for the main call to action in YouTube Shorts.

Prefer comment-independent CTAs such as:

```text
答えと考え方は概要欄で確認だピツ！
本編で一緒に確認するピツ！
```

## Full Video Check Problem

These rules are template rules, not one-off fixes. Apply them whenever creating or updating a full video.

### 1. First And Final Problems Must Differ

The full video's first quiz and the final check problem must not be the same problem.

- First quiz: the problem shown in `まずクイズ`.
- Final check problem: the problem shown in `ミニクイズ` or the final confirmation problem.
- Examples: problems shown in `例題1`, `例題2`, and `例題3`.

The final check problem must also be different from every example problem. The viewer should solve a new problem after watching the lesson.

Bad example:

```text
First quiz: 2/3 + 2/3 = ?
Final check: 2/3 + 2/3 = ?
```

Good example:

```text
First quiz: 2/3 + 2/3 = ?
Final check: 4/5 + 3/5 = ?
```

Bad example:

```text
Example 3: 9/8 は1より大きい？
Final check: 9/8 は1より大きい？
```

Good example:

```text
Example 3: 9/8 は1より大きい？
Final check: 11/10 は1より大きい？
```

### 2. Final Problem Must Match The Theme

The final check problem is a new problem for the viewer to solve after watching the lesson. It must match the current theme.

For the theme `答えが1をこえる分数の足し算`, the final check problem must also have an answer greater than 1.

Bad example:

```text
1/5 + 2/5 = 3/5
```

Good example:

```text
4/5 + 3/5 = 7/5
```
