import { createRoot } from 'react-dom/client';
import { UssdDemo } from './UssdPhone';
import '../ui/look.css';
import { applySavedTheme } from '../shell/theme';
applySavedTheme();
import { mountAbout } from '../ui/about';
mountAbout('ussd');

createRoot(document.getElementById('root')!).render(<UssdDemo />);
import { loadAssist } from '../shell/assist';
loadAssist('en'); // accessibility bar on every page (owner 5 Dec)
