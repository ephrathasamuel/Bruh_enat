import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { IncidentLog, Lang, NeedArea, SafetySession, SentReport } from '../../../shared/types';
import { prune } from '../../../shared/incident-log';
import { sha256, type AgeRange, type ContactRule, type HarmType, type StatusAnswer, type Urgency } from '../../../shared/report';
import { deliverReceipt, finishReceipt, isPending, removeAttached, reportRequest, ReportTooLarge, submitReport, type PendingReceipt, type Recipient } from './receipt';
import { t } from './strings';
import './report.css';

const needsList: NeedArea[] = ['health', 'psychosocial', 'legal', 'safety'];
const experiences: HarmType[] = ['physical', 'sexual', 'emotional', 'economic', 'online', 'practice', 'other', 'unsaid'];
const ages: AgeRange[] = ['u18', '18-29', '30-44', '45+'];
const times: Urgency[] = ['now', 'days', 'later'];
const contacts: ContactRule[] = ['i-call', 'safe-number', 'in-person'];
const statusLabels = { sent: 'sent', seen: 'seen', accepted: 'acceptedState', 'in-progress': 'working', referred: 'referred', declined: 'declined', done: 'done', withdrawn: 'withdrawn', expired: 'expired' } as const;
const deliveryLabels = { unconfirmed: 'unconfirmed', 'receipt-failed': 'receiptFailed', rejected: 'rejected' } as const;
const privateInput = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false };

export function SyntheticBanner() {
  return <p>{t('demo')}</p>;
}

/** School or workplace mode (owner 6 Dec): the report goes only to the organisation whose code she typed. */
export interface OrgTarget { partnerId: string; name: string; needs?: NeedArea[] }

