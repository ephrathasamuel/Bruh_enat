import { setAboutLang } from '../ui/about';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { decryptReport, encryptReport, unwrapPrivateKey, type CaseState, type DeclineReason, type Envelope, type ReportPayload, type WrappedKey } from '../../../shared/report';
import { referralServices, referralSummary, referralTargets } from '../../../shared/partner-workflow';
import type { AccessEntry } from '../../../shared/report-store';
import { setPartnerLang, t, type PartnerLang } from './strings';
import { onAssistLang, savedAssistLang } from '../shell/assist';
import { OscBoard } from './OscBoard';
import { PageTools } from '../ui/PageTools';
import { STAFF_TOOL_WORDS } from '../ui/staff-tool-words';

type Service = { id: string; name: string; publicJwk: JsonWebKey };
type Login = { token: string; wrapped: WrappedKey; name: string; expiresAt: number };
type Session = { token: string; key: JsonWebKey; name: string; expiresAt: number; partnerId: string };
type Item = { id: string; state: CaseState; sentAt: number; envelope: Envelope | null; reason?: DeclineReason; allowForwarding: boolean };
type Action = AccessEntry['action'];

const stateLabel = {
  sent: 'sent', seen: 'seen', accepted: 'acceptedState', declined: 'declinedState',
  done: 'doneState', withdrawn: 'withdrawn', expired: 'expiredReport',
  'in-progress': 'workingState', referred: 'referredState',
} as const;
const reasons: DeclineReason[] = ['full', 'not-right', 'outside-area'];
const formatTime = (time: number) => new Date(time).toLocaleString();

class RequestError extends Error {
  constructor(readonly status: number) { super('Partner request failed'); }
}

