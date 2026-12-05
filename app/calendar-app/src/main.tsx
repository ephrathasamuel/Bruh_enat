import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadAssist } from './shell/assist';
import { applySavedTheme } from './shell/theme';
applySavedTheme();
import './ui/app.css';

createRoot(document.getElementById('root')!).render(<StrictMode><main><App /></main></StrictMode>);
loadAssist();
// Offline (Phase 10): only in the built app, never during development.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { void navigator.serviceWorker.register('/sw.js').catch(() => undefined); });
}
