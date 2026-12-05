import type { PageToolsWords } from './PageTools';

/** Picker words for staff pages, which have their own small word lists (English and Amharic). */
export const STAFF_TOOL_WORDS: Record<'en' | 'am' | 'om' | 'ti' | 'so', PageToolsWords> = {
  en: { language: 'Language', look: 'Page look', looks: { light: 'Light', dark: 'Dark', contrast: 'High contrast', 'dark-contrast': 'Dark high contrast' } },
  am: { language: 'ቋንቋ', look: 'የገጽ መልክ', looks: { light: 'ብሩህ', dark: 'ጨለማ', contrast: 'ከፍተኛ ንፅፅር', 'dark-contrast': 'ጨለማ ከፍተኛ ንፅፅር' } },
  om: { language: 'Afaan', look: 'Bifa fuulaa', looks: { light: 'Ifaa', dark: 'Dukkana', contrast: 'Garaagarummaa olaanaa', 'dark-contrast': 'Dukkana garaagarummaa olaanaa' } },
  ti: { language: 'ቋንቋ', look: 'መልክዕ ገጽ', looks: { light: 'ብሩህ', dark: 'ጸልማት', contrast: 'ልዑል ፍልልይ ሕብሪ', 'dark-contrast': 'ጸልማት ልዑል ፍልልይ ሕብሪ' } },
  so: { language: 'Luqadda', look: 'Muuqaalka bogga', looks: { light: 'Iftiin', dark: 'Mugdi', contrast: 'Kala duwanaansho sare', 'dark-contrast': 'Mugdi kala duwanaansho sare' } },
};
