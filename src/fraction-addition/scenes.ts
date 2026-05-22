import scriptData from './script.json';
import {applyReadingRules} from '../voicevox/reading-rules';
import {buildCaptionParts} from '../components/caption-timing';

export type CharacterExpression =
  | 'normal'
  | 'smile'
  | 'thinking'
  | 'surprised'
  | 'pointing'
  | 'mouth_open'
  | 'mouth_closed'
  | 'laughing'
  | 'crying_big'
  | 'joy_big'
  | 'angry_big'
  | 'shy'
  | 'fired_up';

export type CharacterPose = 'normal' | 'pointing' | 'surprised' | 'thinking' | 'laughing' | 'shy';
export type Speaker = 'enpitchi' | 'keshippi';
export type VisualKind =
  | 'theme'
  | 'firstQuiz'
  | 'commonMistake'
  | 'basicRule'
  | 'example1'
  | 'example2'
  | 'example3'
  | 'miniQuiz'
  | 'miniQuizAnswer'
  | 'summary'
  | 'endingNext';
export type CharacterMotion =
  | 'quizPop'
  | 'correctHop'
  | 'bounce'
  | 'scaleUp'
  | 'glow'
  | 'sparkle'
  | 'fire'
  | 'tsukkomiShake'
  | 'surpriseJolt'
  | 'wrongGloom';

export type ScriptLine = {
  id: string;
  block: string;
  scene: string;
  speaker: Speaker;
  duration: number;
  title: string;
  subtitle: string;
  text: string;
  captionParts?: string[];
  voiceText?: string;
  audioFile?: string;
  audioDurationFrames?: number;
  pauseAfterFrames?: number;
  sfx?: string;
  sfxVolume?: number;
  motions?: CharacterMotion[];
  pose?: CharacterPose;
  listenerPose?: CharacterPose;
  expression: CharacterExpression;
  listenerExpression: CharacterExpression;
  visual: VisualKind;
};

export type VoiceScriptLine = ScriptLine & {
  resolvedVoiceText: string;
  resolvedAudioFile: string;
};

export type StudyScene = {
  id: string;
  block: string;
  scene: string;
  start: number;
  duration: number;
  title: string;
  subtitle: string;
  caption: string;
  captionParts: string[];
  speaker: Speaker;
  text: string;
  voiceText: string;
  audioFile: string;
  audioDurationFrames: number;
  sfx?: string;
  sfxVolume: number;
  motions: CharacterMotion[];
  mascotPose: CharacterPose;
  buddyPose: CharacterPose;
  visual: VisualKind;
};

export const scriptLines = scriptData as ScriptLine[];

export const normalizeVoiceText = (text: string): string =>
  applyReadingRules(text)
    .replace(/大きすぎる/g, 'おおきすぎる')
    .replace(/大きすぎ/g, 'おおきすぎ')
    .replace(/大きい/g, 'おおきい')
    .replace(/\s*\+\s*/g, 'たす')
    .replace(/\s*=\s*/g, 'は');

export const getVoiceText = (line: ScriptLine): string => normalizeVoiceText(line.voiceText ?? line.text);
export const getAudioFile = (line: ScriptLine): string => line.audioFile ?? `audio/generated/${line.id}.wav`;
export const getCaptionParts = (line: ScriptLine): string[] => buildCaptionParts(line.text, line.captionParts);

export const expressionToPose = (expression: CharacterExpression): CharacterPose => {
  switch (expression) {
    case 'pointing':
    case 'surprised':
    case 'thinking':
    case 'laughing':
    case 'shy':
      return expression;
    case 'joy_big':
    case 'smile':
    case 'mouth_open':
    case 'mouth_closed':
      return 'normal';
    case 'crying_big':
      return 'surprised';
    case 'angry_big':
    case 'fired_up':
      return 'pointing';
    case 'normal':
    default:
      return 'normal';
  }
};

export const voiceScriptLines: VoiceScriptLine[] = scriptLines.map((line) => ({
  ...line,
  resolvedVoiceText: getVoiceText(line),
  resolvedAudioFile: getAudioFile(line),
}));

let startFrame = 0;

export const scenes: StudyScene[] = scriptLines.map((line) => {
  const isMascotSpeaking = line.speaker === 'enpitchi';
  const speakerPose = line.pose ?? expressionToPose(line.expression);
  const listenerPose = line.listenerPose ?? expressionToPose(line.listenerExpression);
  const captionParts = getCaptionParts(line);
  const sceneWithStart: StudyScene = {
    id: line.id,
    block: line.block,
    scene: line.scene,
    start: startFrame,
    duration: line.duration,
    title: line.title,
    subtitle: line.subtitle,
    caption: captionParts[0] ?? line.text,
    captionParts,
    speaker: line.speaker,
    text: line.text,
    voiceText: getVoiceText(line),
    audioFile: getAudioFile(line),
    audioDurationFrames: line.audioDurationFrames ?? line.duration,
    sfx: line.sfx,
    sfxVolume: line.sfxVolume ?? 1,
    motions: line.motions ?? [],
    mascotPose: isMascotSpeaking ? speakerPose : listenerPose,
    buddyPose: isMascotSpeaking ? listenerPose : speakerPose,
    visual: line.visual,
  };

  startFrame += line.duration;
  return sceneWithStart;
});

export const totalDuration = scenes.reduce((max, scene) => Math.max(max, scene.start + scene.duration), 0);
