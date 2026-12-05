import { createRoot } from 'react-dom/client';
import { UssdDemo } from './UssdPhone';
import '../ui/look.css';
import { applySavedTheme } from '../shell/theme';
applySavedTheme();

createRoot(document.getElementById('root')!).render(<UssdDemo />);
