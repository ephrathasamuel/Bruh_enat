// Public awareness "Learn" widget: topics, short lessons, a takeaway and a reflection with no score.
// Standalone and embeddable. No storage, no network, progress lives in memory only.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { INDEX, helpLines, lookup, isLang, type Lang, type LessonDef, type TopicDef } from './content';
import { Pic } from './icons';

export type Theme = 'light' | 'dark' | 'auto';

type View =
  | { kind: 'home' }
  | { kind: 'topic'; topic: TopicDef }
  | { kind: 'lesson'; topic: TopicDef; lesson: LessonDef; step: number; choice: number | null };

export interface LearnWidgetProps {
  initialLang: Lang;
  theme: Theme;
  embedded: boolean;
}

export const HEIGHT_MESSAGE = 'aw-learn:height';

const LangCtx = createContext<Lang>('en');

/** Renders one text with its own lang attribute (it says "en" when a key falls back to English). */
function Tx({ k, as, vars, className, focus }: { k: string; as?: ElementType; vars?: Record<string, string | number>; className?: string; focus?: boolean }) {
  const t = lookup(useContext(LangCtx), k, vars);
  const Tag: ElementType = as ?? 'span';
  return (
    <Tag lang={t.lang} className={className} {...(focus ? { tabIndex: -1, 'data-aw-focus': '' } : {})}>
      {t.text}
    </Tag>
  );
}

