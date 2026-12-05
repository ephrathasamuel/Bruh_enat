import type { PageToolsWords } from './PageTools';

/** Picker words for staff pages, which have their own small word lists (English and Amharic). */
export const STAFF_TOOL_WORDS: Record<'en' | 'am', PageToolsWords> = {
  en: { language: 'Language', look: 'Page look', looks: { light: 'Light', dark: 'Dark', contrast: 'High contrast', 'dark-contrast': 'Dark high contrast' } },
  am: { language: 'ቋንቋ', look: 'የገጽ መልክ', looks: { light: 'ብሩህ', dark: 'ጨለማ', contrast: 'ከፍተኛ ንፅፅር', 'dark-contrast': 'ጨለማ ከፍተኛ ንፅፅር' } },
};
