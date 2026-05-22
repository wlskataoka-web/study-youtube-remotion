export const buildCaptionParts = (text: string, captionParts?: string[]): string[] => {
  const sourceParts = captionParts ?? text.split(/\r?\n/);

  return sourceParts
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.split(/\r?\n/).slice(0, 2).join('\n'));
};

export const selectTimedCaption = (parts: string[], fallback: string, sceneFrame: number, audioDurationFrames: number): string => {
  if (parts.length <= 1) {
    return parts[0] ?? fallback;
  }

  const captionDuration = Math.max(1, audioDurationFrames);
  const partIndex = Math.min(parts.length - 1, Math.floor((sceneFrame / captionDuration) * parts.length));
  return parts[partIndex] ?? fallback;
};
