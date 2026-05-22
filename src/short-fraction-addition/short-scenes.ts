import snsScriptData from './short-script.json';
import youtubeScriptData from './youtube-short-script.json';
import {applyReadingRules} from '../voicevox/reading-rules';
import {buildCaptionParts} from '../components/caption-timing';
import {youtubeShortTemplate, YouTubeShortTemplate} from './youtube-short-template';
import {snsShortTemplate, SnsShortTemplate} from './sns-short-template';

export type ShortSpeaker = 'enpitchi' | 'keshippi';
export type ShortPose = 'normal' | 'pointing' | 'surprised' | 'thinking' | 'laughing' | 'shy';
export type ShortVisual = 'hook' | 'quiz1' | 'think1' | 'answer1' | 'explain' | 'quiz2' | 'comment' | 'cta';
export type ShortCtaType =
  | 'comment_prompt'
  | 'main_video_cta'
  | 'check_answer'
  | 'sns_other_quizzes'
  | 'sns_follow_next_quiz'
  | 'sns_save_retry'
  | 'sns_next_quiz_together'
  | 'sns_solved_praise';
export type ShortPlatform = 'youtube' | 'sns';

export const ctaTextByType: Record<ShortCtaType, string> = {
  comment_prompt: snsShortTemplate.finalCommentPrompt,
  main_video_cta: youtubeShortTemplate.finalMainVideoCTA,
  check_answer: youtubeShortTemplate.finalMainVideoCTA,
  sns_other_quizzes: snsShortTemplate.snsCTAOptions.other_quizzes,
  sns_follow_next_quiz: snsShortTemplate.snsCTAOptions.follow_next_quiz,
  sns_save_retry: snsShortTemplate.snsCTAOptions.save_retry,
  sns_next_quiz_together: snsShortTemplate.snsCTAOptions.next_quiz_together,
  sns_solved_praise: snsShortTemplate.snsCTAOptions.solved_praise,
};

export type ShortScriptLine = {
  id: string;
  speaker: ShortSpeaker;
  duration: number;
  text: string;
  voiceText?: string;
  visual: ShortVisual;
  pose: ShortPose;
  listenerPose: ShortPose;
  sfx?: string;
  sfxVolume?: number;
  sfxDurationFrames?: number;
  visualDurationFrames?: number;
  ctaType?: ShortCtaType;
  ctaText?: string;
  questionText?: string;
  captionParts?: string[];
  audioFile?: string;
  audioDurationFrames?: number;
  pauseAfterFrames?: number;
};

export type ShortScene = ShortScriptLine & {
  start: number;
  template: YouTubeShortTemplate | SnsShortTemplate;
  captionParts: string[];
  displayText: string;
  resolvedVoiceText: string;
  resolvedAudioFile: string;
  audioDurationFrames: number;
  mascotPose: ShortPose;
  buddyPose: ShortPose;
  sfxVolume: number;
};

export const youtubeShortScriptLines = youtubeScriptData as ShortScriptLine[];
export const snsShortScriptLines = snsScriptData as ShortScriptLine[];
export const shortScriptLines = youtubeShortScriptLines;

const templateByPlatform: Record<ShortPlatform, YouTubeShortTemplate | SnsShortTemplate> = {
  youtube: youtubeShortTemplate,
  sns: snsShortTemplate,
};

export const normalizeShortVoiceText = (text: string): string =>
  applyReadingRules(text)
    .replace(/(\d+)\s*\/\s*(\d+)/g, (_match, numerator, denominator) => `${denominator}ぶんの${numerator}`)
    .replace(/\s*\+\s*/g, 'たす')
    .replace(/\s*=\s*/g, 'は');

export const getShortAudioFile = (line: ShortScriptLine): string => line.audioFile ?? `audio/generated/shorts/${line.id}.wav`;

export const getShortDisplayText = (line: ShortScriptLine): string => {
  if (line.visual !== 'cta') {
    return line.text;
  }

  return line.ctaText ?? (line.ctaType ? ctaTextByType[line.ctaType] : undefined) ?? line.text;
};

const getShortScriptLines = (platform: ShortPlatform): ShortScriptLine[] => {
  return platform === 'youtube' ? youtubeShortScriptLines : snsShortScriptLines;
};

export const buildShortScenes = (platform: ShortPlatform): ShortScene[] => {
  let startFrame = 0;
  const template = templateByPlatform[platform];

  return getShortScriptLines(platform).map((line) => {
    const isEnpitchiSpeaking = line.speaker === 'enpitchi';
    const audioDurationFrames = line.audioDurationFrames ?? line.duration;
    const displayText = getShortDisplayText(line);
    const scene: ShortScene = {
      ...line,
      start: startFrame,
      template,
      displayText,
      captionParts: buildCaptionParts(displayText, line.captionParts),
      resolvedVoiceText: normalizeShortVoiceText(line.voiceText ?? displayText),
      resolvedAudioFile: getShortAudioFile(line),
      audioDurationFrames,
      mascotPose: isEnpitchiSpeaking ? line.pose : line.listenerPose,
      buddyPose: isEnpitchiSpeaking ? line.listenerPose : line.pose,
      sfxVolume: line.sfxVolume ?? 1,
    };

    startFrame += line.duration;
    return scene;
  });
};

export const SHORT_FPS = 30;
export const SHORT_OUTRO_PADDING_FRAMES = 12;

export const getShortDurationFrames = (scenes: ShortScene[]): number => {
  const lastScene = scenes[scenes.length - 1];
  const lastSceneEndFrame = lastScene
    ? lastScene.start +
      Math.max(lastScene.audioDurationFrames, lastScene.sfxDurationFrames ?? 0, lastScene.visualDurationFrames ?? 0) +
      SHORT_OUTRO_PADDING_FRAMES
    : 0;

  return Math.max(
    lastSceneEndFrame,
    scenes.slice(0, -1).reduce((max, scene) => Math.max(max, scene.start + scene.duration), 0),
  );
};

export const youtubeShortScenes = buildShortScenes('youtube');
export const snsShortScenes = buildShortScenes('sns');
export const shortScenes = youtubeShortScenes;

export const YOUTUBE_SHORT_DURATION_FRAMES = getShortDurationFrames(youtubeShortScenes);
export const SNS_SHORT_DURATION_FRAMES = getShortDurationFrames(snsShortScenes);
export const SHORT_DURATION_FRAMES = YOUTUBE_SHORT_DURATION_FRAMES;
