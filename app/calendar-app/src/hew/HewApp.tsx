import { setAboutLang } from '../ui/about';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { onAssistLang, savedAssistLang } from '../shell/assist';
import { careClock, HEW_NEEDS, type HewCase, type HewChoice } from '../../../shared/hew';
import { verifiedPhones, type ChatService } from '../../../shared/chat/retrieve';
import type { NeedArea } from '../../../shared/types';
import { HewRequestError, hewRequest } from './api';
import { PageTools } from '../ui/PageTools';
import { STAFF_TOOL_WORDS } from '../ui/staff-tool-words';
import { HEW_LANGS, t, type HewKey, type HewLang } from './strings';

interface Session { token: string; expiresAt: number }
const directory = import.meta.glob<{ default: ChatService[] }>('../../../content/services.json', { eager: true });
const listedNumbers = verifiedPhones(Object.values(directory)[0]?.default ?? []);
const privateField = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false };

function date(value: number, lang: HewLang): string {
  return new Intl.DateTimeFormat(`${lang}-ET`, {
    dateStyle: 'medium', timeZone: 'Africa/Addis_Ababa',
  }).format(value);
}

export function HewApp() {
  const [lang, setLang] = useState<HewLang>(() => savedAssistLang() ?? 'en');
  useEffect(() => onAssistLang((l) => setLang(l)), []); // follow the accessibility bar's language setting
  useEffect(() => setAboutLang(lang), [lang]);
  const [session, setSession] = useState<Session | null>(null);
  const [notice, setNotice] = useState<HewKey>();
  const active = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const signedIn = session !== null;
  useEffect(() => { heading.current?.focus(); }, [signedIn]);
  useEffect(() => {
    if (!session) return;
    const check = () => {
      if (Date.now() >= session.expiresAt) clear(session.token, 'expired');
    };
    const timer = window.setTimeout(check, Math.max(0, session.expiresAt - Date.now()));
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [session]);

  function clear(token: string, message?: HewKey) {
    if (active.current !== token) return false;
    active.current = null;
    setSession(null);
    setNotice(message);
    return true;
  }

  async function leave(token: string) {
    if (!clear(token)) return;
    try {
      await hewRequest('logout', { session: token });
    } catch {
      if (active.current === null) setNotice('exitUnknown');
    }
  }

  return <main className="hew-app" lang={lang}>
    <header className="hew-header">
      <h1 ref={heading} tabIndex={-1}>{t(lang, 'title')}</h1>
      {session && <button onClick={() => void leave(session.token)}>{t(lang, 'leave')}</button>}
    </header>
    <p className="hew-demo">{t(lang, 'demo')}</p>
    <div className="hew-actions">
      <PageTools words={STAFF_TOOL_WORDS[lang]} lang={lang} langs={HEW_LANGS} onLang={(l) => setLang(l)} />
    </div>
    {notice && <p role="status">{t(lang, notice)}</p>}
    {session ? <Workspace key={session.token} lang={lang} session={session} onExpire={() => clear(session.token, 'expired')} />
      : <SignIn lang={lang} onSignIn={(next) => {
        if (next.expiresAt <= Date.now()) { setNotice('expired'); return; }
        active.current = next.token;
        setNotice(undefined);
        setSession(next);
      }} />}
  </main>;
}

function SignIn({ lang, onSignIn }: { lang: HewLang; onSignIn: (session: Session) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError(false);
    try {
      const next = await hewRequest<Session>('login', { workerId: values.get('workerId'), pass: values.get('pass') });
      onSignIn(next);
    } catch {
      setError(true);
    } finally {
      form.reset();
      setBusy(false);
    }
  }

  return <form className="hew-card" onSubmit={(event) => void submit(event)}>
    <label htmlFor="hew-worker">{t(lang, 'worker')}</label>
    <input id="hew-worker" name="workerId" required maxLength={64} {...privateField} />
    <label htmlFor="hew-pass">{t(lang, 'pass')}</label>
    <input id="hew-pass" name="pass" type="password" required maxLength={256} {...privateField} />
    <button disabled={busy}>{t(lang, busy ? 'wait' : 'login')}</button>
    {error && <p role="status">{t(lang, 'loginError')}</p>}
  </form>;
}

function Workspace({ lang, session, onExpire }: { lang: HewLang; session: Session; onExpire: () => void }) {
  const [view, setView] = useState<'visit' | 'cases'>('visit');
  const [cases, setCases] = useState<HewCase[]>();
  const [listError, setListError] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => { heading.current?.focus(); }, [view]);

  async function list() {
    setView('cases');
    setBusy(true);
    setCases(undefined);
    setListError(false);
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    try {
      const next = await hewRequest<HewCase[]>('cases', { session: session.token }, controller.signal);
      if (!controller.signal.aborted) setCases(next);
    } catch (error) {
      if (error instanceof HewRequestError && error.status === 401) onExpire();
      else if (!controller.signal.aborted) setListError(true);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function newVisit() {
    pending.current?.abort();
    setBusy(false);
    setView('visit');
    setCases(undefined);
  }

  return <>
    <nav className="hew-actions" aria-label={t(lang, 'title')}>
      <button onClick={newVisit} aria-pressed={view === 'visit'}>{t(lang, 'visit')}</button>
      <button onClick={() => void list()} disabled={busy} aria-pressed={view === 'cases'}>{t(lang, 'cases')}</button>
    </nav>
    <h2 ref={heading} tabIndex={-1}>{t(lang, view)}</h2>
    {view === 'visit' ? <Visit lang={lang} token={session.token} onExpire={onExpire} /> :
      <FollowUps lang={lang} cases={cases} error={listError} />}
  </>;
}

function Visit({ lang, token, onExpire }: { lang: HewLang; token: string; onExpire: () => void }) {
  const [room, setRoom] = useState<boolean>();
  const [saved, setSaved] = useState<HewCase>();
  const [visit, setVisit] = useState(0);

  if (saved) return <>
    <section className="hew-card">
      <p>{t(lang, 'code')}: <strong>{saved.code}</strong></p>
      <p>{t(lang, 'date')}: {date(saved.followUpAt, lang)}</p>
      <p>{t(lang, saved.choice)}</p>
      <p>{t(lang, 'concept')}</p>
      <div className="hew-actions">
        <button onClick={() => window.print()}>{t(lang, 'print')}</button>
        <button onClick={() => { setSaved(undefined); setRoom(undefined); setVisit(visit + 1); }}>{t(lang, 'another')}</button>
      </div>
    </section>
    <div className="hew-print" aria-hidden="true">
      <p>{saved.code}</p>
      {listedNumbers.has('7711') && <p>7711</p>}
    </div>
  </>;

  return <section className="hew-card">
    <p>{t(lang, 'privateQuestion')}</p>
    <div className="hew-actions">
      <button aria-pressed={room === true} onClick={() => setRoom(true)}>{t(lang, 'yes')}</button>
      <button aria-pressed={room === false} onClick={() => setRoom(false)}>{t(lang, 'no')}</button>
    </div>
    {room === false && <p role="status">{t(lang, 'paused')}</p>}
    {room === true && <VisitForm key={visit} lang={lang} token={token} onSaved={setSaved} onExpire={onExpire} />}
  </section>;
}

function VisitForm({ lang, token, onSaved, onExpire }: {
  lang: HewLang; token: string; onSaved: (value: HewCase) => void; onExpire: () => void;
}) {
  const [needs, setNeeds] = useState<NeedArea[]>([]);
  const [hours, setHours] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [choice, setChoice] = useState<HewChoice>('keep-code');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy || !needs.length) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError(false);
    try {
      const result = await hewRequest<HewCase>('visit', { session: token, privateRoom: true, urgent, choice }, controller.signal);
      if (!controller.signal.aborted) onSaved(result);
    } catch (error) {
      if (error instanceof HewRequestError && error.status === 401) onExpire();
      else if (!controller.signal.aborted) setError(true);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return <form className="hew-form" onSubmit={(event) => void save(event)}>
    <fieldset>
      <legend>{t(lang, 'needs')}</legend>
      {HEW_NEEDS.map((need) => <label key={need}>
        <input type="checkbox" checked={needs.includes(need)} onChange={(event) =>
          setNeeds(event.target.checked ? [...needs, need] : needs.filter((item) => item !== need))} />{t(lang, need)}
      </label>)}
    </fieldset>
    {needs.includes('health') && <div className="hew-form">
      <label htmlFor="hew-hours">{t(lang, 'timing')}</label>
      <input id="hew-hours" type="number" min="0" max="8760" step="any" value={hours} {...privateField}
        onChange={(event) => setHours(event.target.value)} />
      <p role="status"><strong>{t(lang, 'review')}</strong> · {t(lang, careClock(hours === '' ? null : Number(hours)))}</p>
      <p>{t(lang, 'handoff')}</p>
    </div>}
    <label><input type="checkbox" checked={urgent} onChange={(event) => setUrgent(event.target.checked)} />{t(lang, 'urgent')}</label>
    <label htmlFor="hew-next">{t(lang, 'choice')}</label>
    <select id="hew-next" value={choice} onChange={(event) =>
      setChoice(event.target.value === 'conversation-concept' ? 'conversation-concept' : 'keep-code')}>
      <option value="keep-code">{t(lang, 'keep-code')}</option>
      <option value="conversation-concept">{t(lang, 'conversation-concept')}</option>
    </select>
    <p>{t(lang, 'concept')}</p>
    <button disabled={busy || !needs.length}>{t(lang, busy ? 'wait' : 'save')}</button>
    {error && <p role="status">{t(lang, 'saveError')}</p>}
  </form>;
}

function FollowUps({ lang, cases, error }: { lang: HewLang; cases: HewCase[] | undefined; error: boolean }) {
  if (error) return <p role="status">{t(lang, 'listError')}</p>;
  if (!cases) return <p role="status">{t(lang, 'wait')}</p>;
  if (cases.length === 0) return <p>{t(lang, 'empty')}</p>;
  return <ul className="hew-follow-ups">
    {cases.map((entry) => <li key={entry.code}>
      <strong>{entry.code}</strong> · {t(lang, 'date')}: {date(entry.followUpAt, lang)} · {t(lang, entry.choice)}
    </li>)}
  </ul>;
}