async function request<T>(route: string, body?: Record<string, unknown>): Promise<T> {
  const response = await fetch('/api/partner/' + route, {
    cache: 'no-store',
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new RequestError(response.status);
  return await response.json() as T;
}

const PARTNER_LANGS: ReadonlyArray<readonly [PartnerLang, string]> = [['am', 'አማርኛ'], ['om', 'Afaan Oromoo'], ['ti', 'ትግርኛ'], ['so', 'Af Soomaali'], ['en', 'English']];

export function PartnerApp() {
  const [lang, setLang] = useState<PartnerLang>(() => savedAssistLang() ?? 'en');
  useEffect(() => onAssistLang((l) => setLang(l)), []); // follow the accessibility bar's language setting
  setPartnerLang(lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => setAboutLang(lang), [lang]);
  const [session, setSession] = useState<Session | null>(null);
  const [notice, setNotice] = useState('');
  const generation = useRef(0);
  const activeToken = useRef<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const signedIn = session !== null;

  useEffect(() => { title.current?.focus(); }, [signedIn]);

  function clearSession(token: string, message: string) {
    if (activeToken.current !== token) return false;
    activeToken.current = null;
    generation.current++;
    setSession(null);
    setNotice(message);
    return true;
  }

  async function signOut(active: Session) {
    if (!clearSession(active.token, t('localSignOut'))) return;
    const attempt = generation.current;
    try {
      await request('logout', { session: active.token });
      if (generation.current === attempt) setNotice(t('signedOut'));
    } catch {
      // The local view is already cleared.
    }
  }

  useEffect(() => {
    if (!session) return;
    const expireIfDue = () => {
      if (Date.now() >= session.expiresAt) clearSession(session.token, t('expired'));
    };
    const timeout = window.setTimeout(expireIfDue, Math.max(0, session.expiresAt - Date.now()));
    document.addEventListener('visibilitychange', expireIfDue);
    window.addEventListener('pageshow', expireIfDue);
    window.addEventListener('focus', expireIfDue);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', expireIfDue);
      window.removeEventListener('pageshow', expireIfDue);
      window.removeEventListener('focus', expireIfDue);
    };
  }, [session]);

  return (
    <main className="partner-shell">
      <div className="staff-top"><h1 tabIndex={-1} ref={title}>{t('title')}</h1><PageTools words={STAFF_TOOL_WORDS[lang]} lang={lang} langs={PARTNER_LANGS} onLang={(l: PartnerLang) => setLang(l)} /></div>
      <p>{t('demo')}</p>
      {notice && <p role="status">{notice}</p>}
      {session ? <Inbox key={session.token} session={session} onExpire={() => clearSession(session.token, t('expired'))} onSignOut={() => void signOut(session)} />
        : <SignIn onSignIn={(next) => {
          generation.current++;
          activeToken.current = next.token;
          setNotice('');
          setSession(next);
        }} />}
    </main>
  );
}

// The demo services are built in, so the sign in form shows even before (or without) the server list.
const DEMO_SERVICES: Array<Pick<Service, 'id' | 'name'>> = [
  { id: 'svc.ewla', name: 'Sample legal aid service (DEMO, not a real service)' },
  { id: 'demo.osc', name: 'Sample Zone One Stop Centre (SYNTHETIC)' },
  { id: 'org.school', name: 'Sample college gender office (SYNTHETIC, school reports)' },
  { id: 'org.work', name: 'Sample factory safe desk (SYNTHETIC, workplace reports)' },
];

function SignIn({ onSignIn }: { onSignIn: (session: Session) => void }) {
  const [services, setServices] = useState<Array<Pick<Service, 'id' | 'name'>>>(DEMO_SERVICES);
  const [service, setService] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = event.currentTarget;
    const fields = new FormData(form);
    const pass = String(fields.get('pass') ?? '');
    try {
      const login = await request<Login>('login', { partnerId: service, staffId: fields.get('staff'), pass });
      try {
        const key = await unwrapPrivateKey(login.wrapped, pass);
        if (!Number.isFinite(login.expiresAt) || login.expiresAt <= Date.now()) throw new Error('Session expired');
        onSignIn({ token: login.token, name: login.name, key, expiresAt: login.expiresAt, partnerId: service });
      } catch (error) {
        await request('logout', { session: login.token }).catch(() => undefined);
        throw error;
      }
    } catch {
      setError(t('loginError'));
    } finally {
      const password = form.elements.namedItem('pass');
      if (password instanceof HTMLInputElement) password.value = '';
      setBusy(false);
    }
  }

  useEffect(() => {
    request<Service[]>('list').then((list) => { if (list.length) setServices(list); }).catch(() => undefined);
  }, []);

  return (
    <section className="partner-card">
      <p>{t('intro')}</p>
      {<form className="partner-form" onSubmit={(event) => void signIn(event)}>
        <label htmlFor="partner-service">{t('service')}</label>
        <select id="partner-service" required value={service} onChange={(event) => setService(event.target.value)}>
          <option value="">{t('choose')}</option>
          {services.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
        </select>
        <label htmlFor="partner-staff">{t('staff')}</label>
        <input id="partner-staff" name="staff" required autoComplete="off" autoCorrect="off" spellCheck={false} />
        <label htmlFor="partner-pass">{t('pass')}</label>
        <input id="partner-pass" name="pass" required type="password" autoComplete="off" autoCorrect="off" spellCheck={false} />
        <button disabled={busy}>{t(busy ? 'signingIn' : 'signIn')}</button>
      </form>}
      {error && <p role="status">{error}</p>}
    </section>
  );
}

function Inbox({ session, onExpire, onSignOut }: { session: Session; onExpire: () => void; onSignOut: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [access, setAccess] = useState<AccessEntry[] | null>(null);
  const [opened, setOpened] = useState<{ id: string; report: ReportPayload } | null>(null);
  const [reason, setReason] = useState<DeclineReason | ''>('');
  const [destinations, setDestinations] = useState<Service[] | null>(null);
  const [destinationId, setDestinationId] = useState('');
  const [confirmForward, setConfirmForward] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const reportTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (opened) reportTitle.current?.focus(); }, [opened]);

  async function run(work: () => Promise<void>, failure: string) {
    setBusy(true);
    setNotice('');
    try {
      await work();
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) onExpire();
      else setNotice(failure);
    } finally {
      setBusy(false);
    }
  }

  async function refresh() {
    setOpened(null);
    setAccess(null);
    clearForwarding();
    await run(async () => {
      const next = await request<Item[]>('inbox', { session: session.token });
      setItems(next.sort((a, b) => b.sentAt - a.sentAt));
      if (next.length === 0) setNotice(t('empty'));
    }, t('inboxError'));
  }

  function clearForwarding() {
    setDestinations(null);
    setDestinationId('');
    setConfirmForward(false);
  }

  async function act(item: Item, action: Action) {
    await run(async () => {
      if (action === 'open') {
        setOpened(null);
        setReason('');
        clearForwarding();
      }
      const state = await request<Pick<Item, 'state' | 'reason'>>('action', {
        session: session.token, id: item.id, action,
        ...(action === 'declined' && { reason }),
      });
      const terminal = action === 'done' || action === 'declined';
      setItems((current) => current.map((entry) => entry.id === item.id
        ? { ...entry, ...state, envelope: terminal ? null : entry.envelope } : entry));
      setAccess(null);
      if (terminal) setOpened(null);
      if (action === 'open' && item.envelope) {
        try {
          const report = await decryptReport(item.envelope, session.key);
          if (report.synthetic !== true) throw new Error('Expected fictional report');
          setOpened({ id: item.id, report });
        } catch {
          setNotice(t('decryptError'));
        }
      }
    }, t('actionError'));
  }

  const selected = items.find((item) => item.id === opened?.id);
  const targetIds = opened && selected?.allowForwarding && selected.state === 'in-progress'
    ? referralTargets(opened.report.needs, session.partnerId) : [];
  const destination = destinations?.find((company) => company.id === destinationId && targetIds.includes(company.id));

  async function forwardReport() {
    if (!opened || !selected || !destination || !confirmForward || busy) return;
    await run(async () => {
      const envelope = await encryptReport(referralSummary(opened.report), destination.publicJwk);
      const result = await request<Pick<Item, 'state'>>('action', {
        session: session.token, id: selected.id, action: 'referred', to: destination.id, envelope,
      });
      setItems((current) => current.map((item) => item.id === selected.id ? { ...item, ...result, envelope: null } : item));
      setOpened(null);
      setAccess(null);
      clearForwarding();
      setNotice(t('referredState'));
    }, t('actionError'));
  }

  return (
    <section className="partner-card">
      <h2>{session.name}</h2>
      <div className="partner-actions">
        <button onClick={onSignOut}>{t('signOut')}</button>
        <button disabled={busy} onClick={() => void refresh()}>{t('refresh')}</button>
        <button disabled={busy} onClick={() => void run(async () => {
          setAccess(await request<AccessEntry[]>('access', { session: session.token }));
        }, t('accessError'))}>{t('access')}</button>
      </div>
      {busy && <p role="status">{t('loading')}</p>}
      {notice && <p role="status">{notice}</p>}
      <h3>{t('inbox')}</h3>
      <ul className="partner-list">
        {items.map((item) => <li key={item.id}>
          <span>{formatTime(item.sentAt)} · {t(stateLabel[item.state])}{item.reason && ' · ' + t(item.reason)}</span>
          {item.envelope && <div className="partner-actions">
            <button disabled={busy} onClick={() => void act(item, 'open')}>{t('open')} · {item.id.slice(0, 8)}</button>
          </div>}
        </li>)}
      </ul>
      {opened && selected && <section className="partner-card">
        <h3 tabIndex={-1} ref={reportTitle}>{t('report')} · {opened.report.code}</h3>
        <dl>
          <dt>{t('needs')}</dt><dd>{opened.report.needs.map(t).join(', ')}</dd>
          <dt>{t('urgency')}</dt><dd>{t(opened.report.urgency)}</dd>
          <dt>{t('language')}</dt><dd>{opened.report.lang}</dd>
          <dt>{t('contact')}</dt><dd>{t(opened.report.contact)}</dd>
          {opened.report.safeNumber && <><dt>{t('number')}</dt><dd>{opened.report.safeNumber}</dd></>}
          {opened.report.safeTime && <><dt>{t('safeTime')}</dt><dd>{opened.report.safeTime}</dd></>}
          {opened.report.note && <><dt>{t('note')}</dt><dd>{opened.report.note}</dd></>}
          {!!opened.report.log?.length && <><dt>{t('attachments')}</dt><dd><ul>
            {opened.report.log.map((entry, index) => <li key={index}>{formatTime(entry.at)} {entry.text}</li>)}
          </ul></dd></>}
        </dl>
        {session.partnerId === referralServices.health && <OscBoard key={opened.id} report={opened.report} />}
        <div className="partner-actions">
          <button disabled={busy} onClick={() => { setOpened(null); clearForwarding(); }}>{t('close')}</button>
          {selected.state === 'seen' && <button disabled={busy} onClick={() => void act(selected, 'accepted')}>{t('accepted')}</button>}
          {selected.state === 'accepted' && <button disabled={busy} onClick={() => void act(selected, 'in-progress')}>{t('in-progress')}</button>}
          {selected.state === 'in-progress' && <button disabled={busy} onClick={() => void act(selected, 'done')}>{t('done')}</button>}
        </div>
        {!!targetIds.length && <div className="partner-form">
          {destinations === null ? <button disabled={busy} onClick={() => void run(async () => {
            const services = await request<Service[]>('list');
            setDestinations(services.filter(({ id }) => targetIds.includes(id)));
          }, t('listError'))}>{t('chooseForward')}</button> : destinations.length === 0 ? <p role="status">{t('noForwardTargets')}</p> : <>
            <p>{t('forwardSummary')}</p>
            <label htmlFor="partner-destination">{t('destination')}</label>
            <select id="partner-destination" value={destinationId} disabled={busy} onChange={(event) => {
              setDestinationId(event.target.value);
              setConfirmForward(false);
            }}>
              <option value="">{t('choose')}</option>
              {destinations.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
            </select>
            {destination && <label>
              <input type="checkbox" checked={confirmForward} disabled={busy} onChange={(event) => setConfirmForward(event.target.checked)} />
              {t('confirmForward')}
            </label>}
            <button disabled={busy || !destination || !confirmForward} onClick={() => void forwardReport()}>{t('referred')}</button>
          </>}
        </div>}
        {selected.state === 'seen' && <div className="partner-form">
          <label htmlFor="partner-reason">{t('reason')}</label>
          <select id="partner-reason" value={reason} onChange={(event) => setReason(event.target.value as DeclineReason | '')}>
            <option value="">{t('pickReason')}</option>
            {reasons.map((option) => <option value={option} key={option}>{t(option)}</option>)}
          </select>
          <button disabled={busy || reason === ''} onClick={() => void act(selected, 'declined')}>{t('declined')}</button>
        </div>}
      </section>}
      {access && <section className="partner-card">
        <h3>{t('access')}</h3>
        {access.length === 0 ? <p>{t('noAccess')}</p> : <ul>
          {access.map((entry, index) => <li key={index}>
            {t('staffColumn')}: {entry.staffId} · {t('reference')}: {entry.ref} · {t('action')}: {t(entry.action)} · {t('time')}: {formatTime(entry.at)}
          </li>)}
        </ul>}
      </section>}
    </section>
  );
}
