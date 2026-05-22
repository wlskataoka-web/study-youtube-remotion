import readingRulesData from './reading-rules.json';

export type ReadingRule = readonly [from: string, to: string];

export const literalReadingRules = readingRulesData.literal as unknown as ReadingRule[];

const replaceAllLiteral = (text: string, from: string, to: string): string => text.split(from).join(to);

export const applyReadingRules = (text: string): string => {
  const withFractionReadings = text.replace(/(\d+)\s*\/\s*(\d+)/g, (_match, numerator, denominator) => {
    return `${denominator}ぶんの${numerator}`;
  });

  return literalReadingRules.reduce((current, [from, to]) => replaceAllLiteral(current, from, to), withFractionReadings);
};
