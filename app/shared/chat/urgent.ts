import type { Lang } from '../types.js';

// Seed phrases are provisional. Lane C reviews all five languages before enabling the live flow.
const phrases: Record<Lang, string[]> = {
  en: ['immediate danger', 'in danger', 'not safe', 'help now', 'emergency', 'cannot breathe', 'can t breathe', 'going to hurt me'],
  am: ['አደጋ ላይ', 'ደህና አይደለሁም', 'አስቸኳይ'],
  om: ['balaa keessa', 'balaa', 'hatattamaan'],
  ti: ['ኣብ ሓደጋ', 'ሓደጋ', 'ህጹጽ'],
  so: ['khatar ayaan ku jiraa', 'khatar', 'degdeg'],
};

function normalized(value: string): string {
  return ' ' + value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, ' ').trim() + ' ';
}

export function isUrgent(question: string, lang: Lang): boolean {
  const text = normalized(question);
  return [...phrases[lang], ...phrases.en].some((phrase) => text.includes(normalized(phrase)));
}
