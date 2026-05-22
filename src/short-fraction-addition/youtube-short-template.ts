import type {ShortPose, ShortSpeaker} from './short-scenes';

export type FractionFormulaValue = {
  numerator: string;
  denominator: string;
};

export type ShortFormula = {
  left: FractionFormulaValue;
  right?: FractionFormulaValue;
  operator?: '+';
  answer?: FractionFormulaValue;
  resultText?: string;
  comparisonText?: string;
  showQuestionMark?: boolean;
};

export type ShortBoardStepKey =
  | 'quiz'
  | 'think'
  | 'answer'
  | 'explainDenominator'
  | 'explainNumerator'
  | 'explainAnswer'
  | 'examples'
  | 'finalQuiz';

export type ShortBoardStep = {
  label: string;
  formula: ShortFormula;
  note?: string;
  resultMark?: '〇' | '×';
  showCountdown?: boolean;
  showDenominator?: boolean;
  showNumerators?: boolean;
  showAnswer?: boolean;
  denominatorText?: string;
  numeratorText?: string;
};

export type ShortCharacterTemplate = {
  id: 'enpitchi' | 'keshippi';
  role: string;
  side: 'left' | 'right';
  defaultPose: ShortPose;
  voicevoxName: string;
};

export type ShortVoiceLineTemplate = {
  id: string;
  speaker: ShortSpeaker;
  text: string;
  voiceText: string;
  captionParts?: string[];
  sfx?: string;
};

export type YouTubeShortTemplate = {
  theme: string;
  targetLabel: string;
  openingHooks: string[];
  selectedOpeningHook: string;
  openingQuestionText: string;
  mainQuiz: ShortFormula;
  mainAnswer: FractionFormulaValue;
  shortExplanation: string[];
  finalQuiz: ShortFormula;
  finalMainVideoCTA: string;
  characters: ShortCharacterTemplate[];
  boardSteps: Record<ShortBoardStepKey, ShortBoardStep>;
  captions: {
    maxLines: 2;
    defaultPosition: 'belowBoardAboveCharacters';
    splitLongLinesWith: 'captionParts';
  };
  voiceLines: ShortVoiceLineTemplate[];
  sfx: {
    quiz: string;
    correct: string;
    wrong: string;
    comment?: string;
    cta?: string;
  };
  duration: {
    fps: number;
    outroPaddingFrames: number;
  };
};

export type SnsShortCtaOption =
  | 'other_quizzes'
  | 'follow_next_quiz'
  | 'save_retry'
  | 'next_quiz_together'
  | 'solved_praise'
  | 'main_video';

