import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RegisterApp } from './RegisterApp';
import '../ui/app.css';
import { applySavedTheme } from '../shell/theme';
applySavedTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RegisterApp />
  </StrictMode>,
);
