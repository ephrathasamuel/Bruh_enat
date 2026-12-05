import { createRoot } from 'react-dom/client';
import { HewApp } from './HewApp';
import './hew.css';
import '../ui/look.css';
import { applySavedTheme } from '../shell/theme';
applySavedTheme();
import { mountAbout } from '../ui/about';
mountAbout('hew');

createRoot(document.getElementById('root')!).render(<HewApp />);
import { loadAssist, savedAssistLang } from '../shell/assist';
loadAssist(savedAssistLang() === 'am' ? 'am' : 'en'); // accessibility bar on every page (owner 5 Dec)
