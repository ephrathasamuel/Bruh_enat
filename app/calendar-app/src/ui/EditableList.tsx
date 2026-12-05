// One editable list for the cover and the diary (rule 18): add, edit (same id, new text), delete, survives reopen.
import { useState } from 'react';
import { t } from '../i18n/t';

export interface Row { id: string; text: string; done?: boolean }
const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

interface Props {
  rows: Row[];
  newKey: string;
  emptyKey: string;
  checkable?: boolean;
  onChange(rows: Row[]): void;
  onNew(text: string): Row;
  /** Every change of the add box (the cover's hidden door listens here). */
  onTyping?(text: string): void;
  /** Before adding: true means the text was used (the hidden door opened), so it is never saved. */
  beforeAdd?(text: string): Promise<boolean>;
}

export function EditableList({ rows, newKey, emptyKey, checkable, onChange, onNew, onTyping, beforeAdd }: Props) {
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const add = async () => {
    const v = text.trim();
    if (!v) return;
    setText('');
    onTyping?.('');
    if (beforeAdd && (await beforeAdd(v))) return;
    onChange([...rows, onNew(v)]);
  };
  const save = (id: string) => { const v = draft.trim(); if (v) onChange(rows.map((r) => (r.id === id ? { ...r, text: v } : r))); setEditing(null); };
  return (
    <>
      {rows.length === 0 ? <p>{t(emptyKey)}</p> : (
        <ul className="list">
          {rows.map((r) => (
            <li key={r.id}>
              {editing === r.id ? (
                <form className="row" onSubmit={(e) => { e.preventDefault(); save(r.id); }}>
                  <label htmlFor={`ed-${r.id}`} className="sr">{t('cover.editing', { item: r.text })}</label>
                  <input id={`ed-${r.id}`} {...FIELD} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <button type="submit">{t('cover.save')}</button>
                </form>
              ) : (
                <>
                  {checkable ? (
                    <label className="check"><input type="checkbox" checked={!!r.done}
                      onChange={() => onChange(rows.map((x) => (x.id === r.id ? { ...x, done: !x.done } : x)))} />
                      <span className={r.done ? 'done' : undefined}>{r.text}</span></label>
                  ) : <span>{r.text}</span>}
                  <span className="acts">
                    <button type="button" onClick={() => { setEditing(r.id); setDraft(r.text); }} aria-label={`${t('cover.edit')}: ${r.text}`}>{t('cover.edit')}</button>
                    <button type="button" onClick={() => onChange(rows.filter((x) => x.id !== r.id))} aria-label={`${t('cover.delete')}: ${r.text}`}>{t('cover.delete')}</button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <form className="row" onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <label htmlFor="new-in" className="sr">{t(newKey)}</label>
        <input id="new-in" {...FIELD} value={text} placeholder={t(newKey)} onChange={(e) => { setText(e.target.value); onTyping?.(e.target.value); }} />
        <button type="submit">{t('cover.add')}</button>
      </form>
    </>
  );
}
