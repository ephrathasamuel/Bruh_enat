// The page look: light, dark, or one of two high contrast looks. A display choice only (like text size), the same
// kind as the theme exception in AGENTS.md rule 3. No choice saved: the phone's own light or dark setting decides.
// Shared by every page (her app and the staff pages), so one choice works everywhere on this phone.
const KEY = 'cal-theme';
export type Look = 'light' | 'dark' | 'contrast' | 'dark-contrast';
export const LOOKS: Look[] = ['light', 'dark', 'contrast', 'dark-contrast'];
const isLook = (v: unknown): v is Look => typeof v === 'string' && (LOOKS as string[]).includes(v);

/** The look in use now (saved choice, else the phone's setting). */
export function currentLook(): Look {
  const set = document.documentElement.dataset.theme;
  if (isLook(set)) return set;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applySavedTheme(): void {
  try { const v = localStorage.getItem(KEY); if (isLook(v)) document.documentElement.dataset.theme = v; } catch { /* private mode */ }
}

export function setLook(look: Look): void {
  document.documentElement.dataset.theme = look;
  try { localStorage.setItem(KEY, look); } catch { /* private mode */ }
}

/** On "delete everything": forget the choice too. */
export function forgetTheme(): void {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
  delete document.documentElement.dataset.theme;
}
