import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Caption} from '../components/Caption';
import {selectTimedCaption} from '../components/caption-timing';
import '../components/caption.css';
import {CharacterMotion, CharacterPose, scenes, Speaker, StudyScene, totalDuration} from './scenes';
import './style.css';

export const VIDEO_FPS = 30;
export const VIDEO_DURATION_FRAMES = totalDuration;

type CharacterId = 'enpitchi' | 'keshippi';
type MouthState = 'close' | 'open';

const enpitchiImage = (pose: CharacterPose, state: MouthState) => {
  const fileName = pose === 'laughing' && state === 'close' ? 'mouth_closed.png' : `mouth-${state}.png`;
  return staticFile(`characters/enpitchi_v2/${pose}/${fileName}`);
};

const keshippiImage = (pose: CharacterPose, state: MouthState) => {
  return staticFile(`characters/keshippi_v2/${pose}/mouth-${state}.png`);
};

const getScene = (frame: number): StudyScene => {
  return scenes.find((scene) => frame >= scene.start && frame < scene.start + scene.duration) ?? scenes[scenes.length - 1];
};

const getCaption = (scene: StudyScene, sceneFrame: number): string =>
  selectTimedCaption(scene.captionParts, scene.caption, sceneFrame, scene.audioDurationFrames);

const characterSpeaker = (character: CharacterId): Speaker => character;

const getMouthState = (character: CharacterId, scene: StudyScene, sceneFrame: number): MouthState => {
  const isSpeaking = scene.speaker === characterSpeaker(character);
  if (!isSpeaking || sceneFrame >= scene.audioDurationFrames) {
    return 'close';
  }
  return Math.floor(sceneFrame / 5) % 2 === 0 ? 'open' : 'close';
};

const hasMotion = (scene: StudyScene, motions: CharacterMotion[]) => motions.some((motion) => scene.motions.includes(motion));

