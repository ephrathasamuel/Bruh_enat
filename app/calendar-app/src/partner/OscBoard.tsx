import { useState } from 'react';
import type { ReportPayload } from '../../../shared/report';
import type { NeedArea } from '../../../shared/types';
import { oscWord as w } from './osc-words';

// Virtual One Stop Centre (phase 12, first version). One shared case for the desks of a centre: health,
// someone to talk to, legal help and safety. A desk can be started only for help she asked for in her report;
// anything else waits until staff ask her. Demo: the board lives in this browser tab only and is gone on close.
// A real centre would keep it encrypted with the centre's key, like the report itself.

type DeskState = 'not-started' | 'contacted' | 'in-progress' | 'done';
interface Desk { state: DeskState; note: string }
interface Step { at: number; desk: NeedArea; text: string }

// Words are looked up when drawn, so the board follows the page language (owner 6 Dec).
const DESKS: Array<[NeedArea, () => string, () => string]> = [
  ['health', () => w('healthDesk'), () => w('healthWhat')],
  ['psychosocial', () => w('talkDesk'), () => w('talkWhat')],
  ['legal', () => w('legalDesk'), () => w('legalWhat')],
  ['safety', () => w('safetyDesk'), () => w('safetyWhat')],
];
const STATES: Array<[DeskState, () => string]> = [
  ['not-started', () => w('notStarted')], ['contacted', () => w('contacted')], ['in-progress', () => w('inProgress')], ['done', () => w('done')],
];
const label = (s: DeskState) => STATES.find(([v]) => v === s)?.[1]() ?? s;
const deskName = (d: NeedArea) => DESKS.find(([v]) => v === d)?.[1]() ?? d;

export function OscBoard({ report }: { report: ReportPayload }) {
  const asked = new Set(report.needs);
  const [desks, setDesks] = useState<Record<string, Desk>>(() =>
    Object.fromEntries(DESKS.map(([id]) => [id, { state: 'not-started', note: '' }])));
  const [steps, setSteps] = useState<Step[]>([]);

  const setState = (id: NeedArea, state: DeskState) => {
    setDesks((d) => ({ ...d, [id]: { ...d[id], state } }));
    setSteps((s) => [{ at: Date.now(), desk: id, text: label(state) }, ...s]);
  };
  const saveNote = (id: NeedArea) => {
    const note = desks[id].note.trim();
    if (!note) return;
    setSteps((s) => [{ at: Date.now(), desk: id, text: note }, ...s]);
    setDesks((d) => ({ ...d, [id]: { ...d[id], note: '' } }));
  };
  const done = DESKS.filter(([id]) => asked.has(id) && desks[id].state === 'done').length;

  return (
    <section className="osc" aria-labelledby="osc-h">
      <h3 id="osc-h">{w('title', { code: report.code })}</h3>
      <p className="osc-note" role="note">{w('note')}</p>
      {report.urgency === 'now' && asked.has('health') && (
        <p className="osc-urgent" role="alert">{w('urgent')}</p>
      )}
      <p aria-live="polite">{w('progress', { done, n: report.needs.length })}</p>
      <ul className="osc-desks">
        {DESKS.map(([id, name, what]) => {
          const ok = asked.has(id); const desk = desks[id];
          return (
            <li key={id} className={`osc-desk${ok ? '' : ' is-off'}`}>
              <h4>{name()}</h4>
              <p className="osc-what">{what()}</p>
              {ok ? (
                <>
                  <p className="osc-ok">{w('asked')}</p>
                  <label htmlFor={`osc-s-${id}`}>{w('status')}</label>
                  <select id={`osc-s-${id}`} value={desk.state} onChange={(e) => setState(id, e.target.value as DeskState)}>
                    {STATES.map(([v, l]) => <option key={v} value={v}>{l()}</option>)}
                  </select>
                  <label htmlFor={`osc-n-${id}`}>{w('noteFor')}</label>
                  <textarea id={`osc-n-${id}`} rows={2} autoComplete="off" autoCorrect="off" spellCheck={false} value={desk.note}
                    onChange={(e) => setDesks((d) => ({ ...d, [id]: { ...d[id], note: e.target.value } }))} />
                  <button type="button" onClick={() => saveNote(id)}>{w('addNote')}</button>
                </>
              ) : (
                <p className="osc-wait">{w('wait')}</p>
              )}
            </li>
          );
        })}
      </ul>
      <h4>{w('timeline')}</h4>
      {steps.length === 0 ? <p>{w('noSteps')}</p> : (
        <ol className="osc-steps">
          {steps.map((s, i) => <li key={i}><time>{new Date(s.at).toLocaleTimeString()}</time> · <strong>{deskName(s.desk)}</strong>: {s.text}</li>)}
        </ol>
      )}
    </section>
  );
}
