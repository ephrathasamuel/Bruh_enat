// PIN B: the hidden safety space (Phase 3 + 3b). Every screen: one h1, a plain "what" line, Read aloud,
// Quick exit always visible. The URL never changes. Phones only from services.json, verified ones only.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GuidePack, SafetyData, SafetySession, ServiceEntry } from '../../../shared/types';
import { createWalker } from '../../../shared/guide-engine';
import guideJson from '../../../content/guide.json';
import servicesJson from '../../../content/services.json';
import type { BlockStore, VoiceStore } from '../vault/voice';
import { forgetAssist } from '../shell/assist';
import { forgetTheme } from '../shell/theme';
import { ReadAloud } from './ReadAloud';
import { VoiceNotes } from './VoiceNotes';
import { Evidence } from './Evidence';
import { MoneyWork } from './MoneyWork';
import { AreaDirectory } from '../directory/AreaDirectory';
import { MyReports, ReportForm, SentConfirm, SyntheticBanner } from '../report/ReportScreen';
import { IncidentLogScreen } from '../log/IncidentLogScreen';
import { LearnPage } from './learn/LearnPage';
import { SafetyPlanScreen, SendToPerson } from './SafetyPlan';
import { AskAi, Assistant } from './Assistant';
import type { SentReport } from '../../../shared/types';
import { LANGS, t } from '../i18n/t';
import type { Lang } from '../../../shared/types';
import { QuietPin } from './QuietPin';
import { PageTools } from '../ui/PageTools';
import { ChatDock } from './HelpBot';
import { Opportunities } from './Opportunities';
import { Stories } from './Stories';
import { OrgReport } from './OrgReport';
import { VirtualOsc } from './VirtualOsc';
import { toolWords } from '../ui/tool-words';
import { Icon } from '../ui/Icon';

const SERVICES = servicesJson as ServiceEntry[];
const GUIDE = guideJson as GuidePack;
type View = 'home' | 'guide' | 'services' | 'near' | 'online' | 'money' | 'evidence' | 'voice' | 'report' | 'mine' | 'log' | 'learn' | 'plan' | 'ask' | 'quiet' | 'wipe' | 'stories' | 'org' | 'vosc';
/** Screens from other lanes that bring their own h1 (one h1 per screen). */
const OWN_H1: View[] = ['report', 'mine', 'log'];
/** org and vosc show the report form's own h1 once she moves on to sending. */
const TITLE: Record<View, string> = { home: 'safety.title', guide: 'safety.guide', services: 'safety.services', near: 'safety.near', online: 'online.title', money: 'money.title', evidence: 'evidence.title', voice: 'voice.title', report: 'report.title', mine: 'report.mine', log: 'log.title', learn: 'learn.title', plan: 'plan.title', ask: 'chat.title', quiet: 'quiet.title', wipe: 'wipe.title', stories: 'stories.title', org: 'org.title', vosc: 'vosc.title' };
const WHAT: Record<View, string> = { home: 'what.home', guide: 'what.guide', services: 'what.services', near: 'what.near', online: 'what.online', money: 'what.money', evidence: 'what.evidence', voice: 'what.voice', report: 'what.report', mine: 'what.mine', log: 'what.log', learn: 'what.learn', plan: 'what.plan', ask: 'what.ask', quiet: 'what.quiet', wipe: 'wipe.text', stories: 'what.stories', org: 'what.org', vosc: 'what.vosc' };

function Card({ id }: { id: string }) {
  const s = SERVICES.find((x) => x.id === id);
  if (!s) return <p className="card">{t(id)}</p>;
  return (
    <p className="card"><span>{t(s.nameKey)}</span>{' '}
      {s.verified && s.phone ? <a className="call" href={`tel:${s.phone}`}>{t('safety.call')} {s.phone}</a> : <em>{t('safety.notChecked')}</em>}
    </p>
  );
}

interface Props {
  session: SafetySession; voice: VoiceStore; evidence: BlockStore;
  onLock(): void; onQuickExit(): void; onWiped(): void; expectLeave(): void;
  lang: Lang; onLangChange(l: Lang): void;
}

