import scriptData from './youtube-short-script.json';
import {buildCaptionParts} from '../components/caption-timing';

export type SocialShortSceneType = 'hook' | 'trivia' | 'reason' | 'testPoint' | 'summary' | 'cta';

export type SocialShortScriptLine = {
  id: string;
  duration: number;
  type: SocialShortSceneType;
  text: string;
  captionParts?: string[];
  headline: string;
  body: string;
  emphasis?: string[];
  sfx?: string;
  sfxVolume?: number;
};

export type SocialShortScene = SocialShortScriptLine & {
  start: number;
  captionParts: string[];
  emphasis: string[];
  sfxVolume: number;
};

export const SOCIAL_SHORT_FPS = 30;
export const SOCIAL_SHORT_WIDTH = 1080;
export const SOCIAL_SHORT_HEIGHT = 1920;

export const buildSocialShortScenes = (): SocialShortScene[] => {
  let start = 0;

  return (scriptData as SocialShortScriptLine[]).map((line) => {
    const scene: SocialShortScene = {
      ...line,
      start,
      captionParts: buildCaptionParts(line.text, line.captionParts),
      emphasis: line.emphasis ?? [],
      sfxVolume: line.sfxVolume ?? 0.16,
    };
    start += line.duration;
    return scene;
  });
};

export const socialShortScenes = buildSocialShortScenes();
export const SOCIAL_SHORT_DURATION_FRAMES = socialShortScenes.reduce(
  (total, scene) => Math.max(total, scene.start + scene.duration),
  0,
);
