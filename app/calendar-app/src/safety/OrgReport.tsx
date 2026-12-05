// School or workplace report (owner 6 Dec). Her school or employer gives her a code; the report goes only to that
// organisation's inbox (the partner inbox, staff sign in there). No name or phone by default. She keeps the
// reference code and checks replies in "My reports". Demo codes are synthetic.
import { useState } from 'react';
import type { SafetySession, SentReport } from '../../../shared/types';
import { ReportForm, SentConfirm, type OrgTarget } from '../report/ReportScreen';
import { t } from '../i18n/t';

const ORGS: Record<string, OrgTarget> = {
  'SCHOOL-DEMO-01': { partnerId: 'org.school', name: 'Sample college gender office (SYNTHETIC)' },
  'WORK-DEMO-01': { partnerId: 'org.work', name: 'Sample factory safe desk (SYNTHETIC)' },
};
const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

export function OrgReport({ session, onMyReports }: { session: SafetySession; onMyReports(): void }) {
  const [code, setCode] = useState('');
  const [org, setOrg] = useState<OrgTarget | null>(null);
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState<SentReport | null>(null);
  if (sent) return <SentConfirm report={sent} onMyReports={onMyReports} />;
  if (org) return <ReportForm session={session} org={org} onSent={setSent} />;
  return (
    <div>
      <p>{t('org.text')}</p>
      <ul>
        <li>{t('org.p1')}</li>
        <li>{t('org.p2')}</li>
        <li>{t('org.p3')}</li>
        <li className="org-warn"><strong>{t('org.p4')}</strong></li>
      </ul>
      <form className="row" onSubmit={(e) => {
        e.preventDefault();
        const found = ORGS[code.trim().toUpperCase()];
        if (found) { setOrg(found); setMsg(''); } else setMsg(t('org.unknown'));
      }}>
        <label htmlFor="org-code">{t('org.code')}</label>
        <input id="org-code" {...FIELD} value={code} onChange={(e) => setCode(e.target.value)} />
        <button type="submit" className="primary">{t('org.go')}</button>
      </form>
      <p className="msg" role="status">{msg}</p>
      <p className="what">{t('org.demo')}</p>
    </div>
  );
}
