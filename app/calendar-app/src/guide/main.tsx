import { createRoot } from 'react-dom/client';
import { GuidePage } from './GuidePage';
import './guide.css';
import '../ui/look.css';
import { applySavedTheme } from '../shell/theme';
import { loadAssist } from '../shell/assist';
applySavedTheme();

createRoot(document.getElementById('root')!).render(<GuidePage />);
loadAssist('en'); // accessibility bar on every page