export function LearnWidget({ initialLang, theme, embedded }: LearnWidgetProps) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [view, setView] = useState<View>({ kind: 'home' });
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const rootRef = useRef<HTMLDivElement>(null);
  const wantFocus = useRef(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lookup(lang, 'ui.title').text;
  });

  // After a user action, move focus to the new heading or slide so screen readers follow.
  useLayoutEffect(() => {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    const el = rootRef.current?.querySelector<HTMLElement>('[data-aw-focus]');
    el?.focus({ preventScroll: true });
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [view]);

  // Tell the host page how tall we are (a number only, nothing else leaves the frame).
  useEffect(() => {
    if (!embedded || window.parent === window || !rootRef.current) return;
    const el = rootRef.current;
    const send = () => window.parent.postMessage({ type: HEIGHT_MESSAGE, height: Math.ceil(el.getBoundingClientRect().height) }, '*');
    send();
    const ro = new ResizeObserver(send);
    ro.observe(el);
    return () => ro.disconnect();
  }, [embedded]);

  function go(next: View) {
    wantFocus.current = true;
    setView(next);
  }

  function markDone(id: string) {
    setDone((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }

  const help = helpLines();

  let body: ReactNode;
  if (view.kind === 'home') {
    body = (
      <section aria-labelledby="aw-topics-h">
        <Tx k="ui.topics" as="h2" className="aw-h2" focus />
        <ul className="aw-grid" role="list">
          {INDEX.topics.map((topic) => {
            const count = topic.lessons.filter((l) => done.has(l.id)).length;
            return (
              <li key={topic.id}>
                <button type="button" className="aw-card" onClick={() => go({ kind: 'topic', topic })}>
                  <span className="aw-pic"><Pic name={topic.icon} /></span>
                  <span className="aw-card-text">
                    <Tx k={`T.${topic.id}.t`} className="aw-card-title" />
                    <Tx k={`T.${topic.id}.d`} className="aw-card-desc" />
                    <Tx k={count > 0 ? 'ui.progress' : 'ui.lessons'} vars={{ n: topic.lessons.length, d: count }} className="aw-card-meta" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  } else if (view.kind === 'topic') {
    const { topic } = view;
    body = (
      <section>
        <button type="button" className="aw-btn aw-btn-ghost" onClick={() => go({ kind: 'home' })}>
          <span aria-hidden="true" className="aw-arrow">‹</span> <Tx k="ui.allTopics" />
        </button>
        <div className="aw-topic-head">
          <span className="aw-pic aw-pic-lg"><Pic name={topic.icon} /></span>
          <div>
            <Tx k={`T.${topic.id}.t`} as="h2" className="aw-h2" focus />
            <Tx k={`T.${topic.id}.d`} as="p" className="aw-muted" />
          </div>
        </div>
        <ol className="aw-list" role="list">
          {topic.lessons.map((lesson, i) => (
            <li key={lesson.id}>
              <button type="button" className="aw-card aw-card-row" onClick={() => go({ kind: 'lesson', topic, lesson, step: 0, choice: null })}>
                <span className="aw-num" aria-hidden="true">{i + 1}</span>
                <span className="aw-card-text">
                  <Tx k={`L.${lesson.id}.t`} className="aw-card-title" />
                  {done.has(lesson.id) && <Tx k="ui.done" className="aw-badge" />}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    );
  } else {
    const { topic, lesson, step, choice } = view;
    const total = lesson.slides + 2;
    const isSlide = step < lesson.slides;
    const isTake = step === lesson.slides;
    const at = topic.lessons.indexOf(lesson);
    const nextLesson = topic.lessons[at + 1];
    const setStep = (s: number) => {
      if (s === total - 1) markDone(lesson.id);
      go({ ...view, step: s, choice: null });
    };
    body = (
      <section>
        <button type="button" className="aw-btn aw-btn-ghost" onClick={() => go({ kind: 'topic', topic })}>
          <span aria-hidden="true" className="aw-arrow">‹</span> <Tx k="ui.backTopic" />
        </button>
        <Tx k={`L.${lesson.id}.t`} as="h2" className="aw-h2" />
        <div className="aw-progress" aria-hidden="true">
          <span style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
        <Tx k="ui.step" as="p" vars={{ n: step + 1, total }} className="aw-step" />

        {isSlide && (
          <div className="aw-slide">
            <span className="aw-pic aw-pic-lg"><Pic name={topic.icon} /></span>
            <Tx k={`L.${lesson.id}.s${step + 1}`} as="p" className="aw-slide-text" focus />
          </div>
        )}
        {isTake && (
          <div className="aw-slide aw-take">
            <Tx k="ui.takeLabel" as="h3" className="aw-label" />
            <Tx k={`L.${lesson.id}.take`} as="p" className="aw-slide-text" focus />
          </div>
        )}
        {!isSlide && !isTake && (
          <div className="aw-reflect">
            <Tx k="ui.reflectLabel" as="p" className="aw-label" />
            <Tx k={`L.${lesson.id}.q`} as="h3" className="aw-q" focus />
            <Tx k="ui.reflectHint" as="p" className="aw-muted" />
            <ul className="aw-choices" role="list">
              {lesson.choices.map((pic, i) => (
                <li key={i}>
                  <button type="button" className="aw-choice" aria-pressed={choice === i}
                    onClick={() => setView({ ...view, choice: i })}>
                    <span className="aw-pic"><Pic name={pic} /></span>
                    <Tx k={`L.${lesson.id}.c${i + 1}`} />
                  </button>
                </li>
              ))}
            </ul>
            <div aria-live="polite">{choice !== null && <Tx k="ui.reflectThanks" as="p" className="aw-thanks" />}</div>
          </div>
        )}

        <div className="aw-nav">
          {step > 0 ? (
            <button type="button" className="aw-btn aw-btn-secondary" onClick={() => setStep(step - 1)}>
              <Tx k="ui.back" />
            </button>
          ) : <span />}
          {step < total - 1 ? (
            <button type="button" className="aw-btn aw-btn-primary" onClick={() => setStep(step + 1)}>
              <Tx k="ui.next" />
            </button>
          ) : nextLesson ? (
            <button type="button" className="aw-btn aw-btn-primary" onClick={() => go({ kind: 'lesson', topic, lesson: nextLesson, step: 0, choice: null })}>
              <Tx k="ui.nextLesson" />
            </button>
          ) : (
            <button type="button" className="aw-btn aw-btn-primary" onClick={() => go({ kind: 'home' })}>
              <Tx k="ui.allTopics" />
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <LangCtx.Provider value={lang}>
    <div ref={rootRef} className={`aw-root${embedded ? '' : ' aw-root-page'}`} data-theme={theme} lang={lang} dir="ltr">
      <div className="aw-wrap">
        <header className="aw-header">
          <div>
            <Tx k="ui.title" as="h1" className="aw-h1" />
            {view.kind === 'home' && <Tx k="ui.tagline" as="p" className="aw-muted" />}
          </div>
          <div className="aw-lang">
            <label htmlFor="aw-lang-select"><Tx k="ui.lang" /></label>
            <select id="aw-lang-select" className="aw-select" value={lang} autoComplete="off"
              onChange={(e) => { if (isLang(e.target.value)) setLang(e.target.value); }}>
              {INDEX.languages.map((l) => (
                <option key={l.code} value={l.code} lang={l.code}>{l.name}</option>
              ))}
            </select>
          </div>
        </header>

        <main className="aw-main">{body}</main>

        {help.length > 0 && (
          <footer className="aw-help">
            <Tx k="ui.helpHeading" as="h2" className="aw-h3" />
            <ul className="aw-help-list" role="list">
              {help.map((h) => (
                <li key={h.id}>
                  <span className="aw-help-num">{h.phone}</span>
                  <Tx k={`ui.help.${h.id}`} />
                </li>
              ))}
            </ul>
            <Tx k="ui.privacy" as="p" className="aw-small" />
          </footer>
        )}
      </div>
    </div>
    </LangCtx.Provider>
  );
}
