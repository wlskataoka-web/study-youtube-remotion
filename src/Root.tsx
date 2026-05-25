import React from 'react';
import {Composition} from 'remotion';
import {FractionAdditionVideo, VIDEO_DURATION_FRAMES, VIDEO_FPS} from './fraction-addition/FractionAdditionVideo';
import {
  SnsShortFractionAdditionVideo,
  SNS_SHORT_VIDEO_DURATION_FRAMES,
  SHORT_VIDEO_FPS,
  YouTubeShortFractionAdditionVideo,
  YOUTUBE_SHORT_VIDEO_DURATION_FRAMES,
} from './short-fraction-addition/ShortFractionAdditionVideo';
import {FractionOverOneThumbnail} from './thumbnails/FractionOverOneThumbnail';
import {
  ShortSocialQuizVideo,
  SOCIAL_SHORT_VIDEO_DURATION_FRAMES,
  SOCIAL_SHORT_VIDEO_FPS,
} from './short-social-quiz/ShortSocialQuizVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FractionAddition"
        component={FractionAdditionVideo}
        durationInFrames={VIDEO_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
      <Composition
        id="FractionAdditionYouTubeShort"
        component={YouTubeShortFractionAdditionVideo}
        durationInFrames={YOUTUBE_SHORT_VIDEO_DURATION_FRAMES}
        fps={SHORT_VIDEO_FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      <Composition
        id="FractionAdditionSnsShort"
        component={SnsShortFractionAdditionVideo}
        durationInFrames={SNS_SHORT_VIDEO_DURATION_FRAMES}
        fps={SHORT_VIDEO_FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      <Composition
        id="FractionOverOneThumbnail"
        component={FractionOverOneThumbnail}
        durationInFrames={1}
        fps={VIDEO_FPS}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
      <Composition
        id="SocialTriviaShort"
        component={ShortSocialQuizVideo}
        durationInFrames={SOCIAL_SHORT_VIDEO_DURATION_FRAMES}
        fps={SOCIAL_SHORT_VIDEO_FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
