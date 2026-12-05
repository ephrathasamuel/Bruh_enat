import { useEffect, useState } from 'react';
import { translateFooters } from './footer-i18n';
import { currentLook, LOOKS, setLook, type Look } from '../shell/theme';
import { Icon } from './Icon';

// Language and look pickers for the top of every page, side by side, never overlapping.
// Words come from the caller (each page has its own word list), so this works on her app and on staff pages.
export interface PageToolsWords { language: string; look: string; looks: Record<Look, string> }
interface Props<L extends string> {
  words: PageToolsWords;
  lang?: L; langs?: ReadonlyArray<readonly [L, string]>; onLang?(l: L): void;
}

const ICON: Record<Look, string> = { light: '☀', dark: '☾', contrast: '◐', 'dark-contrast': '◑' };

export function PageTools<L extends string>({ words, lang, langs, onLang }: Props<L>) {
  useEffect(() => translateFooters(lang ?? 'en'), [lang]); // demo login footer follows the page language
  const [look, setLookState] = useState<Look>(currentLook);
  return (
    <div className="page-tools">
      {onLang && langs && (
        <label className="tool">
          <span className="sr">{words.language}</span>
          <span className="tool-ic" aria-hidden="true"><Icon name="globe" size={18} /></span>
          <select value={lang} onChange={(e) => onLang(e.target.value as L)}>
            {langs.map(([v, n]) => <option key={v} value={v} lang={v}>{n}</option>)}
          </select>
        </label>
      )}
      <label className="tool">
        <span className="sr">{words.look}</span>
        <span className="tool-ic" aria-hidden="true">{ICON[look]}</span>
        <select value={look} onChange={(e) => { const v = e.target.value as Look; setLook(v); setLookState(v); }}>
          {LOOKS.map((v) => <option key={v} value={v}>{words.looks[v]}</option>)}
        </select>
      </label>
    </div>
  );
}
