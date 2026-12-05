// What the Quiet PIN (B2) opens: an ordinary diary she prepared. Entries can be added, edited and deleted.
import { useEffect, useRef, useState } from 'react';
import type { DecoyData, DecoySession } from '../../../shared/types';
import { EditableList, type Row } from '../ui/EditableList';
import { newId } from '../shell/id';
import { t } from '../i18n/t';

export function DiaryScreen({ session, onExit }: { session: DecoySession; onExit(): void }) {
  const [data, setData] = useState<DecoyData | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { void session.read().then(setData); }, [session]);
  useEffect(() => { if (data) h1.current?.focus(); }, [data === null]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!data) return <p role="status">…</p>;
  const save = (rows: Row[]) => {
    const old = new Map(data.diary.map((d) => [d.id, d.at]));
    const next: DecoyData = { ...data, diary: rows.map((r) => ({ id: r.id, text: r.text, at: old.get(r.id) ?? Date.now() })) };
    setData(next);
    void session.write(next);
  };
  return (
    <section className="screen" aria-labelledby="diary-h">
      <header className="bar">
        <h1 id="diary-h" ref={h1} tabIndex={-1}>{t('diary.title')}</h1>
        <button type="button" onClick={onExit}>{t('cover.close')}</button>
      </header>
      <EditableList rows={data.diary} newKey="diary.new" emptyKey="diary.empty" onChange={save} onNew={(text) => ({ id: newId(), text })} />
    </section>
  );
}
