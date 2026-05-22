import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Chalkboard} from '../components/Chalkboard';
import {Caption} from '../components/Caption';
import {selectTimedCaption} from '../components/caption-timing';
import '../components/caption.css';
import {
  ShortPose,
  ShortScene,
  snsShortScenes,
  SNS_SHORT_DURATION_FRAMES,
  SHORT_FPS,
  youtubeShortScenes,
  YOUTUBE_SHORT_DURATION_FRAMES,
} from './short-scenes';
import type {ShortBoardStep, ShortFormula} from './youtube-short-template';
import './short-style.css';

export const SHORT_VIDEO_FPS = SHORT_FPS;
export const YOUTUBE_SHORT_VIDEO_DURATION_FRAMES = YOUTUBE_SHORT_DURATION_FRAMES;
export const SNS_SHORT_VIDEO_DURATION_FRAMES = SNS_SHORT_DURATION_FRAMES;
export const SHORT_VIDEO_DURATION_FRAMES = YOUTUBE_SHORT_VIDEO_DURATION_FRAMES;

type CharacterId = 'enpitchi' | 'keshippi';
type MouthState = 'close' | 'open';

const characterImage = (character: CharacterId, pose: ShortPose, mouthState: MouthState): string => {
  const fileName = character === 'enpitchi' && pose === 'laughing' && mouthState === 'close' ? 'mouth_closed.png' : `mouth-${mouthState}.png`;
  return staticFile(`characters/${character}_v2/${pose}/${fileName}`);
};

const getScene = (scenes: ShortScene[], frame: number): ShortScene =>
  scenes.find((scene) => frame >= scene.start && frame < scene.start + scene.duration) ?? scenes[scenes.length - 1];

const getCaption = (scene: ShortScene, sceneFrame: number): string => {
  return selectTimedCaption(scene.captionParts, scene.displayText, sceneFrame, scene.audioDurationFrames);
};

const getMouthState = (character: CharacterId, scene: ShortScene, sceneFrame: number): MouthState => {
  if (scene.speaker !== character || sceneFrame >= scene.audioDurationFrames) {
    return 'close';
  }

  return Math.floor(sceneFrame / 5) % 2 === 0 ? 'open' : 'close';
};

const ScriptAudio: React.FC<{scenes: ShortScene[]}> = ({scenes}) => (
  <>
    {scenes.map((scene) => (
      <Sequence key={scene.id} from={scene.start}>
        <Audio src={staticFile(scene.resolvedAudioFile)} />
      </Sequence>
    ))}
  </>
);

const ScriptSfx: React.FC<{scenes: ShortScene[]}> = ({scenes}) => (
  <>
    {scenes.map((scene) =>
      scene.sfx ? (
        <Sequence key={`${scene.id}-sfx`} from={scene.start}>
          <Audio src={staticFile(`sfx/${scene.sfx}`)} volume={scene.sfxVolume} />
        </Sequence>
      ) : null,
    )}
  </>
);

const ShortBackground: React.FC = () => (
  <Img className="short-background" src={staticFile('backgrounds/short-classroom-board.png')} />
);

const Character: React.FC<{
  character: CharacterId;
  pose: ShortPose;
  scene: ShortScene;
  sceneFrame: number;
}> = ({character, pose, scene, sceneFrame}) => {
  const mouthState = getMouthState(character, scene, sceneFrame);
  return (
    <div className={`short-character short-character-${character}`}>
      <Img className="short-character-image" src={characterImage(character, pose, mouthState)} />
    </div>
  );
};

const FractionText: React.FC<{top: string; bottom: string; topClassName?: string; bottomClassName?: string; className?: string}> = ({
  top,
  bottom,
  topClassName,
  bottomClassName,
  className,
}) => (
  <span className={`short-fraction${className ? ` ${className}` : ''}`}>
    <span className={topClassName}>{top}</span>
    <span className="short-fraction-line" />
    <span className={bottomClassName}>{bottom}</span>
  </span>
);

const QuestionText: React.FC<{text: string}> = ({text}) => {
  const match = text.match(/^(\d+)\/(\d+)\s*(.*)$/);

  if (!match) {
    return <span>{text}</span>;
  }

  return (
    <>
      <FractionText top={match[1]} bottom={match[2]} className="short-question-fraction" />
      <span>{match[3]}</span>
    </>
  );
};

const OpeningQuestion: React.FC<{scene: ShortScene}> = ({scene}) => (
  <div className="short-opening-question">
    <QuestionText text={scene.questionText ?? scene.template.openingQuestionText} />
  </div>
);

