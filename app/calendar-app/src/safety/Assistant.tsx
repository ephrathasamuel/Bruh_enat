// Phase 8: "Where do you want to go?" Offline keyword helper (lane C matchViews). Only opens screens; no answers,
// no network. Phase 8c: optional "Ask the AI helper" (agent-board/KIT/CHAT.md): consent first, answers only from
// our cards, urgent words show 991 and 7711 first, nothing kept on the phone or the server.
import { useState } from 'react';
import type { Lang } from '../../../shared/types';
import { matchViews, type ViewId, type Words } from '../../../shared/intent';
import wordsJson from '../../../content/assistant-words.json';
import { getLang, t } from '../i18n/t';

const WORDS = wordsJson as Words;
export type Target = 'home' | 'guide' | 'services' | 'near' | 'online' | 'money' | 'evidence' | 'voice' | 'report' | 'mine' | 'log' | 'learn' | 'plan' | 'wipe';
const MAP: Record<ViewId, Target> = {
  home: 'home', breathe: 'learn', help: 'services', until: 'guide', near: 'near', guide: 'guide', services: 'services',
  reporting: 'report', learn: 'learn', plan: 'plan', log: 'log', report: 'report', mine: 'mine', emergency: 'wipe',
  sms: 'plan', alarm: 'plan', online: 'online',
};
const FALLBACK: Target[] = ['guide', 'services', 'plan'];
const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

export function Assistant({ go, label }: { go(t: Target): void; label(t: Target): string }) {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Target[] | null>(null);
  const find = () => {
    const ids = matchViews(q, getLang() as Lang, WORDS).map((v) => MAP[v]);
    setHits([...new Set(ids)].filter((x) => x !== 'home').slice(0, 3));
  };
  return (
    <section aria-labelledby="ask-h" className="ask">
      <h2 id="ask-h">{t('ask.title')}</h2>
      <p className="what">{t('ask.ai')}</p>
      <form className="row" onSubmit={(e) => { e.preventDefault(); find(); }}>
        <label htmlFor="ask-in" className="sr">{t('ask.title')}</label>
        <input id="ask-in" {...FIELD} value={q} onChange={(e) => { setQ(e.target.value); setHits(null); }} />
        <button type="submit">{t('ask.go')}</button>
      </form>
      {hits && (
        <div role="status">
          <p>{hits.length ? t('ask.results') : t('ask.none')}</p>
          {(hits.length ? hits : FALLBACK).map((h) => <button key={h} type="button" className="choice" onClick={() => go(h)}>{label(h)}</button>)}
        </div>
      )}
    </section>
  );
}

type Turn = { q: string; answer?: string; urgent?: boolean; error?: boolean };

/** Ask mode: consent screen, then one question at a time to /api/chat. Turns live in memory only. */
export function AskAi({ Card, expectLeave }: { Card(p: { id: string }): React.ReactElement; expectLeave(): void }) {
  void expectLeave;
  const [agreed, setAgreed] = useState(false);
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  if (!agreed) {
    return (
      <>
        <p>{t('chat.consent1')}</p>
        <p>{t('chat.consent2')}</p>
        <p><strong>{t('chat.consent3')}</strong></p>
        <button type="button" className="primary" onClick={() => setAgreed(true)}>{t('chat.agree')}</button>
      </>
    );
  }
  const send = async () => {
    const text = q.trim();
    if (!text || busy || turns.length >= 30) return;
    setBusy(true); setQ('');
    let turn: Turn = { q: text, error: true };
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ q: text.slice(0, 500), lang: getLang() }) });
      const body = (await r.json()) as { ok: boolean; answer?: string; urgent?: boolean };
      if (body.ok && body.answer) turn = { q: text, answer: body.answer, urgent: body.urgent };
    } catch { /* shown as unavailable below */ }
    setTurns((xs) => [...xs, turn]);
    setBusy(false);
  };
  return (
    <>
      <p className="what">{t('chat.limits')}</p>
      <ol className="chat">
        {turns.map((x, i) => (
          <li key={i}>
            <p className="me">{x.q}</p>
            {x.urgent && <><Card id="svc.991" /><Card id="svc.907" /><Card id="svc.7711" /></>}
            <p>{x.error ? t('chat.unavailable') : x.answer}</p>
          </li>
        ))}
      </ol>
      <form className="row" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <label htmlFor="chat-in" className="sr">{t('chat.label')}</label>
        <input id="chat-in" {...FIELD} maxLength={500} value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit" disabled={busy}>{busy ? t('pin.wait') : t('chat.send')}</button>
      </form>
      <p role="status">{busy ? t('pin.wait') : ''}</p>
    </>
  );
}
