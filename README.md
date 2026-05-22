# study-youtube-remotion

## Output Layout

Generated files are grouped under `outputs/`:

```text
outputs/
  videos/
    full/
    youtube-short/
    sns-short/
  images/
    thumbnails/
    backgrounds/
    other/
```

Main commands:

```bash
npm run build:full
npm run build:youtube-short
npm run build:sns-short
```

Compatibility commands are kept:

```bash
npm run build
npm run build:short
```

Use `npm run prepare:outputs` to create the output folders without rendering.
Use `npm run organize:outputs` to move legacy files from `output/` into the new `outputs/` layout.

## Caption Rules

- Captions should usually display as one line.
- Use two lines only when a caption is too long for one line.
- Do not show three caption lines at once.
- Split long dialogue into short `captionParts`.
- Keep captions short enough for elementary school students to read easily.
- Always split long calls to action, such as YouTube Shorts CTA text, into smaller caption parts.

## YouTube Shorts Template

Use `src/short-fraction-addition/youtube-short-template.ts` as the editable template for YouTube Shorts. Keep regular full videos and shared SNS Shorts separate unless the same change is intentionally needed there.

For Short/full-video connection rules, see `AGENTS.md` and `docs/video-template-rules.md`.

Template flow:

1. `いきなりクイズ`: Show the quiz large on the board. Use `targetLabel: 小学生算数ショート`.
2. `考える時間`: Keep the quiz visible while showing a 3, 2, 1 countdown away from the formula.
3. `答え発表`: Show the answer on the board. Use a red `〇` with the correct sound, or a red `×` with the wrong sound when showing a mistake.
4. `短い説明`: Keep the actual formula on the board and reveal denominator, numerator, and answer steps gradually.
5. `もう1問`: Show the final quiz on the board and do not reveal its answer inside the short.
6. `コメント誘導`: Keep the final quiz on the board. Put `答えはコメントで教えてピツ！` in voice and captions only, not on the board.
7. `本編誘導`: Keep the final quiz on the board. Put `答えと考え方は本編で確認だピツ！` in voice and captions only, not on the board.

Editable fields:

- `theme`
- `targetLabel`
- `mainQuiz`
- `mainAnswer`
- `shortExplanation`
- `finalQuiz`
- `finalCommentPrompt`
- `finalMainVideoCTA`
- `characters`
- `boardSteps`
- `captions`
- `voiceLines`
- `sfx`
- `duration`

Board rules:

- The board is for problems, answers, and explanation steps.
- Do not write comment prompts or main-video CTA text on the board.
- Keep the final quiz visible through the final prompt and CTA.
- Use large text that remains readable on phones.
- Split dense explanations into staged `boardSteps` instead of showing everything at once.

Voice and mouth rules:

- `enpitchi` uses VOICEVOX `ずんだもん`.
- `keshippi` uses VOICEVOX `白上虎太郎`.
- Only the speaking character opens and closes the mouth.
- The non-speaking character stays on `mouth-close.png`.
- Match voice, captions, and mouth timing by regenerating VOICEVOX audio after script changes.

VOICEVOX reading rules:

- Keep captions and board text in normal notation.
- Put reading-friendly text in `voiceText`.
- Convert fractions in `voiceText`, such as `1/5` to `5ぶんの1`.
- Use readings such as `上のかず`, `下のかず`, and `おなじ分母` when needed.

## Character Voice Rules

### Enpitchi Sensei

- Acts as the teacher and explains gently and clearly.
- Naturally uses phrases such as `だえん`, `〜えん`, and `ピツ`.
- Do not force a catchphrase onto every line.
- Mix in plain speech for longer explanations so the lesson stays easy to read.
- Use `ピツ` for closing lines and signature phrases when it fits.

### Keshippi

- Acts as the student and asks questions or reacts from a child's point of view.
- Mainly uses `だね` and `ですね` style phrasing.
- Honestly says what is confusing or easy to get wrong.
- Do not use `ピツ` as a fixed personal ending.
- Add short, energetic reactions when useful.

### Shared

- Use words that are easy for elementary school students to understand.
- Avoid overusing character endings in a way that sounds unnatural.
- Prioritize making the math easy to understand over emphasizing character traits.
- Apply these voice rules to the full video, YouTube Shorts, and shared SNS Shorts.
