import { useState } from 'react';
import type { DecoyData, SafetySession } from '../../../shared/types';
import { validPin } from '../shell/second-pin';
import { EditableList, type Row } from '../ui/EditableList';
import { newId } from '../shell/id';
import { t } from '../i18n/t';

// Quiet PIN (B2): typed on the PIN pad it opens a plain diary and, at the same moment, wipes her space.
// For when someone forces her to open the app. Uses session.setDuress (vault slot C).
// Owner 6 Dec: the diary that opens is shown here, so she sees it and fills it before she saves the PIN.
// It is saved inside slot C together with the PIN (it can only be read with that PIN), so it is set here each time.
const sample = (): Row[] => [1, 2, 3].map((i) => ({ id: newId(), text: t(`diary.sample.${i}`) }));

export function QuietPin({ session }: { session: SafetySession }) {
  const [one, setOne] = useState('');
  const [two, setTwo] = useState('');
  const [msg, setMsg] = useState('');
  const [diary, setDiary] = useState<Row[]>(sample);
  const save = async () => {
    if (!validPin('B', one)) { setMsg(t('quiet.bad')); return; }
    if (one !== two) { setMsg(t('quiet.differ')); return; }
    const now = Date.now();
    const data: DecoyData = { version: 1, diary: diary.map((r, i) => ({ id: r.id, text: r.text, at: now - (diary.length - i) * 86_400_000 })) };
    await session.setDuress(one, data);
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
      </form>
      <h2 className="section-title">{t('quiet.preview')}</h2>
      <p>{t('quiet.previewText')}</p>
      <div className="decoy-preview" aria-label={t('diary.title')} role="group">
        <p className="decoy-preview-title">{t('diary.title')}</p>
        <EditableList rows={diary} newKey="diary.new" emptyKey="diary.empty" onChange={setDiary} onNew={(text) => ({ id: newId(), text })} />
      </div>
      <div className="row">
        <button type="button" className="primary" onClick={() => void save()}>{t('quiet.save')}</button>
        <button type="button" onClick={() => void remove()}>{t('quiet.remove')}</button>
      </div>
      <p className="msg" role="status">{msg}</p>
    </div>
  );
}
