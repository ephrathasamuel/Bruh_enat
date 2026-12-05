import { createRoot } from 'react-dom/client';
import { HewApp } from './HewApp';
import './hew.css';
import '../ui/look.css';
import { applySavedTheme } from '../shell/theme';
applySavedTheme();

createRoot(document.getElementById('root')!).render(<HewApp />);
