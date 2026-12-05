import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LearnWidget, type Theme } from './LearnWidget';
import { isLang, type Lang } from './content';
import './widget.css';

// Query params: ?lang=en|am|om|ti|so  ?theme=light|dark|auto  ?embed=1 (set by learn-embed.js)
const params = new URLSearchParams(window.location.search);
const rawLang = params.get('lang');
const lang: Lang = isLang(rawLang) ? rawLang : 'en';
const rawTheme = params.get('theme');
const theme: Theme = rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : 'auto';
const embedded = params.get('embed') === '1' || window.parent !== window;

document.body.setAttribute('data-aw-theme', theme);

createRoot(document.getElementById('aw-learn-root')!).render(
  <StrictMode>
    <LearnWidget initialLang={lang} theme={theme} embedded={embedded} />
  </StrictMode>,
);