export function ReportForm({ session, onSent, org }: { session: SafetySession; onSent: (report: SentReport) => void; org?: OrgTarget }) {
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    const lifetime = new AbortController();
    controller.current = lifetime;
    return () => lifetime.abort();
  }, [session]);
  const [partners, setPartners] = useState<Recipient[]>([]);
  const [partnerId, setPartnerId] = useState(org?.partnerId ?? '');
  const [needs, setNeeds] = useState<NeedArea[]>(org?.needs ?? []);
  const [harm, setHarm] = useState<HarmType[]>([]);
  const [age, setAge] = useState<AgeRange | ''>('');
  const [adult, setAdult] = useState(false);
  const [urgency, setUrgency] = useState<Urgency | ''>('');
  // No name or phone by default for school and workplace reports: the service waits for her to get in touch.
  const [contact, setContact] = useState<ContactRule | ''>(org ? 'i-call' : '');
  const [number, setNumber] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');
  const [include, setInclude] = useState(false);
  const [consent, setConsent] = useState(false);
  const [allowForwarding, setAllowForwarding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [log, setLog] = useState<IncidentLog>();
  const [lang, setLang] = useState<Lang>('en');
  const [removal, setRemoval] = useState<{ report: SentReport; ids: string[] }>();

  useEffect(() => {
    let active = true;
    void session.read().then((data) => {
      if (!active) return;
      setLang(data.lang);
      setLog(data.log && prune(data.log, Date.now()));
    }).catch(() => { if (active) setMessage(t('vaultError')); });
    return () => { active = false; };
  }, [session]);

  const partner = partners.find((candidate) => candidate.id === partnerId);
  const safeNumber = number.trim().replace(/[ ()-]/g, '');
  const ready = partner && needs.length > 0 && urgency && contact && consent &&
    (age !== 'u18' || adult) && (contact !== 'safe-number' || /^\+?\d{7,15}$/.test(safeNumber));

  async function loadPartners() {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/partner/list', { cache: 'no-store', signal: controller.current?.signal });
      if (!response.ok) throw new Error('Partner list unavailable');
      const all = await response.json() as Recipient[];
      // Organisation inboxes (org.*) are reached only by their code, never from the general list.
      setPartners(org ? all.filter((p) => p.id === org.partnerId) : all.filter((p) => !p.id.startsWith('org.')));
    } catch {
      setMessage(t('loadFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const lifetime = controller.current;
    if (!ready || !partner || !urgency || !contact || busy || submitted || !lifetime || lifetime.signal.aborted) return;
    setBusy(true);
    setMessage('');
    try {
      const attached = include && log?.enabled ? prune(log, Date.now()).entries : [];
      const ids = attached.map((entry) => entry.id);
      const result = await submitReport(session, partner, {
        v: 1, synthetic: true, harm, needs, urgency, lang, contact,
        ...(age && { ageRange: age }),
        ...(age === 'u18' && adult && { safeAdult: true as const }),
        ...(contact === 'safe-number' && { safeNumber, safeTime: time.trim() }),
        ...(note.trim() && { note: note.trim() }),
        ...(attached.length > 0 && { log: attached.map(({ at, types, text }) => ({ at, types, text })) }),
      }, allowForwarding, ids, () => {
        setSubmitted(true);
        setNumber('');
        setTime('');
        setNote('');
      }, reportRequest, lifetime.signal);
      if (lifetime.signal.aborted) return;
      if (result.status !== 'accepted') setMessage(t(deliveryLabels[result.status]));
      else if (ids.length) setRemoval({ report: result.report, ids });
      else onSent(result.report);
    } catch (error) {
      if (!lifetime.signal.aborted) setMessage(t(error instanceof ReportTooLarge ? 'tooLarge' : 'localFailure'));
    } finally {
      setBusy(false);
    }
  }

  async function resolveRemoval(remove: boolean) {
    if (!removal) return;
    setBusy(true);
    try {
      if (remove) await removeAttached(session, removal.ids);
      onSent(removal.report);
    } catch {
      setMessage(t('vaultError'));
    } finally {
      setBusy(false);
    }
  }

  if (submitted) return <section className="private-form">
    <h1>{t('report')}</h1>
    {busy && <p role="status">{t('sending')}</p>}
    {message && <p role="status">{message}</p>}
    {removal && <>
      <p>{t('removePrompt')}</p>
      <div className="private-actions">
        <button disabled={busy} onClick={() => void resolveRemoval(false)}>{t('keepNotes')}</button>
        <button disabled={busy} onClick={() => void resolveRemoval(true)}>{t('removeNotes')}</button>
      </div>
    </>}
  </section>;

  return (
    <form className="private-form" onSubmit={(event) => void submit(event)}>
      <h1>{t('report')}</h1>
      <SyntheticBanner />
      <p>{t('noRealService')}</p>
      <p>{t('intro')}</p>
      {org && <p><strong>{org.name}</strong></p>}
      {org && partners.length > 0 ? null : partners.length === 0 ? <button type="button" disabled={busy} onClick={() => void loadPartners()}>{t('load')}</button> : <>
        <label htmlFor="private-recipient">{t('service')}</label>
        <select id="private-recipient" value={partnerId} onChange={(event) => {
          setPartnerId(event.target.value);
          setConsent(false);
          setAllowForwarding(false);
        }}>
          <option value="">{t('select')}</option>
          {partners.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </>}
      <fieldset><legend>{t('experience')}</legend>
        {experiences.map((item) => <label key={item}>
          <input type="checkbox" checked={harm.includes(item)} onChange={(event) => {
            if (!event.target.checked) setHarm(harm.filter((value) => value !== item));
            else setHarm(item === 'unsaid' ? [item] : [...harm.filter((value) => value !== 'unsaid'), item]);
          }} />{t(item)}
        </label>)}
      </fieldset>
      <fieldset><legend>{t('needs')}</legend>
        {needsList.map((item) => <label key={item}>
          <input type="checkbox" checked={needs.includes(item)} onChange={(event) =>
            setNeeds(event.target.checked ? [...needs, item] : needs.filter((value) => value !== item))} />{t(item)}
        </label>)}
      </fieldset>
      <label htmlFor="private-age">{t('age')}</label>
      <select id="private-age" value={age} onChange={(event) => { setAge(event.target.value as AgeRange | ''); setAdult(false); }}>
        <option value="">{t('unspecified')}</option>
        {ages.map((value) => <option value={value} key={value}>{t(value)}</option>)}
      </select>
      {age === 'u18' && <label><input type="checkbox" checked={adult} onChange={(event) => setAdult(event.target.checked)} />{t('adult')}</label>}
      <fieldset><legend>{t('urgency')}</legend>
        {times.map((value) => <label key={value}>
          <input type="radio" name="report-time" checked={urgency === value} onChange={() => setUrgency(value)} />{t(value)}
        </label>)}
      </fieldset>
      <fieldset><legend>{t('contact')}</legend>
        {contacts.map((value) => <label key={value}>
          <input type="radio" name="report-contact" checked={contact === value} onChange={() => {
            setContact(value);
            if (value !== 'safe-number') { setNumber(''); setTime(''); }
          }} />{t(value)}
        </label>)}
        {contact === 'safe-number' && <>
          <label htmlFor="private-number">{t('number')}</label>
          <input id="private-number" type="tel" maxLength={24} value={number} onChange={(event) => setNumber(event.target.value)} {...privateInput} />
          <label htmlFor="private-safe-time">{t('time')}</label>
          <input id="private-safe-time" maxLength={80} value={time} onChange={(event) => setTime(event.target.value)} {...privateInput} />
        </>}
      </fieldset>
      <details>
        <summary>{t('note')}</summary>
        <textarea aria-label={t('note')} value={note} maxLength={1000} rows={3} onChange={(event) => setNote(event.target.value)} {...privateInput} />
      </details>
      {log?.enabled && log.entries.length > 0 && <label><input type="checkbox" checked={include} onChange={(event) => setInclude(event.target.checked)} />{t('attach')}</label>}
      {partner && <>
        <label><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />{t('consent')} {partner.name}</label>
        <label><input type="checkbox" checked={allowForwarding} onChange={(event) => setAllowForwarding(event.target.checked)} />{t('forward')}</label>
      </>}
      {message && <p role="status">{message}</p>}
      <button disabled={!ready || busy}>{t(busy ? 'wait' : 'send')}</button>
    </form>
  );
}

export function SentConfirm({ report, onMyReports }: { report: SentReport; onMyReports: () => void }) {
  return <section className="private-form">
    <h1>{t('accepted')}</h1>
    <p>{t('reference')}: <strong>{report.code}</strong></p>
    <button onClick={onMyReports}>{t('mine')}</button>
  </section>;
}

export function MyReports({ session, onNewReport }: { session: SafetySession; onNewReport: () => void }) {
  const controller = useRef<AbortController | null>(null);
  const [reports, setReports] = useState<SentReport[]>();
  const [states, setStates] = useState<Record<string, StatusAnswer>>({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [withdraw, setWithdraw] = useState<SentReport | null>(null);
  const [attachmentRemoval, setAttachmentRemoval] = useState<string[]>([]);

  useEffect(() => {
    const lifetime = new AbortController();
    controller.current = lifetime;
    void session.read().then((data) => { if (!lifetime.signal.aborted) setReports(data.reports ?? []); })
      .catch(() => { if (!lifetime.signal.aborted) setNotice(t('vaultError')); });
    return () => lifetime.abort();
  }, [session]);

  function accept(report: SentReport) {
    setReports((items) => items?.map((item) => item.token === report.token ? report : item));
  }

  function recover(report: PendingReceipt, accepted: SentReport) {
    accept(accepted);
    setAttachmentRemoval(report.pending.attachmentIds);
  }

  async function resolveAttachments(remove: boolean) {
    if (busy) return;
    setBusy(true);
    try {
      if (remove) await removeAttached(session, attachmentRemoval);
      setAttachmentRemoval([]);
    } catch {
      setNotice(t('vaultError'));
    } finally {
      setBusy(false);
    }
  }

  async function retry(report: PendingReceipt) {
    const signal = controller.current?.signal;
    if (!signal || signal.aborted || busy) return;
    setBusy(true);
    setNotice('');
    try {
      const result = await deliverReceipt(session, report, (path, body) => reportRequest(path, body, signal));
      if (signal.aborted) return;
      if (result.status === 'accepted') { recover(report, result.report); setNotice(t('accepted')); }
      else setNotice(t(deliveryLabels[result.status]));
    } finally {
      setBusy(false);
    }
  }

  async function check(report: SentReport, action: 'status' | 'withdraw') {
    const signal = controller.current?.signal;
    if (!signal || signal.aborted || busy) return;
    setBusy(true);
    setNotice('');
    setWithdraw(null);
    try {
      const response = await reportRequest(action, { codeHash: await sha256(report.code), token: report.token, details: true }, signal);
      if (!response.ok) throw new Error('Unknown status');
      const status = await response.json() as StatusAnswer;
      if (signal.aborted) return;
      setStates((current) => ({ ...current, [report.code]: status }));
      if (isPending(report)) {
        try { recover(report, await finishReceipt(session, report)); }
        catch { setNotice(t('receiptFailed')); }
      }
    } catch {
      setNotice(t('statusError'));
    } finally {
      setBusy(false);
    }
  }

  return <section className="private-form">
    <h1>{t('mine')}</h1>
    <button disabled={busy} onClick={onNewReport}>{t('new')}</button>
    {notice && <p role="status">{notice}</p>}
    {!!attachmentRemoval.length && <>
      <p>{t('removePrompt')}</p>
      <div className="private-actions">
        <button disabled={busy} onClick={() => void resolveAttachments(false)}>{t('keepNotes')}</button>
        <button disabled={busy} onClick={() => void resolveAttachments(true)}>{t('removeNotes')}</button>
      </div>
    </>}
    {reports?.length === 0 && <p>{t('empty')}</p>}
    {[...(reports ?? [])].reverse().map((report) => <article key={report.token}>
      <h2>{report.partnerName}</h2>
      <p>{t('reference')}: {report.code}</p>
      {states[report.code] ? <ReportStatus status={states[report.code]} />
        : isPending(report) && <p>{t('pending')}</p>}
      <div className="private-actions">
        <button disabled={busy} onClick={() => void check(report, 'status')}>{t('lookup')}</button>
        {isPending(report) && <button disabled={busy} onClick={() => void retry(report)}>{t('resume')}</button>}
        <button disabled={busy} onClick={() => setWithdraw(report)}>{t('withdraw')}</button>
      </div>
      {withdraw?.token === report.token && <div role="group" aria-label={t('confirmWithdraw')}>
        <p>{t('confirmWithdraw')}</p>
        <div className="private-actions">
          <button onClick={() => setWithdraw(null)}>{t('cancel')}</button>
          <button onClick={() => void check(report, 'withdraw')}>{t('withdraw')}</button>
        </div>
      </div>}
    </article>)}
  </section>;
}

function ReportStatus({ status }: { status: StatusAnswer }) {
  return <>
    <p role="status">{t(statusLabels[status.state])}</p>
    {!!status.steps?.length && <ol aria-label={t('messageHistory')}>
      {status.steps.map((step) => <li key={step}>{t(statusLabels[step])}</li>)}
    </ol>}
    {status.referral && <>
      <p>{t('referredTo')} {status.referral.to}</p>
      <ol aria-label={t('referralHistory')}>
        {status.referral.steps.map((step) => <li key={step}>{t(statusLabels[step])}</li>)}
      </ol>
    </>}
  </>;
}
