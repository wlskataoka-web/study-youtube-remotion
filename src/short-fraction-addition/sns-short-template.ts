import {youtubeShortTemplate, SnsShortCtaOption, YouTubeShortTemplate} from './youtube-short-template';

export type SnsShortTemplate = YouTubeShortTemplate & {
  finalCommentPrompt: string;
  finalSNSCTA: string;
  useMainVideoCTA: boolean;
  snsCTAOptions: Record<SnsShortCtaOption, string>;
};

export const snsShortTemplate: SnsShortTemplate = {
  ...youtubeShortTemplate,
  targetLabel: '小学生算数クイズ',
  selectedOpeningHook: '算数チャレンジ！',
  openingQuestionText: '9/8 は1より大きい？',
  finalCommentPrompt: '答えはコメントで教えてピツ！',
  finalSNSCTA: '仮分数、わかったかな？ほかの分数でも試してみてね！',
  useMainVideoCTA: false,
  snsCTAOptions: {
    other_quizzes: '他の問題も一緒に解いていくピツ！',
    follow_next_quiz: '仮分数、わかったかな？ほかの分数でも試してみてね！',
    save_retry: '保存して、あとでもう一度考えるピツ！',
    next_quiz_together: '次のクイズも一緒にやるえん！',
    solved_praise: '解けた人はすごいピツ！',
    main_video: '考え方は本編で確認だピツ！',
  },
  voiceLines: [
    {
      id: 'short_hook_sns',
      speaker: 'enpitchi',
      text: '算数チャレンジ！',
      voiceText: 'さんすうチャレンジ',
      captionParts: ['算数チャレンジ！'],
      sfx: 'pop.mp3',
    },
    ...youtubeShortTemplate.voiceLines.filter((line) => !line.id.includes('youtube') && line.id !== 'short_hook'),
    {
      id: 'short_comment',
      speaker: 'enpitchi',
      text: '答えはコメントで教えてピツ！',
      voiceText: '答えはコメントで教えてピツ',
      captionParts: ['答えはコメントで', '教えてピツ！'],
      sfx: 'pop.mp3',
    },
    {
      id: 'short_cta',
      speaker: 'enpitchi',
      text: '答えはコメントで教えてピツ！',
      voiceText: '答えはコメントで教えてピツ',
      captionParts: ['答えはコメントで', '教えてピツ！'],
      sfx: 'level_up.mp3',
    },
  ],
};
