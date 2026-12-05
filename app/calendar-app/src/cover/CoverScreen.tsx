// PIN A: the shopping list she can show anyone. Hidden: 2 s press on the title creates PIN B (once);
// PIN B typed in the add box opens the safety space after 6 s without typing. Only the wait opens it:
// Add or Enter with a number does nothing (owner 6 Dec), so the number is never saved in the list.
import { useEffect, useRef, useState } from 'react';
import type { CoverData, CoverScreenProps } from '../../../shared/types';
import { EditableList, type Row } from '../ui/EditableList';
import { newId } from '../shell/id';
import { t } from '../i18n/t';

export function CoverScreen({ session, onExit, onTitleLongPress, onSecretTry }: CoverScreenProps) {
  const [data, setData] = useState<CoverData | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const press = useRef(0);
  const door = useRef(0);
  useEffect(() => { void session.read().then(setData); }, [session]);
  useEffect(() => { if (data) h1.current?.focus(); }, [data === null]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(press.current); clearTimeout(door.current); }, []);
  if (!data) return <p role="status">…</p>;

  const save = (items: Row[]) => {
    const next: CoverData = { ...data, items: items.map((r) => ({ id: r.id, text: r.text, done: !!r.done })) };
    setData(next);
    void session.write(next);
  };
  const typing = (v: string) => {
    clearTimeout(door.current);
    if (onSecretTry && /^\d{4,12}$/.test(v.trim())) door.current = window.setTimeout(() => { void onSecretTry(v.trim()); }, 6000);
  };
  const down = () => { clearTimeout(press.current); if (onTitleLongPress) press.current = window.setTimeout(onTitleLongPress, 2000); };
  const up = () => clearTimeout(press.current);

  return (
    <section className="screen" aria-labelledby="cover-h">
      <header className="bar">
        <h1 id="cover-h" ref={h1} tabIndex={-1} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
          onContextMenu={(e) => e.preventDefault()}>{t('cover.title')}</h1>
        <button type="button" onClick={onExit}>{t('cover.close')}</button>
      </header>
      <EditableList rows={data.items} newKey="cover.new" emptyKey="cover.empty" checkable onChange={save}
        onNew={(text) => ({ id: newId(), text, done: false })} onTyping={typing}
        holdAdd={(v) => /^\d{4,12}$/.test(v)} />
    </section>
  );
}
