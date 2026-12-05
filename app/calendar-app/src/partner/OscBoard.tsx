import { useState } from 'react';
import type { ReportPayload } from '../../../shared/report';
import type { NeedArea } from '../../../shared/types';

// Virtual One Stop Centre (phase 12, first version). One shared case for the desks of a centre: health,
// someone to talk to, legal help and safety. A desk can be started only for help she asked for in her report;
// anything else waits until staff ask her. Demo: the board lives in this browser tab only and is gone on close.
// A real centre would keep it encrypted with the centre's key, like the report itself.

type DeskState = 'not-started' | 'contacted' | 'in-progress' | 'done';
interface Desk { state: DeskState; note: string }
interface Step { at: number; desk: NeedArea; text: string }

const DESKS: Array<[NeedArea, string, string]> = [
  ['health', 'Health desk', 'Medical care, emergency contraception, HIV prevention, forensic notes'],
  ['psychosocial', 'Someone to talk to', 'Counselling and emotional support'],
  ['legal', 'Legal desk', 'Legal advice, police statement only if she chooses'],
  ['safety', 'Safety desk', 'Safe place to stay, safety plan'],
];
const STATES: Array<[DeskState, string]> = [
  ['not-started', 'Not started'], ['contacted', 'Contacted'], ['in-progress', 'In progress'], ['done', 'Done'],
];
const label = (s: DeskState) => STATES.find(([v]) => v === s)?.[1] ?? s;
const deskName = (d: NeedArea) => DESKS.find(([v]) => v === d)?.[1] ?? d;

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
      <h3 id="osc-h">Virtual One Stop Centre · shared case {report.code}</h3>
      <p className="osc-note" role="note">Demo board: kept in this tab only, gone when you close it. Desks work only on help she asked for.</p>
      {report.urgency === 'now' && asked.has('health') && (
        <p className="osc-urgent" role="alert">Urgent: if the assault was recent, health care within 72 hours matters most. Start with the health desk.</p>
      )}
      <p aria-live="polite">{done} of {report.needs.length} desks she asked for are done.</p>
      <ul className="osc-desks">
        {DESKS.map(([id, name, what]) => {
          const ok = asked.has(id); const desk = desks[id];
          return (
            <li key={id} className={`osc-desk${ok ? '' : ' is-off'}`}>
              <h4>{name}</h4>
              <p className="osc-what">{what}</p>
              {ok ? (
                <>
                  <p className="osc-ok">She asked for this help.</p>
                  <label htmlFor={`osc-s-${id}`}>Status</label>
                  <select id={`osc-s-${id}`} value={desk.state} onChange={(e) => setState(id, e.target.value as DeskState)}>
                    {STATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  <label htmlFor={`osc-n-${id}`}>Note for the other desks (no names)</label>
                  <textarea id={`osc-n-${id}`} rows={2} autoComplete="off" autoCorrect="off" spellCheck={false} value={desk.note}
                    onChange={(e) => setDesks((d) => ({ ...d, [id]: { ...d[id], note: e.target.value } }))} />
                  <button type="button" onClick={() => saveNote(id)}>Add note</button>
                </>
              ) : (
                <p className="osc-wait">She did not ask for this. Ask her first; do not involve this desk without her yes.</p>
              )}
            </li>
          );
        })}
      </ul>
      <h4>Shared timeline</h4>
      {steps.length === 0 ? <p>No steps yet.</p> : (
        <ol className="osc-steps">
          {steps.map((s, i) => <li key={i}><time>{new Date(s.at).toLocaleTimeString()}</time> · <strong>{deskName(s.desk)}</strong>: {s.text}</li>)}
        </ol>
      )}
    </section>
  );
}
