// Virtual One Stop Centre for her (owner 6 Dec, round 4 idea E). One private session with the team she picks:
// health, someone to talk to, legal help, safety; police only if she asks. From a health post tablet or from home
// (sound only, end at once). She tells her story once. Nothing is recorded. Demo: the request is a private report
// to the sample centre, whose staff see it on their One Stop Centre board; no real call is made.
import { useState } from 'react';
import type { NeedArea, SafetySession, SentReport } from '../../../shared/types';
import { ReportForm, SentConfirm } from '../report/ReportScreen';
import { Icon } from '../ui/Icon';
import { t } from '../i18n/t';

const TEAM: Array<[NeedArea, string, string]> = [
  ['health', 'osc.health', 'medical'], ['psychosocial', 'osc.talk', 'counselling'],
  ['legal', 'osc.legal', 'legal'], ['safety', 'osc.safety', 'safety'],
];

export function VirtualOsc({ session, onMyReports }: { session: SafetySession; onMyReports(): void }) {
  const [team, setTeam] = useState<NeedArea[]>(['health', 'psychosocial']);
  const [where, setWhere] = useState<'post' | 'home'>('post');
  const [step, setStep] = useState<'plan' | 'send'>('plan');
  const [sent, setSent] = useState<SentReport | null>(null);
  if (sent) return <><SentConfirm report={sent} onMyReports={onMyReports} /><p>{t('osc.after')}</p></>;
  if (step === 'send') return <ReportForm session={session} onSent={setSent} org={{ partnerId: 'demo.osc', name: t('osc.centre'), needs: team }} />;
  const toggle = (n: NeedArea) => setTeam((xs) => (xs.includes(n) ? xs.filter((x) => x !== n) : [...xs, n]));
  return (
    <div>
      <p>{t('osc.text')}</p>
      <h2 className="section-title" id="osc-team">{t('osc.who')}</h2>
      <ul className="tiles" aria-labelledby="osc-team">
        {TEAM.map(([n, k, ic]) => (
          <li key={n}><button type="button" aria-pressed={team.includes(n)} onClick={() => toggle(n)}>
            <span className="tile-ic"><Icon name={team.includes(n) ? 'check' : ic} /></span>{t(k)}
          </button></li>
        ))}
      </ul>
      <p className="what">{t('osc.police')}</p>
      <h2 className="section-title" id="osc-where">{t('osc.where')}</h2>
      <div className="row" role="radiogroup" aria-labelledby="osc-where">
        <label className="check"><input type="radio" name="osc-where" checked={where === 'post'} onChange={() => setWhere('post')} />{t('osc.post')}</label>
        <label className="check"><input type="radio" name="osc-where" checked={where === 'home'} onChange={() => setWhere('home')} />{t('osc.home')}</label>
      </div>
      {where === 'home' && <p className="card">{t('osc.homeCheck')}</p>}
      <ul>
        <li>{t('osc.once')}</li>
        <li>{t('osc.noRecord')}</li>
        <li>{t('osc.end')}</li>
      </ul>
      <button type="button" className="primary" disabled={team.length === 0} onClick={() => setStep('send')}>{t('osc.request')}</button>
      <p className="what">{t('osc.demo')}</p>
    </div>
  );
}
