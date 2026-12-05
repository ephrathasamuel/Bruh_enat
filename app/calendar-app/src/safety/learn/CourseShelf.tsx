// More courses (owner 6 Dec). Basics stay free forever; extra courses on safety, rights, money and business come
// from checked creators who paid a small upload fee (waived for vetted women led and nonprofit creators) and keep 70%
// of net income (research: Codex and Copilot, 6 Dec). There is never a payment inside her app, because a receipt
// could give her away: she opens a paid course with a seat code (bought on the neutral public site, or given free by
// an NGO, bank or employer). Demo courses and creators are fictional.
import { useState, type FormEvent } from 'react';
import { t } from '../../i18n/t';

interface Course { id: string; titleKey: string; byKey: string; price: number | 0; lessons: number }
const COURSES: Course[] = [
  { id: 'c1', titleKey: 'course.c1', byKey: 'course.byNgo', price: 0, lessons: 5 },
  { id: 'c2', titleKey: 'course.c2', byKey: 'course.byBank', price: 0, lessons: 4 },
  { id: 'c3', titleKey: 'course.c3', byKey: 'course.byTrainer', price: 150, lessons: 6 },
  { id: 'c4', titleKey: 'course.c4', byKey: 'course.byCollege', price: 300, lessons: 8 },
  { id: 'c5', titleKey: 'course.c5', byKey: 'course.byTrainer', price: 200, lessons: 6 },
];
const SEAT = 'SEAT-DEMO';
const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

export function CourseShelf() {
  const [open, setOpen] = useState<string[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const redeem = (e: FormEvent) => {
    e.preventDefault();
    if (pick && code.trim().toUpperCase() === SEAT) { setOpen((xs) => [...xs, pick]); setPick(null); setCode(''); setMsg(t('course.opened')); }
    else setMsg(t('course.badCode'));
  };
  return (
    <div className="course-shelf">
      <p>{t('course.intro')}</p>
      <ul className="places">
        {COURSES.map((c) => {
          const free = c.price === 0 || open.includes(c.id);
          return (
            <li key={c.id} className="place card">
              <div>
                <strong>{t(c.titleKey)}</strong>
                <span className="place-note">{t(c.byKey)} · {t('course.lessons', { n: c.lessons })}</span>
                <span className="place-kind">{c.price === 0 ? t('course.free') : open.includes(c.id) ? t('course.yours') : t('course.price', { n: c.price })}</span>
                {!free && <button type="button" onClick={() => { setPick(c.id); setMsg(''); }}>{t('course.haveCode')}</button>}
                {free && <span className="place-note">{t('course.soon')}</span>}
              </div>
            </li>
          );
        })}
      </ul>
      {pick && (
        <form className="row" onSubmit={redeem}>
          <label htmlFor="seat-code">{t('course.codeLabel')}</label>
          <input id="seat-code" {...FIELD} value={code} maxLength={20} onChange={(e) => setCode(e.target.value)} />
          <button type="submit" className="primary">{t('course.open')}</button>
        </form>
      )}
      <p role="status">{msg}</p>
      <p className="what">{t('course.noPay')}</p>
    </div>
  );
}
