// One tap on "My notes" (owner 6 Dec): ordinary notes anyone may see. Nothing hidden here and no hidden door,
// so a curious person who taps "My notes" finds a normal notes page, not a PIN pad.
import { useEffect, useRef } from 'react';
import { EditableList, type Row } from '../ui/EditableList';
import { newId } from '../shell/id';
import { t } from '../i18n/t';

export function PlainNotes({ rows, onChange, onExit }: { rows: Row[]; onChange(rows: Row[]): void; onExit(): void }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);
  return (
    <section className="screen" aria-labelledby="plain-h">
      <header className="bar">
        <h1 id="plain-h" ref={h1} tabIndex={-1}>{t('plain.title')}</h1>
        <button type="button" onClick={onExit}>{t('plain.back')}</button>
      </header>
      <EditableList rows={rows} newKey="plain.new" emptyKey="plain.empty" onChange={onChange} onNew={(text) => ({ id: newId(), text })} />
    </section>
  );
}