export function SafetySpace({ session, voice, evidence, onLock, onQuickExit, onWiped, expectLeave, lang, onLangChange }: Props) {
  const [data, setData] = useState<SafetyData | null>(null);
  const [view, setView] = useState<View>('home');
  const [sure, setSure] = useState(false);
  const [botOpen, setBotOpen] = useState(false); // chat dock open at the side
  const [sent, setSent] = useState<SentReport | null>(null);
  const walker = useMemo(() => createWalker(GUIDE), []);
  const [node, setNode] = useState(walker.current());
  const h1 = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { void session.read().then(setData); }, [session]);
  useEffect(() => {
    const own = body.current?.querySelector('h1');
    if (own) { own.tabIndex = -1; own.focus(); } else h1.current?.focus();
  }, [view, sent, data === null, data?.welcomed]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!data) return <p role="status">…</p>;

  const go = (v: View) => { setSure(false); setSent(null); setView(v); };
  const exit = (
    <div className="bar-end">
      <PageTools words={toolWords()} lang={lang} langs={LANGS} onLang={onLangChange} />
      <button type="button" className="exit" onClick={onQuickExit}>{t('safety.quickExit')}</button>
    </div>
  );

  if (!data.welcomed) {
    return (
      <section className="screen" aria-labelledby="sp-h">
        <header className="bar"><h1 id="sp-h" ref={h1} tabIndex={-1}>{t('welcome.title')}</h1>{exit}</header>
        <p>{t('welcome.text')}</p><p><strong>{t('welcome.demo')}</strong></p>
        <button type="button" className="primary" onClick={() => { const d = { ...data, welcomed: true }; void session.write(d); setData(d); }}>{t('welcome.ok')}</button>
      </section>
    );
  }

  const tiles: [View, string][] = [['plan', 'plan.title'], ['guide', 'safety.guide'], ['services', 'safety.services'], ['near', 'safety.near'], ['online', 'online.title'], ['money', 'money.title'], ['evidence', 'evidence.title'], ['voice', 'voice.title'], ['report', 'report.title'], ['mine', 'report.mine'], ['vosc', 'vosc.title'], ['org', 'org.title'], ['log', 'log.title'], ['learn', 'learn.title'], ['stories', 'stories.title'], ['ask', 'chat.title'], ['quiet', 'quiet.title'], ['wipe', 'wipe.title']];
  const ICON: Record<string, string> = { plan: 'list', guide: 'question', services: 'phone', near: 'pin', online: 'lock', money: 'coin', evidence: 'camera', voice: 'mic', report: 'send', mine: 'note', log: 'clock', learn: 'bulb', ask: 'chat', stories: 'hands', quiet: 'key', wipe: 'trash', vosc: 'medical', org: 'building' };
  const saveData = async (d: SafetyData) => { await session.write(d); setData(d); };
  return (
    <section className="screen" aria-labelledby="sp-h">
      <header className="bar">
        {OWN_H1.includes(view) ? <span /> : <h1 id="sp-h" ref={h1} tabIndex={-1}>{t(TITLE[view])}</h1>}
        {exit}
      </header>
      <p className="what">{t(WHAT[view])} <ReadAloud text={() => body.current?.innerText ?? ''} /></p>
      <div ref={body}>
        {view === 'home' && (
          <>
            <p>{t('home.welcome')}</p>
            <p className="breathe">{t('home.breathe')}</p>
            <h2>{t('safety.helpNow')}</h2>
            <p>{t('safety.helpNowNote')}</p>
            <Card id="svc.991" /><Card id="svc.907" /><Card id="svc.7711" />
            <SendToPerson plan={data.plan} expectLeave={expectLeave} />
            <Assistant go={(v) => go(v)} label={(v) => t(TITLE[v])} />
            <nav aria-label={t('nav.find')}><ul className="tiles">
              {tiles.map(([v, k]) => <li key={v}><button type="button" className={v === 'wipe' ? 'tile-wipe' : undefined} onClick={() => go(v)}><span className="tile-ic"><Icon name={ICON[v]} /></span>{t(k)}</button></li>)}
            </ul></nav>
            <button type="button" onClick={onLock}>{t('shell.lock')}</button>
          </>
        )}
        {view === 'guide' && (
          <>
            {node.urgent && <><Card id="svc.991" /><Card id="svc.907" /><Card id="svc.7711" /></>}
            <p>{t(node.textKey)}</p>
            {node.choices.map((c, i) => <button key={c.labelKey} type="button" className="choice" onClick={() => setNode(walker.choose(i))}>{t(c.labelKey)}</button>)}
            {node.cards.filter((c) => !(node.urgent && (c === 'svc.991' || c === 'svc.7711'))).map((c) => <Card key={c} id={c} />)}
            {walker.path().length > 1 && <button type="button" onClick={() => setNode(walker.back())}>{t('safety.back')}</button>}
          </>
        )}
        {view === 'services' && SERVICES.map((s) => <Card key={s.id} id={s.id} />)}
        {view === 'online' && (
          <>
            <p><strong>{t('online.notFault')}</strong></p>
            <p>{t('online.unsafe')}</p><Card id="svc.991" /><Card id="svc.7711" />
            <h2>{t('online.steps')}</h2>
            <ol>{[1, 2, 3, 4, 5, 6].map((i) => <li key={i}>{t(`online.s${i}`)}</li>)}</ol>
            <p>{t('online.law')}</p><Card id="svc.ewla" />
          </>
        )}
        {view === 'near' && <div onClickCapture={(e) => { if ((e.target as Element).closest('button')?.textContent?.includes(t('dir.useLocation'))) expectLeave(); }}><AreaDirectory /></div>}
        {view === 'money' && <><MoneyWork Card={Card} /><Opportunities /></>}
        {view === 'stories' && <Stories />}
        {view === 'org' && <OrgReport session={session} onMyReports={() => go('mine')} />}
        {view === 'vosc' && <VirtualOsc session={session} onMyReports={() => go('mine')} />}
        {view === 'evidence' && <Evidence session={session} data={data} onData={saveData} expectLeave={expectLeave} blocks={evidence} />}
        {view === 'report' && (sent ? <SentConfirm report={sent} onMyReports={() => go('mine')} />
          : <><SyntheticBanner /><ReportForm session={session} onSent={(r) => { setSent(r); void session.read().then(setData); }} /></>)}
        {view === 'mine' && <MyReports session={session} onNewReport={() => go('report')} />}
        {view === 'log' && <IncidentLogScreen session={session} />}
        {view === 'learn' && <LearnPage session={session} quickCards={<><Card id="svc.991" /><Card id="svc.7711" /></>} />}
        {view === 'plan' && <SafetyPlanScreen session={session} data={data} onData={saveData} expectLeave={expectLeave} />}
        {view === 'ask' && <AskAi Card={Card} expectLeave={expectLeave} />}
        {view === 'voice' && <VoiceNotes session={session} voice={voice} data={data} onData={setData} expectLeave={expectLeave} />}
        {view === 'quiet' && <QuietPin session={session} />}
        {view === 'wipe' && (sure ? (
          <div role="alertdialog" aria-labelledby="wipe-q">
            <p id="wipe-q"><strong>{t('wipe.confirm')}</strong></p>
            <div className="row">
              <button type="button" onClick={() => setSure(false)}>{t('wipe.cancel')}</button>
              <button type="button" className="danger" onClick={() => void session.deleteAll().then(() => { forgetAssist(); forgetTheme(); onWiped(); })}>{t('wipe.yes')}</button>
            </div>
          </div>
        ) : <button type="button" className="danger" onClick={() => setSure(true)}>{t('wipe.button')}</button>)}
      </div>
      {view !== 'ask' && (
        <ChatDock open={botOpen} onOpen={() => setBotOpen(true)} onClose={() => setBotOpen(false)} onFull={() => { setBotOpen(false); go('ask'); }}>
          <AskAi Card={Card} expectLeave={expectLeave} />
        </ChatDock>
      )}
      {view !== 'home' && <button type="button" className="home" onClick={() => go('home')}>{t('home.title')}</button>}
    </section>
  );
}
