import { useState } from 'react';
import type { SafetySession } from '../../../shared/types';
import { validPin } from '../shell/second-pin';
import { t } from '../i18n/t';

// Quiet PIN (B2): typed on the PIN pad it opens a plain diary and, at the same moment, wipes her space.
// For when someone forces her to open the app. Uses session.setDuress (vault slot C).
export function QuietPin({ session }: { session: SafetySession }) {
  const [one, setOne] = useState('');
  const [two, setTwo] = useState('');
  const [msg, setMsg] = useState('');
  const save = async () => {
    if (!validPin('B', one)) { setMsg(t('quiet.bad')); return; }
    if (one !== two) { setMsg(t('quiet.differ')); return; }
    await session.setDuress(one);
    setOne(''); setTwo(''); setMsg(t('quiet.saved'));
  };
  const remove = async () => { await session.setDuress(null); setMsg(t('quiet.removed')); };
  return (
    <div>
      <p>{t('quiet.text')}</p>
      <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <div className="field">
          <label htmlFor="qp-1">{t('quiet.new')}</label>
          <input id="qp-1" type="password" inputMode="numeric" autoComplete="off" autoCorrect="off" spellCheck={false} value={one} onChange={(e) => setOne(e.target.value.replace(/\D/g, ''))} />
        </div>
        <div className="field">
          <label htmlFor="qp-2">{t('quiet.again')}</label>
          <input id="qp-2" type="password" inputMode="numeric" autoComplete="off" autoCorrect="off" spellCheck={false} value={two} onChange={(e) => setTwo(e.target.value.replace(/\D/g, ''))} />
        </div>
        <div className="row">
          <button type="submit" className="primary">{t('quiet.save')}</button>
          <button type="button" onClick={() => void remove()}>{t('quiet.remove')}</button>
        </div>
      </form>
      <p className="msg" role="status">{msg}</p>
    </div>
  );
}
