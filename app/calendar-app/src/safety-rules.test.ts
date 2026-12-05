import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const app = fileURLToPath(new URL('../../', import.meta.url));
type Source = { path: string; text: string };

function scan(directory: string): Source[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return scan(path);
    if (!/\.(ts|tsx|js|jsx)$/.test(entry.name) || /\.(test|spec|d)\.tsx?$/.test(entry.name)) return [];
    return [{
      path: relative(app, path).replace(/\\/g, '/'),
      text: readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s+\/\/[^\n]*/g, ''),
    }];
  });
}

const browser = scan(join(app, 'calendar-app', 'src'));
const sources = [...browser, ...['shared', 'calendar-app/server', 'calendar-app/api-dev', 'calendar-app/public'].flatMap((path) => scan(join(app, path)))];
const harsh = /\b(?:violence|abuse|victim|sexual|rape|attack|danger|gbv|traffick)\w*\b/i;
const englishPath = join(app, 'content', 'en.json');
const menuPath = join(app, 'shared', 'ussd-menu.ts');

function storageUnderReview({ path, text }: Source): string {
  if (path === 'calendar-app/src/shell/theme.ts') return text.replace(/\blocalStorage\b/g, '');
  // assist.ts: forget the bar's display settings, and read its saved language so staff pages follow it (read only).
  if (path === 'calendar-app/src/shell/assist.ts') return text.replace('localStorage.removeItem(SETTINGS_KEY)', '').replace('localStorage.getItem(SETTINGS_KEY)', '');
  if (path !== 'calendar-app/public/db-assist.js') return text;
  // Pinned vendor calls tracked separately in the Task 6 review. Each entry removes only one known occurrence.
  const knownCalls = [
    'sessionStorage.getItem(`db-pack-${e}`)',
    'sessionStorage.setItem(`db-pack-${e.lang}`,JSON.stringify(e))',
    'localStorage.getItem(ze+e)',
    'localStorage.setItem(ze+e,',
    'localStorage.getItem(fn)',
    'localStorage.getItem(Ze)',
    'localStorage.setItem(Ze,',
  ];
  return knownCalls.reduce((remaining, call) => remaining.replace(call, ''), text);
}

function wording(value: unknown, path = ''): string[] {
  if (typeof value === 'string') return !/^(report\.harmPlain|partner\.)/.test(path) && harsh.test(value) ? [path] : [];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) => wording(child, path ? path + '.' + key : key));
}

function protectedInput(tag: string, content: string) {
  const expanded = tag.replace(/\{\s*\.\.\.([A-Za-z_$][\w$]*)\s*\}/g, (_, name: string) =>
    content.match(new RegExp('\\bconst\\s+' + name + '\\s*=\\s*\\{([^{}]*)\\}'))?.[1] ?? ' UNKNOWN_SPREAD ');
  if (expanded.includes('UNKNOWN_SPREAD')) return false;
  return [...expanded.matchAll(/\bautoComplete\s*[=:]\s*['"]([^'"]+)['"]/g)].pop()?.[1] === 'off' &&
    [...expanded.matchAll(/\bautoCorrect\s*[=:]\s*['"]([^'"]+)['"]/g)].pop()?.[1] === 'off' &&
    [...expanded.matchAll(/\bspellCheck\s*[=:]\s*(?:\{\s*)?(true|false)\b/g)].pop()?.[1] === 'false';
}

describe('safety rules', () => {
  it('uses no randomUUID in app code', () => {
    expect(sources.filter(({ text }) => /\brandomUUID\b/.test(text)).map(({ path }) => path)).toEqual([]);
  });

  it('rejects new browser storage uses beyond theme and tracked accessibility calls', () => {
    expect(sources.filter((source) =>
      /\b(?:sessionStorage|localStorage)\b/.test(storageUnderReview(source)),
    ).map(({ path }) => path)).toEqual([]);
  });

  it.todo('resolves the pinned accessibility bar storage against the app policy before the live gate');

  it('disables autocomplete, autocorrect, and spellcheck on text controls', () => {
    const findings = browser.flatMap(({ path, text }) =>
      [...text.matchAll(/<(input|textarea)\b(?:=>|[^>])*>/gs)].flatMap(([tag, kind], index) => {
        if (kind === 'input' && /\btype\s*=\s*['"](?:checkbox|radio|hidden|button|submit|reset|file|color|range|image)['"]/.test(tag)) return [];
        return protectedInput(tag, text) ? [] : [path + ' control ' + (index + 1)];
      }));
    expect(findings).toEqual([]);
  });

  it('does not use console logging in app code', () => {
    expect(sources.filter(({ text }) => /\bconsole\s*(?:\?\.|\.\s*|\[\s*['"])[\w$]+/.test(text)).map(({ path }) => path)).toEqual([]);
  });

  it('loads survivor-facing service options only after a tap and gates under-18 submissions', () => {
    const report = browser.find(({ path }) => path === 'calendar-app/src/report/ReportScreen.tsx');
    expect(report).toBeDefined();
    const text = report!.text;
    expect(text.match(/\/api\/partner\/list/g)).toHaveLength(1);
    expect(text).toMatch(/async function loadPartners\(\)\s*\{[\s\S]{0,240}fetch\(['"]\/api\/partner\/list['"]/);
    expect(text.match(/\bloadPartners\b/g)).toHaveLength(2);
    expect(text).toMatch(/onClick=\{\(\) => void loadPartners\(\)\}/);
    expect(text).toMatch(/age !== 'u18' \|\| adult/);
    expect(text).toMatch(/disabled=\{!ready \|\| busy\}/);
    expect(text).toMatch(/if \(!ready \|\|/);
    expect(text).toMatch(/setAge\([^;]+;\s*setAdult\(false\)/);
  });

  it('uses gentle English on lane B survivor screens', () => {
    const files = browser.filter(({ path }) => /(?:report\/strings\.ts|ussd\/UssdPhone\.tsx)$/.test(path));
    expect(files).toHaveLength(2);
    for (const { path, text } of files) {
      const strings = text.match(/\bconst strings\s*=\s*\{([\s\S]*?)^\};/m);
      expect(strings, path).toBeTruthy();
      const values = [...strings![1].matchAll(/:\s*(['"])((?:\\.|(?!\1)[^\r\n])*)\1/g)].map(([, , value]) => value);
      expect(values.length).toBeGreaterThan(0);
      expect(values.filter((value) => harsh.test(value)), path).toEqual([]);
    }
  });

  it.skipIf(!existsSync(englishPath))('checks the shared English pack wording', () => {
    expect(wording(JSON.parse(readFileSync(englishPath, 'utf8')))).toEqual([]);
  });

  it.skipIf(!existsSync(menuPath))('checks the shared English USSD menu wording', async () => {
    const modules = import.meta.glob<{ USSD: { en: unknown } }>('../../shared/ussd-menu.ts');
    const load = Object.values(modules)[0];
    expect(load).toBeDefined();
    const { USSD } = await load();
    expect(USSD.en).toBeDefined();
    expect(wording(USSD.en)).toEqual([]);
  });
});
