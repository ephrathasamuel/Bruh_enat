import { createRoot } from 'react-dom/client';
import { PartnerApp } from './PartnerApp';
import './partner.css';
import '../ui/look.css';
import { applySavedTheme } from '../shell/theme';
applySavedTheme();
import { mountAbout } from '../ui/about';
mountAbout('partner');

createRoot(document.getElementById('root')!).render(<PartnerApp />);
