import { useEffect, useState, type ReactNode } from 'react';
import type { SafetySession } from '../../../../shared/types';
import pathsJson from '../../../../content/learn/paths.json';
import sourcesJson from '../../../../content/learn/sources.json';
import { getLang, t } from '../../i18n/t';
import { LessonArt, StoryArt } from './LessonArt';
import { ShareCard, type ShareTarget } from './ShareCard';

interface Lesson { id: string; minutes: number; longRun: false | string }
interface Path { id: string; icon: string; audience: 'her' | 'helper'; lessons: Lesson[] }
interface Source { id: string; title: string; maker: string; kind: string; url: string; licence: string; checkedOn: string }

const paths = (pathsJson as { paths: Path[] }).paths;
const sources = (sourcesJson as { sources: Source[] }).sources;
const words = import.meta.glob('../../../../content/learn/*.json', { eager: true, import: 'default' }) as Record<string, Record<string, string>>;

function wordsTable(lang: string): Record<string, string> {
  return Object.entries(words).find(([file]) => file.endsWith(`/${lang}.json`))?.[1] ?? {};
}

const enWords = wordsTable('en');
function lt(key: string, count?: number): string {
  const langTable = wordsTable(getLang());
  const value = langTable[key] ?? enWords[key] ?? t(key);
  return count === undefined ? value : value.replace('{n}', String(count));
}

function lessonSlides(lessonId: string): { text: string; more?: string }[] {
  const langTable = wordsTable(getLang());
  const table = langTable[`L.${lessonId}.s1`] ? langTable : enWords;
  const slides: { text: string; more?: string }[] = [];
  for (let index = 1; table[`L.${lessonId}.s${index}`]; index++) {
    slides.push({ text: table[`L.${lessonId}.s${index}`], more: table[`L.${lessonId}.s${index}x`] });
  }
  return slides;
}

export function Breathing() {
  const [inhale, setInhale] = useState(true);
  useEffect(() => {
    const id = window.setTimeout(() => setInhale((value) => !value), inhale ? 4000 : 6000);
    return () => window.clearTimeout(id);
  }, [inhale]);

  return (
    <div className="learn-breathe" role="status">
      <span className={inhale ? 'learn-breathe-circle is-in' : 'learn-breathe-circle'} aria-hidden="true" />
      <strong>{lt(inhale ? 'learn.in' : 'learn.out')}</strong>
      <span>{lt('learn.breatheText')}</span>
    </div>
  );
}

