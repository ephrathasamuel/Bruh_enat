import { useState } from 'react';
import { t } from '../../i18n/t';

export type ShareTarget = 'help' | 'counsellor' | 'chat';

export function ShareCard({ onShare }: { onShare?: (target: ShareTarget) => void }) {
  const [open, setOpen] = useState(false);
  if (!onShare) return null;

  if (!open) {
    return (
      <div className="learn-share">
        <button type="button" className="btn btn-secondary wide" onClick={() => setOpen(true)}>
          {t('share.button')}
        </button>
      </div>
    );
  }

  return (
    <section className="learn-share card" aria-label={t('share.button')}>
      <h3>{t('share.button')}</h3>
      <p className="muted-text">{t('share.text')}</p>
      <div className="learn-share-list">
        <button type="button" className="btn btn-primary wide" onClick={() => onShare('help')}>
          {t('safety.helpNow')} (7711)
        </button>
        <button type="button" className="btn btn-secondary wide" onClick={() => onShare('counsellor')}>
          {t('share.counsellor')}
        </button>
        <button type="button" className="btn btn-secondary wide" onClick={() => onShare('chat')}>
          {t('bot.title')}
        </button>
        <button type="button" className="learn-share-not-now" onClick={() => setOpen(false)}>
          {t('share.notNow')}
        </button>
      </div>
    </section>
  );
}