export const youtubeShortTemplate: YouTubeShortTemplate = {
  theme: '仮分数とは？',
  targetLabel: '小学生算数ショート',
  openingHooks: [
    'これ分かった人すごい！',
    'これ解けたら算数つよい！',
    '分数クイズ、いくよ！',
    '今日の算数チャレンジ！',
    'これ、意外とまちがえる！',
    '答えを言う前に考えてみて！',
    'これ、わかるピツ？',
    'えんぴっち先生から挑戦だピツ！',
  ],
  selectedOpeningHook: 'これ、わかるピツ？',
  openingQuestionText: '9/8 は1より大きい？',
  mainQuiz: {
    left: {numerator: '9', denominator: '8'},
    comparisonText: '1より大きい？',
    resultText: '答え：大きい',
    showQuestionMark: true,
  },
  mainAnswer: {numerator: '9', denominator: '8'},
  shortExplanation: [
    '8/8 は、8つ全部あるので1。',
    '9/8 は 8/8 より大きい。',
    '分子が分母と同じ、または大きい分数が仮分数です。',
  ],
  finalQuiz: {
    left: {numerator: '4', denominator: '3'},
    comparisonText: '仮分数かな？',
    showQuestionMark: true,
  },
  finalMainVideoCTA: '答えと考え方は概要欄で確認だピツ！',
  characters: [
    {
      id: 'enpitchi',
      role: '先生役。左側で問題提示、答え発表、短い解説、CTAを担当する。',
      side: 'left',
      defaultPose: 'pointing',
      voicevoxName: 'ずんだもん',
    },
    {
      id: 'keshippi',
      role: '生徒役。右側で考える時間や間違いやすい視点を担当する。',
      side: 'right',
      defaultPose: 'thinking',
      voicevoxName: '白上虎太郎',
    },
  ],
  boardSteps: {
    quiz: {
      label: '最初のクイズ',
      formula: {
        left: {numerator: '9', denominator: '8'},
        comparisonText: '1より大きい？',
        showQuestionMark: true,
      },
    },
    think: {
      label: '考える時間',
      formula: {
        left: {numerator: '9', denominator: '8'},
        comparisonText: '1より大きい？',
        showQuestionMark: true,
      },
      note: '8/8 とくらべる',
      showCountdown: true,
    },
    answer: {
      label: '答え発表',
      formula: {
        left: {numerator: '9', denominator: '8'},
        resultText: '答え：1より大きい',
      },
      resultMark: '〇',
    },
    explainDenominator: {
      label: '短い説明',
      formula: {
        left: {numerator: '8', denominator: '8'},
        resultText: '8/8 = 1',
      },
      showDenominator: true,
      denominatorText: '8つ全部で1',
    },
    explainNumerator: {
      label: '短い説明',
      formula: {
        left: {numerator: '9', denominator: '8'},
        resultText: '8/8 より大きい',
      },
      showDenominator: true,
      showNumerators: true,
      denominatorText: '8/8 より',
      numeratorText: '大きい',
    },
    explainAnswer: {
      label: '短い説明',
      formula: {
        left: {numerator: '9', denominator: '8'},
        resultText: '仮分数',
      },
      showDenominator: true,
      showNumerators: true,
      showAnswer: true,
      denominatorText: '分子が分母と同じ',
      numeratorText: 'または大きい分数',
    },
    examples: {
      label: '追加例',
      formula: {
        left: {numerator: '4', denominator: '3'},
        resultText: '7/5  9/8',
      },
      note: 'ぜんぶ仮分数',
    },
    finalQuiz: {
      label: '最後の問題',
      formula: {
        left: {numerator: '4', denominator: '3'},
        comparisonText: '仮分数かな？',
        showQuestionMark: true,
      },
    },
  },
  captions: {
    maxLines: 2,
    defaultPosition: 'belowBoardAboveCharacters',
    splitLongLinesWith: 'captionParts',
  },
  voiceLines: [
    {
      id: 'short_hook',
      speaker: 'enpitchi',
      text: 'これ、わかるピツ？',
      voiceText: 'これ、わかるピツ',
      captionParts: ['これ、わかるピツ？'],
      sfx: 'pop.mp3',
    },
    {
      id: 'short_quiz_1',
      speaker: 'enpitchi',
      text: '9/8 は、1より大きい？',
      voiceText: '8分の9は、いちより大きい？',
      sfx: 'quiz.mp3',
    },
    {
      id: 'short_think_1',
      speaker: 'keshippi',
      text: '8/8 が1だから…',
      voiceText: '8分の8がいちだから',
    },
    {
      id: 'short_answer_1',
      speaker: 'enpitchi',
      text: '答えは、大きい！',
      voiceText: '答えは、大きい、だピツ',
      sfx: 'correct.mp3',
    },
    {
      id: 'short_youtube_cta',
      speaker: 'enpitchi',
      text: '答えと考え方は概要欄で確認だピツ！',
      voiceText: '答えと考え方は概要欄でかくにんだピツ！',
      captionParts: ['答えと考え方は', '概要欄で確認だピツ！'],
    },
  ],
  sfx: {
    quiz: 'quiz.mp3',
    correct: 'correct.mp3',
    wrong: 'tsukkomi.mp3',
    cta: 'level_up.mp3',
  },
  duration: {
    fps: 30,
    outroPaddingFrames: 12,
  },
};
