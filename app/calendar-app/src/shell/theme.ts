// Light or dark look. A display choice only (like text size), same kind as the theme exception in AGENTS.md rule 3.
// No choice saved: the phone's own setting decides.
const KEY = 'cal-theme';
export type Theme = 'light' | 'dark';

export function currentTheme(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applySavedTheme(): void {
  try { const v = localStorage.getItem(KEY); if (v === 'light' || v === 'dark') document.documentElement.dataset.theme = v; } catch { /* private mode */ }
}

export function toggleTheme(): Theme {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
  return next;
}

/** On "delete everything": forget the choice too. */
export function forgetTheme(): void {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
  delete document.documentElement.dataset.theme;
}
