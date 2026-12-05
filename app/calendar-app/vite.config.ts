/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { registerApi } from './api-dev/register-api';

// Phase 0 scaffold. API plugins (report, partner, hew, register) are added by their phases;
// the live site runs the same handlers as Vercel functions (Phase D).
export default defineConfig({
  plugins: [react(), registerApi()],
  build: {
    target: 'es2020',
    rollupOptions: {
      input: { main: 'index.html', partner: 'partner.html', ussd: 'ussd.html', learn: 'learn-widget.html', hew: 'hew.html', register: 'register.html' },
    },
  },
  server: { fs: { allow: ['..'] } }, // the app reads ../shared and ../content
  test: {
    environment: 'node',
    dir: '..', // tests in calendar-app and in shared/
    include: ['calendar-app/src/**/*.test.ts', 'calendar-app/src/**/*.test.tsx', 'calendar-app/api/**/*.test.ts', 'shared/**/*.test.ts'],
    exclude: ['**/node_modules/**'],
    passWithNoTests: true,
  },
});
