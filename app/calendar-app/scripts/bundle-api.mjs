// Builds each server route in server/ into one self contained file in api/, the folder Vercel serves as functions.
// Why: the routes use code from ../shared and ../content, outside the Vercel Root Directory. A single plain JS file per
// function needs no TypeScript step on Vercel, no files outside the root, and no project setting (owner 5 Dec).
// `npm run build` runs it; after changing server/ or ../shared, build and commit api/ as well.
import { readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'server');
const out = join(root, 'api');

// Every .ts file not starting with _ is one function (the same rule Vercel uses).
const entries = (dir) => readdirSync(dir).flatMap((name) => {
  const full = join(dir, name);
  if (statSync(full).isDirectory()) return name.startsWith('_') ? [] : entries(full);
  return name.endsWith('.ts') && !name.startsWith('_') && !name.endsWith('.test.ts') ? [full] : [];
});

// Remove old built files only (the folder itself may be held open by an editor on Windows).
const clear = (dir) => { try { for (const name of readdirSync(dir)) { const full = join(dir, name); statSync(full).isDirectory() ? clear(full) : name.endsWith('.js') && rmSync(full); } } catch { /* first run */ } };
clear(out);
for (const entry of entries(src)) {
  const rel = relative(src, entry).split(sep).join('/').replace(/\.ts$/, '');
  await build({
    configFile: false, logLevel: 'warn', root,
    ssr: { noExternal: true, target: 'node' },
    build: {
      ssr: entry, outDir: join(out, dirname(rel)), emptyOutDir: false, minify: false, target: 'node20', copyPublicDir: false,
      rollupOptions: { output: { format: 'es', entryFileNames: rel.split('/').pop() + '.js', codeSplitting: false } },
    },
  });
  console.log('api/' + rel + '.js');
}
