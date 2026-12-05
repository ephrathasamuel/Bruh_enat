import { useEffect, useState, type FormEvent } from 'react';
import { addEntry, emptyLog, LOG_TYPES, MAX_TEXT, prune, removeEntries, turnOff } from '../../../shared/incident-log';
import type { IncidentLog, LogType, SafetySession } from '../../../shared/types';
import { newId } from '../shell/id';
import { t } from '../report/strings';
import '../report/report.css';

const retention = [{ days: 7, label: 'week' }, { days: 30, label: 'month' }, { days: 0, label: 'never' }] as const;

export function IncidentLogScreen({ session }: { session: SafetySession }) {
  const [log, setLog] = useState<IncidentLog>();
  const [types, setTypes] = useState<LogType[]>([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await session.read();
        if (!active) return;
        const saved = data.log ?? emptyLog();
        const current = prune(saved, Date.now());
        if (saved !== current) await session.write({ ...data, log: current });
        if (active) setLog(current);
      } catch {
        if (active) setError(t('vaultError'));
      }
    })();
    return () => { active = false; };
  }, [session]);

  async function update(change: (value: IncidentLog) => IncidentLog) {
    if (busy) return false;
    setBusy(true);
    setError('');
    try {
      const data = await session.read();
      const next = change(data.log ?? emptyLog());
      await session.write({ ...data, log: next });
      setLog(next);
      return true;
    } catch {
      setError(t('vaultError'));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!log?.enabled || (!note.trim() && types.length === 0)) return;
    if (await update((current) => addEntry(current, types, note, Date.now(), newId()))) {
      setNote('');
      setTypes([]);
    }
  }

  async function disable() {
    if (await update(turnOff)) {
      setConfirmOff(false);
      setNote('');
      setTypes([]);
    }
  }

  return <section className="private-form">
    <h1>{t('log')}</h1>
    <p>{t('logIntro')}</p>
    {error && <p role="status">{error}</p>}
    {log && (!log.enabled
      ? <button disabled={busy} onClick={() => void update((current) => ({ ...current, enabled: true }))}>{t('enableLog')}</button>
      : <>
        <label htmlFor="private-notes-retention">{t('retention')}</label>
        <select id="private-notes-retention" value={log.autoDeleteDays} disabled={busy} onChange={(event) => {
          const option = retention.find(({ days }) => String(days) === event.target.value);
          if (option) void update((current) => prune({ ...current, autoDeleteDays: option.days }, Date.now()));
        }}>
          {retention.map(({ days, label }) => <option key={days} value={days}>{t(label)}</option>)}
        </select>
        <form className="private-form" onSubmit={(event) => void add(event)}>
          <fieldset><legend>{t('noteTypes')}</legend>
            {LOG_TYPES.map((type) => <label key={type}>
              <input type="checkbox" checked={types.includes(type)} onChange={(event) =>
                setTypes(event.target.checked ? [...types, type] : types.filter((value) => value !== type))} />{t(type)}
            </label>)}
          </fieldset>
          <label htmlFor="private-note">{t('note')}</label>
          <textarea id="private-note" rows={3} maxLength={MAX_TEXT} value={note} autoComplete="off" autoCorrect="off" spellCheck={false}
            onChange={(event) => setNote(event.target.value)} />
          <button disabled={busy || (!note.trim() && types.length === 0)}>{t('saveLog')}</button>
        </form>
        {!log.entries.length && <p>{t('noNotes')}</p>}
        {log.entries.map((entry) => <article key={entry.id}>
          <h2><time dateTime={new Date(entry.at).toISOString()}>{new Date(entry.at).toLocaleDateString()}</time></h2>
          {!!entry.types.length && <p>{entry.types.map(t).join(', ')}</p>}
          {entry.text && <p className="private-note">{entry.text}</p>}
          <button disabled={busy} onClick={() => void update((current) => removeEntries(current, [entry.id]))}>{t('remove')}</button>
        </article>)}
        {confirmOff ? <div role="group" aria-label={t('confirmOff')}>
          <p>{t('confirmOff')}</p>
          <div className="private-actions">
            <button disabled={busy} onClick={() => setConfirmOff(false)}>{t('cancel')}</button>
            <button disabled={busy} onClick={() => void disable()}>{t('turnOff')}</button>
          </div>
        </div> : <button disabled={busy} onClick={() => setConfirmOff(true)}>{t('turnOff')}</button>}
      </>)}
  </section>;
}
