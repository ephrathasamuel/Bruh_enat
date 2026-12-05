// Shell words in all 5 languages: am and en from shell-words.ts, om, ti, so from shell-words-i18n.ts (Codex draft 6 Dec).
import { SHELL_WORDS as BASE } from './shell-words';
import { SHELL_OM, SHELL_TI, SHELL_SO } from './shell-words-i18n';
export const SHELL_WORDS: Record<'am' | 'en' | 'om' | 'ti' | 'so', Record<string, string>> = { ...BASE, om: SHELL_OM, ti: SHELL_TI, so: SHELL_SO };
