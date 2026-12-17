import { tKeys, type TranslationKey } from '@/src/constants/translationKeys';

/** Whole seconds below an hour, whole minutes thereafter. */
export function formatPracticeTime(seconds: number, translate: (key: TranslationKey) => string) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const remainder = seconds % 60;
  const parts = [];
  if (hours) parts.push(`${hours} ${translate(tKeys.hr)}`);
  if (minutes) parts.push(`${minutes} ${translate(tKeys.min)}`);
  if (!hours && (remainder || !minutes)) parts.push(`${remainder} ${translate(tKeys.sec)}`);
  return parts.join(' ');
}
