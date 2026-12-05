// Shell words in all 5 languages: am and en from shell-words.ts, om, ti, so from shell-words-i18n.ts (Codex draft 6 Dec)
// plus shell-words-i18n-2.ts (school, care team, business and course words, Claude draft 6 Dec).
import { SHELL_WORDS as BASE } from './shell-words';
import { SHELL_OM, SHELL_TI, SHELL_SO } from './shell-words-i18n';
import { SHELL_OM_2, SHELL_TI_2, SHELL_SO_2 } from './shell-words-i18n-2';
export const SHELL_WORDS: Record<'am' | 'en' | 'om' | 'ti' | 'so', Record<string, string>> = {
  ...BASE, om: { ...SHELL_OM, ...SHELL_OM_2 }, ti: { ...SHELL_TI, ...SHELL_TI_2 }, so: { ...SHELL_SO, ...SHELL_SO_2 },
};
