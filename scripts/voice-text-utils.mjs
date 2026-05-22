import fs from 'node:fs';

const readingRulesUrl = new URL('../src/voicevox/reading-rules.json', import.meta.url);
const readingRules = JSON.parse(fs.readFileSync(readingRulesUrl, 'utf8'));

export const ctaTextByType = {
  comment_prompt: '答えはコメントで教えてピツ！',
  main_video_cta: '答えと考え方は本編で確認だピツ！',
  check_answer: '答えと考え方は本編で確認だピツ！',
  sns_other_quizzes: '他の問題も一緒に解いていくピツ！',
  sns_follow_next_quiz: 'フォローして、次の算数クイズも挑戦だピツ！',
  sns_save_retry: '保存して、あとでもう一度考えるピツ！',
  sns_next_quiz_together: '次のクイズも一緒にやるえん！',
  sns_solved_praise: '解けた人はすごいピツ！',
};

const replaceAllLiteral = (text, from, to) => text.split(from).join(to);

export const applyReadingRules = (text) => {
  const withFractionReadings = text.replace(/(\d+)\s*\/\s*(\d+)/g, (_match, numerator, denominator) => {
    return `${denominator}ぶんの${numerator}`;
  });

  return readingRules.literal.reduce((current, [from, to]) => replaceAllLiteral(current, from, to), withFractionReadings);
};

export const normalizeVoiceText = (text) => {
  return applyReadingRules(text)
    .replace(/大きすぎる/g, 'おおきすぎる')
    .replace(/大きすぎ/g, 'おおきすぎ')
    .replace(/大きい/g, 'おおきい')
    .replace(/\s*\+\s*/g, 'たす')
    .replace(/\s*=\s*/g, 'は');
};

export const getDisplayText = (line) => {
  if (line.visual !== 'cta') {
    return line.text;
  }

  return line.ctaText ?? ctaTextByType[line.ctaType] ?? line.text;
};

export const getVoiceTextSource = (line) => line.voiceText ?? getDisplayText(line);
export const getResolvedVoiceText = (line) => normalizeVoiceText(getVoiceTextSource(line));

export const getVoiceTextConversion = (line) => {
  const source = getVoiceTextSource(line);
  const resolved = normalizeVoiceText(source);

  return {source, resolved, changed: source !== resolved};
};
