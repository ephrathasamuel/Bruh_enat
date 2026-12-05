import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadAssist } from './shell/assist';
import './ui/app.css';

createRoot(document.getElementById('root')!).render(<StrictMode><main><App /></main></StrictMode>);
loadAssist();