const getMotionStyle = (scene: StudyScene, sceneFrame: number, character: CharacterId): React.CSSProperties => {
  let y = 0;
  let x = 0;
  let scale = 1;
  let rotate = 0;
  let filter = '';

  if (character === 'enpitchi' && hasMotion(scene, ['quizPop', 'scaleUp']) && sceneFrame < 9) {
    scale = interpolate(sceneFrame, [0, 4, 9], [1, 1.05, 1], {extrapolateRight: 'clamp'});
  }
  if (hasMotion(scene, ['correctHop', 'bounce']) && sceneFrame < 12) {
    y = -Math.sin((sceneFrame / 12) * Math.PI) * 14;
  }
  if (scene.motions.includes('glow') && sceneFrame < 24) {
    filter = 'drop-shadow(0 0 20px rgba(255, 238, 128, 0.8))';
  }
  if (scene.motions.includes('tsukkomiShake') && sceneFrame < 10) {
    x = Math.sin(sceneFrame * 1.8) * 8;
    rotate = Math.sin(sceneFrame * 1.8) * 2;
  }

  return {filter, transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`};
};

const EffectLayer: React.FC<{scene: StudyScene; sceneFrame: number}> = ({scene, sceneFrame}) => {
  if (sceneFrame > 30) {
    return null;
  }
  return <>{scene.motions.includes('sparkle') ? <div className="character-effect character-effect-sparkle" /> : null}</>;
};

const Character: React.FC<{
  character: CharacterId;
  pose: CharacterPose;
  side: 'left' | 'right';
  scene: StudyScene;
  sceneFrame: number;
}> = ({character, pose, side, scene, sceneFrame}) => {
  const mouthState = getMouthState(character, scene, sceneFrame);
  const motionStyle = getMotionStyle(scene, sceneFrame, character);

  return (
    <div className={`character character-${side}`} style={motionStyle}>
      <div className="character-art">
        <Img
          className="character-image character-base"
          src={character === 'enpitchi' ? enpitchiImage(pose, mouthState) : keshippiImage(pose, mouthState)}
        />
        <EffectLayer scene={scene} sceneFrame={sceneFrame} />
      </div>
    </div>
  );
};

const FractionText: React.FC<{top: string; bottom: string; size?: 'large' | 'medium' | 'small'}> = ({
  top,
  bottom,
  size = 'large',
}) => (
  <span className={`fraction fraction-${size}`}>
    <span className="fraction-value fraction-top">{top}</span>
    <svg className="fraction-line" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
      <line className="fraction-line-stroke" x1="0" y1="4" x2="100" y2="4" />
    </svg>
    <span className="fraction-value fraction-bottom">{bottom}</span>
  </span>
);

const Equals = () => <span className="operator">=</span>;
const Plus = () => <span className="operator">+</span>;

const ClassroomBackground: React.FC = () => <Img className="classroom-background" src={staticFile('backgrounds/classroom.png')} />;

const ScriptAudio: React.FC = () => (
  <>
    {scenes.map((scene) => (
      <Sequence key={scene.id} from={scene.start}>
        <Audio src={staticFile(scene.audioFile)} />
      </Sequence>
    ))}
  </>
);

const ScriptSfx: React.FC = () => (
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

const Blackboard: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div className="blackboard">
    <div className="chalk-content">{children}</div>
    <div className="chalk-tray">
      <span />
      <span />
      <span />
    </div>
  </div>
);

const StepArrow = () => <div className="step-arrow">↓</div>;

type DiagramStage = 'question' | 'whole' | 'one' | 'over' | 'answer';

const PieceRow: React.FC<{
  total: number;
  filled: number;
  kind: 'stamp' | 'sticker' | 'sugoroku';
  extra?: boolean;
}> = ({total, filled, kind, extra = false}) => (
  <div className={`piece-row piece-row-${kind} ${extra ? 'piece-row-extra' : ''}`} style={{gridTemplateColumns: `repeat(${total}, 1fr)`}}>
    {Array.from({length: total}).map((_, index) => (
      <span key={index} className={index < filled ? 'is-filled' : ''} />
    ))}
  </div>
);

const StampCardDiagram: React.FC<{stage: DiagramStage}> = ({stage}) => (
  <div className="concrete-demo stamp-demo">
    {stage === 'question' || stage === 'whole' ? (
      <>
        <div className="whole-card">
          <div className="stamp-whole-piece" />
          <div className="object-note">3マスのスタンプカード</div>
        </div>
        {stage === 'whole' ? (
          <div className="split-preview">
            <StepArrow />
            <PieceRow total={3} filled={3} kind="stamp" />
            <div className="object-note">3マスで1枚完成</div>
          </div>
        ) : null}
      </>
    ) : (
      <>
        <div className="part-group">
          <div className="part-label">ぴったり1</div>
          <PieceRow total={3} filled={3} kind="stamp" />
          <div className="object-note">3/3 = 1</div>
        </div>
        {stage === 'over' || stage === 'answer' ? (
          <div className="part-group extra-group">
            <div className="part-label">さらに</div>
            <PieceRow total={3} filled={1} kind="stamp" extra />
            <div className="object-note">+ 1/3</div>
          </div>
        ) : null}
      </>
    )}
  </div>
);

const StickerSheetDiagram: React.FC<{stage: DiagramStage}> = ({stage}) => (
  <div className="concrete-demo sticker-demo">
    {stage === 'question' ? (
      <div className="whole-card">
        <div className="sticker-whole-piece" />
        <div className="object-note">5個で1セットのシール台紙</div>
      </div>
    ) : (
      <>
        <div className="part-group">
          <div className="part-label">1セット</div>
          <PieceRow total={5} filled={5} kind="sticker" />
          <div className="object-note">5/5 = 1</div>
        </div>
        {stage === 'over' || stage === 'answer' ? (
          <div className="part-group extra-group">
            <div className="part-label">さらに</div>
            <PieceRow total={5} filled={2} kind="sticker" extra />
            <div className="object-note">+ 2/5</div>
          </div>
        ) : (
          <div className="object-note">1台紙を5個に分ける</div>
        )}
      </>
    )}
  </div>
);

const SugorokuDiagram: React.FC<{stage: DiagramStage}> = ({stage}) => (
  <div className="concrete-demo sugoroku-demo">
    {stage === 'question' ? (
      <div className="block-question">
        <PieceRow total={8} filled={8} kind="sugoroku" />
        <div className="object-note">8マスで1周するすごろく</div>
      </div>
    ) : (
      <>
        <div className="part-group">
          <div className="part-label">ぴったり1周</div>
          <PieceRow total={8} filled={8} kind="sugoroku" />
          <div className="object-note">8/8 = 1</div>
        </div>
        {stage === 'over' || stage === 'answer' ? (
          <div className="part-group extra-group block-extra-group">
            <div className="part-label">さらに</div>
            <PieceRow total={8} filled={1} kind="sugoroku" extra />
            <div className="object-note">+ 1/8</div>
          </div>
        ) : null}
      </>
    )}
  </div>
);

const SingleFractionQuestion: React.FC<{top: string; bottom: string; note?: string}> = ({top, bottom, note}) => (
  <>
    <div className="formula-row">
      <FractionText top={top} bottom={bottom} />
    </div>
    <div className="work-row">{note ?? '1より大きい？ 小さい？'}</div>
  </>
);

const SceneVisual: React.FC<{scene: StudyScene}> = ({scene}) => {
  if (scene.visual === 'theme') {
    return (
      <Blackboard>
        <div className="quiz-label">今日のテーマ</div>
        <div className="main-title">仮分数とは？</div>
        <div className="work-row">分子が分母と同じ、または大きい分数</div>
      </Blackboard>
    );
  }

  if (scene.visual === 'firstQuiz') {
    return (
      <Blackboard>
        <div className="quiz-label">まずクイズ</div>
        <SingleFractionQuestion top="4" bottom="3" note="1より大きいかな？" />
      </Blackboard>
    );
  }

  if (scene.visual === 'commonMistake') {
    return (
      <Blackboard>
        <div className="quiz-label">答え</div>
        {scene.id === 'answer_one' ? (
          <>
            <div className="formula-row">
              <FractionText top="3" bottom="3" />
              <Equals />
              <span className="integer-value">1</span>
            </div>
            <div className="work-row">3つで1セットが全部ある</div>
          </>
        ) : scene.id === 'answer_compare' ? (
          <div className="step-board large-step-board">
            <div>3/3 = 1</div>
            <StepArrow />
            <div>4/3 は 3/3 より大きい</div>
            <StepArrow />
            <div>だから 4/3 は 1より大きい</div>
          </div>
        ) : (
          <>
            <div className="main-title">4/3 は仮分数</div>
            <div className="work-row">分子 4 が 分母 3 より大きい</div>
          </>
        )}
      </Blackboard>
    );
  }

  if (scene.visual === 'basicRule') {
    return (
      <Blackboard>
        <div className="quiz-label">{scene.id === 'basic_rule_parts' ? '分子と分母' : '仮分数のルール'}</div>
        {scene.id === 'basic_rule_terms' ? (
          <div className="step-board rule-definition-board">
            <div className="main-title">仮分数</div>
            <div>（かぶんすう）</div>
          </div>
        ) : scene.id === 'basic_rule_parts' ? (
          <div className="terms-layout">
            <div className="term-fraction">
              <div className="term-label term-label-top">上の数：分子</div>
              <FractionText top="4" bottom="3" />
              <div className="term-label term-label-bottom">下の数：分母</div>
            </div>
          </div>
        ) : (
          <div className="step-board rule-definition-board">
            <div>分子が分母と同じ</div>
            <StepArrow />
            <div>または</div>
            <StepArrow />
            <div>分子が分母より大きい分数</div>
          </div>
        )}
      </Blackboard>
    );
  }

  if (scene.visual === 'example1') {
    const stage: DiagramStage =
      scene.id === 'example_1_start'
        ? 'question'
        : scene.id === 'example_1_add_one'
          ? 'whole'
          : scene.id === 'example_1_one_check'
            ? 'one'
            : scene.id === 'example_1_add_two'
              ? 'over'
              : 'answer';
    return (
      <Blackboard>
        <div className="quiz-label">例題1 スタンプカード</div>
        <div className="example-layout">
          <StampCardDiagram stage={stage} />
          <div className="example-formula">
            {scene.id === 'example_1_start' ? <SingleFractionQuestion top="4" bottom="3" note="仮分数かな？" /> : null}
            {scene.id === 'example_1_add_one' ? (
              <div className="step-board">
                <div>3マスで1枚完成</div>
                <StepArrow />
                <div>3/3 = 1</div>
                <StepArrow />
                <div>4/3 は1マス多い</div>
              </div>
            ) : null}
            {scene.id === 'example_1_one_check' ? (
              <div className="step-board">
                <div>3/3 = 1</div>
                <StepArrow />
                <div>ちょうど1セット</div>
              </div>
            ) : null}
            {scene.id === 'example_1_add_two' ? (
              <div className="step-board">
                <div>4/3 は 3/3 より大きい</div>
                <StepArrow />
                <div>1より大きい</div>
              </div>
            ) : null}
            {scene.id === 'example_1_answer' ? (
              <div className="step-board">
                <div>3/3 = 1</div>
                <StepArrow />
                <div>4/3 は 3/3 より大きい</div>
                <StepArrow />
                <div>だから仮分数</div>
              </div>
            ) : null}
          </div>
        </div>
      </Blackboard>
    );
  }

  if (scene.visual === 'example2') {
    const stage: DiagramStage =
      scene.id === 'example_2_start' ? 'question' : scene.id === 'example_2_add_two' ? 'one' : scene.id === 'example_2_add_one' ? 'over' : 'answer';
    return (
      <Blackboard>
        <div className="quiz-label">例題2 シール台紙</div>
        <div className="example-layout">
          <StickerSheetDiagram stage={stage} />
          <div className="example-formula">
            {scene.id === 'example_2_start' ? <SingleFractionQuestion top="7" bottom="5" note="仮分数かな？" /> : null}
            {scene.id === 'example_2_add_two' ? (
              <div className="step-board">
                <div>5個で1セット</div>
                <StepArrow />
                <div>5/5 = 1</div>
              </div>
            ) : null}
            {scene.id === 'example_2_add_one' ? (
              <div className="step-board">
                <div>7/5 は 5/5 より大きい</div>
                <StepArrow />
                <div>1をこえる</div>
              </div>
            ) : null}
            {scene.id === 'example_2_answer' ? (
              <div className="step-board">
                <div>5/5 = 1</div>
                <StepArrow />
                <div>7/5 は 5/5 より大きい</div>
                <StepArrow />
                <div>だから仮分数</div>
              </div>
            ) : null}
          </div>
        </div>
      </Blackboard>
    );
  }

  if (scene.visual === 'example3') {
    const stage: DiagramStage =
      scene.id === 'example_3_start'
        ? 'question'
        : scene.id === 'example_3_add_three'
          ? 'one'
          : scene.id === 'example_3_add_two'
            ? 'over'
            : 'answer';
    return (
      <Blackboard>
        <div className="quiz-label">例題3 すごろく</div>
        <div className="example-layout">
          <SugorokuDiagram stage={stage} />
          <div className="example-formula">
            {scene.id === 'example_3_start' ? <SingleFractionQuestion top="9" bottom="8" note="仮分数かな？" /> : null}
            {scene.id === 'example_3_add_three' ? (
              <div className="two-line-note">
                <div>8マスで1周</div>
                <div>8/8 = 1</div>
              </div>
            ) : null}
            {scene.id === 'example_3_add_two' ? (
              <div className="two-line-note">
                <div>9/8 は 8/8 より</div>
                <div>大きい</div>
              </div>
            ) : null}
            {scene.id === 'example_3_answer' ? (
              <div className="step-board">
                <div>8/8 = 1</div>
                <StepArrow />
                <div>9/8 は 8/8 より大きい</div>
                <StepArrow />
                <div>だから仮分数</div>
              </div>
            ) : null}
          </div>
        </div>
      </Blackboard>
    );
  }

  if (scene.visual === 'miniQuiz') {
    return (
      <Blackboard>
        <div className="quiz-label">分子と分母が同じ場合</div>
        <div className="formula-row">
          <FractionText top="6" bottom="6" />
          <Equals />
          <span className="integer-value">1</span>
        </div>
        <div className="step-board">
          <div>分子と分母が同じ</div>
          <StepArrow />
          <div>これも仮分数</div>
        </div>
      </Blackboard>
    );
  }

  if (scene.visual === 'miniQuizAnswer') {
    return (
      <Blackboard>
        <div className="quiz-label">よくある勘違い</div>
        <div className="main-title">分数はいつも小さい？</div>
        <div className="step-board rule-definition-board">
          <div>実はちがう！</div>
          <div>分子 = 分母 なら 1</div>
          <div>分子 &gt; 分母 なら 1をこえる</div>
        </div>
      </Blackboard>
    );
  }

  if (scene.visual === 'summary') {
    return (
      <Blackboard>
        <div className="quiz-label">ミニクイズ</div>
        {scene.id === 'mini_quiz_answer' ? (
          <>
            <div className="answer-stamp">答え：仮分数</div>
            <div className="formula-row">
              <FractionText top="6" bottom="6" />
              <Equals />
              <span className="integer-value">1</span>
            </div>
            <div className="work-row">分子と分母が同じだから</div>
          </>
        ) : (
          <>
            <SingleFractionQuestion top="6" bottom="6" note="仮分数かな？" />
            <div className="work-row">{scene.id === 'mini_quiz_think' ? '分子と分母が同じ' : '考えてみよう'}</div>
          </>
        )}
      </Blackboard>
    );
  }

  return (
    <Blackboard>
      <div className="quiz-label">まとめ</div>
      <div className="summary-list">
        <div>✓ 分子が分母と同じ</div>
        <div>✓ または</div>
        <div>✓ 分子が分母より大きい</div>
        <div>これが仮分数</div>
      </div>
    </Blackboard>
  );
};

export const FractionAdditionVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = getScene(frame);
  const sceneFrame = frame - scene.start;
  const caption = getCaption(scene, sceneFrame);

  return (
    <AbsoluteFill className="video-bg">
      <ScriptAudio />
      <ScriptSfx />
      <ClassroomBackground />

      <div className="top-band">
        <div className="lesson-kicker">小学生向け 勉強YouTube</div>
      </div>

      <SceneVisual scene={scene} />

      <Character character="enpitchi" pose={scene.mascotPose} side="left" scene={scene} sceneFrame={sceneFrame} />
      <Character character="keshippi" pose={scene.buddyPose} side="right" scene={scene} sceneFrame={sceneFrame} />

      <Caption>{caption}</Caption>
    </AbsoluteFill>
  );
};
