import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Caption} from '../components/Caption';
import {selectTimedCaption} from '../components/caption-timing';
import '../components/caption.css';
import './social-short-style.css';
import {
  SOCIAL_SHORT_DURATION_FRAMES,
  SOCIAL_SHORT_FPS,
  SocialShortScene,
  socialShortScenes,
} from './social-short-scenes';

export const SOCIAL_SHORT_VIDEO_FPS = SOCIAL_SHORT_FPS;
export const SOCIAL_SHORT_VIDEO_DURATION_FRAMES = SOCIAL_SHORT_DURATION_FRAMES;

const getScene = (frame: number): SocialShortScene =>
  socialShortScenes.find((scene) => frame >= scene.start && frame < scene.start + scene.duration) ??
  socialShortScenes[socialShortScenes.length - 1];

const SceneSfx: React.FC = () => (
  <>
    {socialShortScenes.map((scene) =>
      scene.sfx ? (
        <Sequence key={`${scene.id}-sfx`} from={scene.start}>
          <Audio src={staticFile(`sfx/${scene.sfx}`)} volume={scene.sfxVolume} />
        </Sequence>
      ) : null,
    )}
  </>
);

const Progress: React.FC<{scene: SocialShortScene}> = ({scene}) => (
  <div className="social-short-progress">
    {socialShortScenes.map((item) => (
      <span key={item.id} className={item.start <= scene.start ? 'is-active' : ''} />
    ))}
  </div>
);

const KeywordList: React.FC<{scene: SocialShortScene}> = ({scene}) => (
  <div className="social-short-keywords">
    {scene.emphasis.map((keyword) => (
      <span key={keyword} className="social-short-keyword">
        {keyword}
      </span>
    ))}
  </div>
);

const MainCard: React.FC<{scene: SocialShortScene}> = ({scene}) => {
  const isTestPoint = scene.type === 'testPoint';

  return (
    <div className={`social-short-card social-short-card-${scene.type}`}>
      <div className="social-short-eyebrow">{scene.headline}</div>
      {isTestPoint ? (
        <div className="social-short-test-card">
          <div className="social-short-test-title">覚えるポイント</div>
          <div className="social-short-test-point">{scene.body}</div>
        </div>
      ) : (
        <>
          <div className="social-short-headline">{scene.body}</div>
          <KeywordList scene={scene} />
        </>
      )}
    </div>
  );
};

export const ShortSocialQuizVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = getScene(frame);
  const sceneFrame = frame - scene.start;
  const caption = selectTimedCaption(scene.captionParts, scene.text, sceneFrame, scene.duration);

  return (
    <AbsoluteFill className="social-short">
      <SceneSfx />
      <div className="social-short-bg-grid" />
      <div className="social-short-shell">
        <div className="social-short-label">
          <span>中学社会Shorts</span>
          <span className="social-short-unit">歴史</span>
        </div>
        <MainCard scene={scene} />
        <Progress scene={scene} />
      </div>
      <Caption className="social-short-caption">{caption}</Caption>
    </AbsoluteFill>
  );
};
