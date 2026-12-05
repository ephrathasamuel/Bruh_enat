// Phase 0: blank page. Phase 2 mounts the calendar shell here.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadAssist } from './shell/assist';

createRoot(document.getElementById('root')!).render(<StrictMode><main /></StrictMode>);
loadAssist();
