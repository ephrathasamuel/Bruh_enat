import { t } from '../i18n/t';
import type { PageToolsWords } from './PageTools';

/** Picker words for her app, from the shared language packs. */
export const toolWords = (): PageToolsWords => ({
  language: t('tools.language'), look: t('tools.look'),
  looks: { light: t('look.light'), dark: t('look.dark'), contrast: t('look.contrast'), 'dark-contrast': t('look.darkContrast') },
});
