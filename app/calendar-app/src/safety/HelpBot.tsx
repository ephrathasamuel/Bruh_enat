import { useEffect, useRef, type ReactNode } from 'react';
import { t } from '../i18n/t';

// Round "Need help?" robot in her space (owner 5 Dec). Opens the computer helper (ask view). Never on the calendar,
// so the cover stays plain. The robot is drawn here, no image file, no network.
export function HelpBot({ onOpen }: { onOpen(): void }) {
  return (
    <button type="button" className="help-bot" onClick={onOpen} aria-label={t('bot.label')}>
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle cx="32" cy="32" r="31" fill="#FFFFFF" />
        <line x1="32" y1="8" x2="32" y2="15" stroke="#1F6F6B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="7" r="3.5" fill="#D9A21B" />
        <rect x="13" y="15" width="38" height="31" rx="11" fill="#1F6F6B" />
        <rect x="8" y="25" width="5" height="11" rx="2.5" fill="#1F6F6B" />
        <rect x="51" y="25" width="5" height="11" rx="2.5" fill="#1F6F6B" />
        <circle cx="24" cy="29" r="5" fill="#FFFFFF" /><circle cx="40" cy="29" r="5" fill="#FFFFFF" />
        <circle cx="25" cy="29.5" r="2.4" fill="#12181A" /><circle cx="41" cy="29.5" r="2.4" fill="#12181A" />
        <path d="M24 38.5q8 5 16 0" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M18 50h28v6a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5z" fill="#D9A21B" />
      </svg>
      <span className="help-bot-word">{t('bot.label')}</span>
    </button>
  );
}

// Chat dock (owner 5 Dec, like the support bubble on exchange sites): the robot opens a panel at the side of the page with
// the helper inside, so she can ask while she reads. Minimise keeps the conversation; lock and quick exit end it with
// the rest of her space. Not a modal: the page behind stays usable. Esc minimises.
export function ChatDock({ open, onOpen, onClose, onFull, children }: {
  open: boolean; onOpen(): void; onClose(): void; onFull(): void; children: ReactNode;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (open) title.current?.focus(); }, [open]);
  return (
    <>
      {!open && <HelpBot onOpen={onOpen} />}
      <aside className="chat-dock" hidden={!open} aria-labelledby="chat-dock-title"
        onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
        <header className="chat-dock-head">
          <h2 id="chat-dock-title" tabIndex={-1} ref={title}>{t('chat.title')}</h2>
          <button type="button" className="chat-dock-btn" onClick={onFull}>{t('bot.full')}</button>
          <button type="button" className="chat-dock-btn" onClick={onClose} aria-label={t('bot.minimise')}>
            <span aria-hidden="true">▾</span>
          </button>
        </header>
        <div className="chat-dock-body">{children}</div>
      </aside>
    </>
  );
}
