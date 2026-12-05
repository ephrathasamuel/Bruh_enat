// The landing page: an ordinary Ethiopian calendar with reminders. "My notes" opens the PIN pad only after
// 3 taps within 1.5 s. Loud sound with no PIN: same day 10 times in 10 s, or the same sign 10 times in the box.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CalendarHomeProps, EthDay, Lang } from '../../../shared/types';
import { addMonths, daysInMonth, sameDay, toEth, weekday } from './ethiopian';
import { emergencySign, isAlarmSign, repeatCounter } from '../safety/alarm';
import { currentTheme, toggleTheme } from '../shell/theme';
import { LANGS, t } from '../i18n/t';

const short = (s: string) => Array.from(s).slice(0, 2).join('');
const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

export function CalendarHome({ reminders, onAddReminder, onDeleteReminder, onNotesRequested, lang, onLangChange }: CalendarHomeProps) {
  const today = useMemo(() => toEth(new Date()), []);
  const [view, setView] = useState({ year: today.year, month: today.month });
  const [sel, setSel] = useState<EthDay>(today);
  const [dark, setDark] = useState(() => currentTheme() === 'dark');
  const [text, setText] = useState('');
  const dayHit = useRef(repeatCounter());
  const notesTaps = useRef<number[]>([]);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);

  const n = daysInMonth(view.year, view.month);
  const lead = weekday({ year: view.year, month: view.month, day: 1 });
  const monthName = t(`cal.m${view.month}`);
  const has = (d: EthDay) => reminders.some((r) => sameDay(r.date, d));
  const mine = reminders.filter((r) => sameDay(r.date, sel));

  const tapDay = (d: EthDay) => {
    setSel(d);
    if (dayHit.current(`${d.year}-${d.month}-${d.day}`)) emergencySign();
  };
  const tapNotes = () => {
    const now = performance.now();
    notesTaps.current = [...notesTaps.current.filter((x) => now - x < 1500), now];
    if (notesTaps.current.length >= 3) { notesTaps.current = []; onNotesRequested(); }
  };
  const add = () => {
    const v = text.trim();
    if (!v) return;
    onAddReminder({ date: sel, text: v });
    setText('');
  };

  return (
    <section className="screen calendar" aria-labelledby="cal-h">
      <header className="bar">
        <h1 id="cal-h" ref={h1} tabIndex={-1}>{t('cal.title')}</h1>
        <div className="bar-end">
        <button type="button" className="theme-btn" onClick={() => setDark(toggleTheme() === 'dark')} aria-pressed={dark} aria-label={t('cal.dark')}>
          <span aria-hidden="true">{dark ? '☀' : '☾'}</span>
        </button>
        {onLangChange && (
          <select aria-label="ቋንቋ / Language" value={lang} onChange={(e) => onLangChange(e.target.value as Lang)}>
            {LANGS.map(([v, n]) => <option key={v} value={v} lang={v}>{n}</option>)}
          </select>
        )}
        </div>
      </header>
      <nav className="tabs" aria-label={t('cal.title')}>
        <button type="button" aria-current="page">{t('cal.monthTab')}</button>
        <button type="button" onClick={() => { setView({ year: today.year, month: today.month }); setSel(today); }}>{t('cal.today')}</button>
        <button type="button" onClick={tapNotes} aria-describedby="notes-hint">{t('nav.notes')}</button>
        <span id="notes-hint" className="sr">{t('nav.notesHint')}</span>
      </nav>
      <div className="cal-body"><div className="cal-main">
      <div className="month">
        <button type="button" onClick={() => setView(addMonths(view.year, view.month, -1))} aria-label={t('cal.prev')}>‹</button>
        <h2 aria-live="polite">{monthName} {view.year}</h2>
        <button type="button" onClick={() => setView(addMonths(view.year, view.month, 1))} aria-label={t('cal.next')}>›</button>
      </div>
      <div className="grid" role="group" aria-label={`${monthName} ${view.year}`}>
        {Array.from({ length: 7 }, (_, i) => <abbr key={`w${i}`} className="wd" title={t(`cal.wd${i}`)}>{short(t(`cal.wd${i}`))}</abbr>)}
        {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: n }, (_, i) => {
          const d = { year: view.year, month: view.month, day: i + 1 };
          const isToday = sameDay(d, today);
          const label = [`${monthName} ${d.day}`, isToday ? t('cal.today') : '', has(d) ? t('cal.hasNotes') : ''].filter(Boolean).join(', ');
          return (
            <button key={d.day} type="button" className={`day${isToday ? ' today' : ''}${has(d) ? ' dot' : ''}`}
              aria-pressed={sameDay(d, sel)} aria-label={label} onClick={() => tapDay(d)}>{d.day}</button>
          );
        })}
      </div>
      </div>
      <section className="reminders" aria-labelledby="rem-h">
        <h2 id="rem-h">{t('cal.dayTitle', { month: t(`cal.m${sel.month}`), day: sel.day })}</h2>
        {mine.length === 0 ? <p>{t('cal.none')}</p> : (
          <ul>{mine.map((r) => (
            <li key={r.id}><span>{r.text}</span>
              <button type="button" onClick={() => onDeleteReminder(r.id)} aria-label={`${t('cal.delete')}: ${r.text}`}>{t('cal.delete')}</button>
            </li>))}
          </ul>
        )}
        <form className="row" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <label htmlFor="rem-in" className="sr">{t('cal.reminder')}</label>
          <input id="rem-in" {...FIELD} value={text} placeholder={t('cal.reminder')}
            onChange={(e) => { setText(e.target.value); if (isAlarmSign(e.target.value)) { setText(''); emergencySign(); } }} />
          <button type="submit">{t('cal.add')}</button>
        </form>
      </section>
      </div>
    </section>
  );
}
