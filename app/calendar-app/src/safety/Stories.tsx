// What other women did (owner 5 Dec): short stories to read, and a box to share her own. Not an open wall: no replies,
// no messages, nothing shown without review, names and places removed. Demo stories are made up; nothing is sent.
import { useState, type FormEvent } from 'react';
import { t } from '../i18n/t';

export function Stories() {
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const share = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setText(''); // never kept: the demo has no story store
    setNote(t('story.sent'));
  };
  return (
    <>
      <ul className="stories">
        {[1, 2, 3, 4].map((i) => (
          <li key={i} className="card">
            <h3>{t(`story.t${i}`)}</h3>
            <p>{t(`story.s${i}`)}</p>
          </li>
        ))}
      </ul>
      <p className="what">{t('story.madeUp')}</p>
      <h2>{t('story.shareTitle')}</h2>
      <p>{t('story.shareText')}</p>
      <form className="opp-call" onSubmit={share}>
        <label htmlFor="story-in">{t('story.label')}</label>
        <textarea id="story-in" rows={4} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCorrect="off" spellCheck={false} />
        <button type="submit" className="primary">{t('story.send')}</button>
      </form>
      {note && <p role="status">{note}</p>}
    </>
  );
}