function SafeSources() {
  const [asking, setAsking] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (source: Source) => {
    try {
      await navigator.clipboard.writeText(source.url);
      setCopied(source.id);
    } catch {
      setCopied(null);
    }
    setAsking(null);
  };

  return (
    <section>
      <p>{lt('learn.safe.intro')}</p>
      <ul>
        {sources.map((source) => (
          <li key={source.id}>
            <strong>{source.title}</strong>
            <span> — {source.maker}</span>
            {asking === source.id ? (
              <div>
                <p>{lt('learn.safe.copyWarn')}</p>
                <button type="button" onClick={() => void copy(source)}>{lt('learn.safe.understand')}</button>
                <button type="button" onClick={() => setAsking(null)}>{lt('learn.safe.cancel')}</button>
              </div>
            ) : (
              <button type="button" onClick={() => setAsking(source.id)}>
                {copied === source.id ? lt('learn.safe.copied') : lt('learn.safe.copy')}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LearnPage({ session, quickCards, onShare }: { session: SafetySession; quickCards: ReactNode; onShare?: (target: ShareTarget) => void }) {
  const [tab, setTab] = useState<'paths' | 'cards' | 'safe'>('paths');
  const [pathId, setPathId] = useState<string | null>(null);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [cheer, setCheer] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [breathe, setBreathe] = useState(false);

  useEffect(() => {
    void session.read().then((data) => setDone(data.learn?.done ?? []));
  }, [session]);

  const markDone = async (id: string) => {
    const data = await session.read();
    const next = [...new Set([...(data.learn?.done ?? []), id])];
    await session.write({ ...data, learn: { done: next } });
    setDone(next);
  };

  const path = paths.find((item) => item.id === pathId);
  const lesson = path?.lessons.find((item) => item.id === lessonId);

  if (path && lesson && cheer) {
    const count = path.lessons.filter((item) => done.includes(item.id)).length;
    const full = count === path.lessons.length;
    const nextLesson = path.lessons.find((item) => !done.includes(item.id));
    return (
      <section role="status">
        <h3>{lt(full ? 'learn.yayPath' : 'learn.yay')}</h3>
        <p>{lt('learn.yayCount', count).replace('{m}', String(path.lessons.length))}</p>
        <button type="button" onClick={() => { setCheer(false); setLessonId(null); }}>{lt('learn.back')}</button>
        {nextLesson && <button type="button" onClick={() => { setCheer(false); setLessonId(nextLesson.id); }}>{lt('learn.nextTopic')}</button>}
        <ShareCard onShare={onShare} />
      </section>
    );
  }

  if (path && lesson) {
    const langTable = wordsTable(getLang());
    const table = langTable[`L.${lesson.id}.s1`] ? langTable : enWords;
    const slides = lessonSlides(lesson.id);
    const story = table[`L.${lesson.id}.story`];

    return (
      <section>
        <button type="button" onClick={() => setLessonId(null)}>‹ {lt('learn.back')}</button>
        <h3>{lt(`L.${lesson.id}.t`)}</h3>
        {!langTable[`L.${lesson.id}.s1`] && <p>{lt('learn.notYet')}</p>}
        {slides.map((slide, index) => (
          <article key={index}>
            <LessonArt path={path.id} step={index} />
            <p>{slide.text}</p>
            {slide.more && <p>{slide.more}</p>}
          </article>
        ))}
        {story && <article><StoryArt /><p>{lt('learn.storyHead')}: {story}</p></article>}
        <button type="button" aria-expanded={revealed} onClick={() => setRevealed(true)}>
          {lt('learn.canNow')}
          {revealed ? `: ${table[`L.${lesson.id}.do`]}` : ` — ${lt('learn.tapReveal')}`}
        </button>
        <p>{lt('learn.check')}</p>
        <button type="button" onClick={() => { void markDone(lesson.id).then(() => setCheer(true)); }}>{lt('learn.check.ok')}</button>
        <button type="button" onClick={() => setRevealed(false)}>{lt('learn.check.again')}</button>
        <button type="button" onClick={() => setLessonId(null)}>{lt('learn.check.rest')}</button>
        <button type="button" aria-pressed={breathe} onClick={() => setBreathe((value) => !value)}>{lt('learn.breathe')}</button>
        {breathe && <Breathing />}
        <ShareCard onShare={onShare} />
      </section>
    );
  }

  if (path) {
    return (
      <section>
        <button type="button" onClick={() => setPathId(null)}>‹ {lt('learn.back')}</button>
        <h2>{lt(`P.${path.id}.t`)}</h2>
        <p>{lt(`P.${path.id}.d`)}</p>
        <ul>
          {path.lessons.map((item, index) => (
            <li key={item.id}>
              <button type="button" onClick={() => setLessonId(item.id)}>
                {done.includes(item.id) ? '✓ ' : ''}{index + 1}. {lt(`L.${item.id}.t`)}
                {' — '}{lt('learn.min', item.minutes)}
              </button>
            </li>
          ))}
        </ul>
        <p>{lt('learn.draft')}</p>
        <ShareCard onShare={onShare} />
      </section>
    );
  }

  return (
    <section>
      <div>
        {(['paths', 'cards', 'safe'] as const).map((item) => (
          <button key={item} type="button" aria-pressed={tab === item} onClick={() => setTab(item)}>{lt(`learn.tab.${item}`)}</button>
        ))}
      </div>
      {tab === 'cards' && quickCards}
      {tab === 'safe' && <SafeSources />}
      <ShareCard onShare={onShare} />
      {tab === 'paths' && (
        <ul>
          {paths.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => setPathId(item.id)}>
                <strong>{lt(`P.${item.id}.t`)}</strong>
                <span> — {lt(`P.${item.id}.d`)}</span>
                {item.audience === 'helper' && <span> — {lt('learn.helperTag')}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