const Formula: React.FC<{formula: ShortFormula}> = ({formula}) => {
  const showAnswer = formula.answer && !formula.showQuestionMark;
  const isSingleFraction = !formula.right;

  if (isSingleFraction) {
    return (
      <div className="short-formula short-formula-single">
        <FractionText top={formula.left.numerator} bottom={formula.left.denominator} />
        {formula.resultText ? <span className="short-result-text">{formula.resultText}</span> : null}
        {!formula.resultText && formula.comparisonText ? <span className="short-comparison-text">{formula.comparisonText}</span> : null}
      </div>
    );
  }

  return (
    <div className="short-formula">
      <FractionText top={formula.left.numerator} bottom={formula.left.denominator} />
      <span className="short-operator">+</span>
      <FractionText top={formula.right!.numerator} bottom={formula.right!.denominator} />
      <span className="short-operator">=</span>
      {showAnswer && formula.answer ? (
        <FractionText top={formula.answer.numerator} bottom={formula.answer.denominator} />
      ) : (
        <span className="short-question">?</span>
      )}
    </div>
  );
};

const ExplainFormula: React.FC<{step: ShortBoardStep}> = ({step}) => {
  const showNumerators = Boolean(step.showNumerators);
  const showAnswer = Boolean(step.showAnswer);
  const answer = step.formula.answer;
  const isSingleFraction = !step.formula.right;

  if (isSingleFraction) {
    return (
      <div className="short-explain-wrap">
        <div className="short-formula short-explain-formula short-formula-single">
          <FractionText
            top={step.formula.left.numerator}
            bottom={step.formula.left.denominator}
            className={showAnswer ? 'short-answer-emphasis' : undefined}
          />
          {step.formula.resultText ? <span className="short-result-text">{step.formula.resultText}</span> : null}
        </div>
        <div className="short-explain-steps">
          {step.denominatorText ? <div className="short-explain-step short-denominator-step">{step.denominatorText}</div> : null}
          {step.numeratorText ? (
            <div className={`short-explain-step short-numerator-step${showNumerators ? ' is-visible' : ''}`}>{step.numeratorText}</div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="short-explain-wrap">
      <div className="short-formula short-explain-formula">
        <FractionText
          top={step.formula.left.numerator}
          bottom={step.formula.left.denominator}
          topClassName={showNumerators ? 'short-numerator-highlight' : undefined}
          bottomClassName={step.showDenominator ? 'short-denominator-highlight' : undefined}
        />
        <span className="short-operator">+</span>
        <FractionText
          top={step.formula.right!.numerator}
          bottom={step.formula.right!.denominator}
          topClassName={showNumerators ? 'short-numerator-highlight' : undefined}
          bottomClassName={step.showDenominator ? 'short-denominator-highlight' : undefined}
        />
        <span className="short-operator">=</span>
        {answer ? (
          <FractionText
            top={answer.numerator}
            bottom={answer.denominator}
            className={showAnswer ? 'short-answer-emphasis' : undefined}
            topClassName={showAnswer ? 'short-numerator-highlight' : undefined}
            bottomClassName={step.showDenominator ? 'short-denominator-highlight' : undefined}
          />
        ) : (
          <span className="short-question">?</span>
        )}
      </div>
      <div className="short-explain-steps">
        {step.denominatorText ? <div className="short-explain-step short-denominator-step">{step.denominatorText}</div> : null}
        {step.numeratorText ? (
          <div className={`short-explain-step short-numerator-step${showNumerators ? ' is-visible' : ''}`}>{step.numeratorText}</div>
        ) : null}
      </div>
    </div>
  );
};

const OpeningQuestionBoard: React.FC<{scene: ShortScene; sceneFrame: number}> = ({scene, sceneFrame}) => {
  const showBenchmark =
    scene.id === 'short_explain_denominator' ||
    scene.id === 'short_explain_numerator' ||
    scene.id === 'short_confirm_think';
  const showComparison = scene.id === 'short_explain_numerator' || scene.id === 'short_confirm_think';
  const showThinkingBeat = scene.visual === 'think1';
  const isCompactQuestion = showBenchmark || showComparison;
  const count = Math.max(1, 3 - Math.floor(sceneFrame / 30));

  return (
    <Chalkboard className={`short-board short-opening-reason-board${isCompactQuestion ? ' is-compact' : ''}`}>
      <OpeningQuestion scene={scene} />
      <div className="short-opening-reason-steps">
        {showThinkingBeat ? (
          <div className="short-opening-step short-opening-think-step">
            <span>考えてね</span>
            <span className="short-opening-count">{count}</span>
          </div>
        ) : null}
        {showBenchmark ? (
          <div className="short-opening-step short-opening-benchmark">
            <FractionText top="8" bottom="8" className="short-inline-fraction" />
            <span>= 1</span>
          </div>
        ) : null}
        {showComparison ? (
          <div className="short-opening-step short-opening-comparison">
            <FractionText top="9" bottom="8" className="short-inline-fraction" />
            <span>は</span>
            <FractionText top="8" bottom="8" className="short-inline-fraction" />
            <span>より大きい</span>
          </div>
        ) : null}
      </div>
    </Chalkboard>
  );
};

const getBoardStep = (scene: ShortScene): ShortBoardStep => {
  if (scene.visual === 'quiz1') {
    return scene.template.boardSteps.quiz;
  }

  if (scene.visual === 'think1') {
    return scene.template.boardSteps.think;
  }

  if (scene.visual === 'answer1') {
    return scene.template.boardSteps.answer;
  }

  if (scene.visual === 'explain') {
    if (scene.id === 'short_examples') {
      return scene.template.boardSteps.examples;
    }

    if (scene.id === 'short_confirm_think') {
      return scene.template.boardSteps.explainNumerator;
    }

    if (scene.id === 'short_explain_numerator') {
      return scene.template.boardSteps.explainNumerator;
    }

    if (scene.id === 'short_explain_answer') {
      return scene.template.boardSteps.explainAnswer;
    }

    return scene.template.boardSteps.explainDenominator;
  }

  return scene.template.boardSteps.finalQuiz;
};

const Board: React.FC<{scene: ShortScene; sceneFrame: number}> = ({scene, sceneFrame}) => {
  const step = getBoardStep(scene);

  if (scene.visual === 'hook') {
    return <OpeningQuestionBoard scene={scene} sceneFrame={sceneFrame} />;
  }

  if (scene.visual === 'quiz1') {
    return <OpeningQuestionBoard scene={scene} sceneFrame={sceneFrame} />;
  }

  if (scene.visual === 'think1') {
    return <OpeningQuestionBoard scene={scene} sceneFrame={sceneFrame} />;
  }

  if (scene.visual === 'answer1') {
    return (
      <Chalkboard className="short-board">
        <div className="short-label">{step.label}</div>
        {step.resultMark ? <div className="short-mark">{step.resultMark}</div> : null}
        <Formula formula={step.formula} />
      </Chalkboard>
    );
  }

  if (scene.visual === 'explain') {
    if (
      scene.id === 'short_explain_denominator' ||
      scene.id === 'short_explain_numerator' ||
      scene.id === 'short_confirm_think'
    ) {
      return <OpeningQuestionBoard scene={scene} sceneFrame={sceneFrame} />;
    }

    if (scene.id === 'short_examples') {
      return (
        <Chalkboard className="short-board">
          <div className="short-label">{step.label}</div>
          <div className="short-example-list">
            <FractionText top="4" bottom="3" />
            <FractionText top="7" bottom="5" />
            <FractionText top="9" bottom="8" />
          </div>
          {step.note ? <div className="short-note">{step.note}</div> : null}
        </Chalkboard>
      );
    }

    return (
      <Chalkboard className="short-board">
        <div className="short-label">{step.label}</div>
        <ExplainFormula step={step} />
      </Chalkboard>
    );
  }

  if (scene.visual === 'quiz2' || scene.visual === 'comment' || scene.visual === 'cta') {
    return (
      <Chalkboard className="short-board">
        <div className="short-label">{step.label}</div>
        <Formula formula={step.formula} />
      </Chalkboard>
    );
  }
};

const ShortFractionAdditionVideoBase: React.FC<{scenes: ShortScene[]}> = ({scenes}) => {
  const frame = useCurrentFrame();
  const scene = getScene(scenes, frame);
  const sceneFrame = frame - scene.start;
  const caption = getCaption(scene, sceneFrame);

  return (
    <AbsoluteFill className="short-bg">
      <ScriptAudio scenes={scenes} />
      <ScriptSfx scenes={scenes} />
      <ShortBackground />

      <div className="short-top">{scene.template.targetLabel}</div>
      <Board scene={scene} sceneFrame={sceneFrame} />
      <Character character="enpitchi" pose={scene.mascotPose} scene={scene} sceneFrame={sceneFrame} />
      <Character character="keshippi" pose={scene.buddyPose} scene={scene} sceneFrame={sceneFrame} />
      <Caption className="short-caption">{caption}</Caption>
    </AbsoluteFill>
  );
};

export const YouTubeShortFractionAdditionVideo: React.FC = () => <ShortFractionAdditionVideoBase scenes={youtubeShortScenes} />;

export const SnsShortFractionAdditionVideo: React.FC = () => <ShortFractionAdditionVideoBase scenes={snsShortScenes} />;

export const ShortFractionAdditionVideo = YouTubeShortFractionAdditionVideo;
