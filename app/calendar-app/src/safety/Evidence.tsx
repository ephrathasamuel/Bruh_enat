// Evidence photos and screenshots (owner, 5 Dec). Kept only on this phone, encrypted in fixed size blocks.
// Each photo is redrawn on the phone before saving: smaller, and the hidden data (place, time, phone model) is gone.
// Honest: the original stays in her gallery; we say so. Nothing is uploaded.
import { useEffect, useState } from 'react';
import type { EvidenceItem } from '../../../shared/types';
import type { SafetyScreenProps } from './screen-props';
import { EVIDENCE_BYTES, newVoiceKey, type BlockStore } from '../vault/voice';
import { newId } from '../shell/id';
import { t } from '../i18n/t';

const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

/** Redraws the image as JPEG, max 1600 px, smaller until it fits a block. No EXIF survives a canvas. */
async function shrink(file: File): Promise<Uint8Array | null> {
  const bmp = await createImageBitmap(file);
  for (const [side, q] of [[1600, 0.8], [1280, 0.7], [1024, 0.6], [800, 0.55]] as const) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', q));
    if (blob && blob.size < EVIDENCE_BYTES - 1024) return new Uint8Array(await blob.arrayBuffer());
  }
  return null;
}

export function Evidence({ data, onData, expectLeave, blocks }: SafetyScreenProps & { blocks: BlockStore }) {
  const [msg, setMsg] = useState('');
  const [note, setNote] = useState('');
  const [view, setView] = useState<{ id: string; url: string } | null>(null);
  useEffect(() => () => { if (view) URL.revokeObjectURL(view.url); }, [view]);
  const items = data.evidence?.items ?? [];

  const add = async (file: File | undefined) => {
    if (!file) return;
    const block = blocks.freeBlock(items.map((i) => i.block));
    if (block < 0) { setMsg(t('evidence.full')); return; }
    setMsg(t('evidence.saving'));
    try {
      const bytes = await shrink(file);
      if (!bytes) { setMsg(t('evidence.tooBig')); return; }
      const key = data.evidence?.key ?? newVoiceKey();
      await blocks.save(key, block, bytes);
      const item: EvidenceItem = { id: newId(), at: Date.now(), block, mime: 'image/jpeg', note: note.trim() };
      await onData({ ...data, evidence: { key, items: [...items, item] } });
      setNote(''); setMsg(t('evidence.saved'));
    } catch { setMsg(t('evidence.failed')); }
  };
  const show = async (i: EvidenceItem) => {
    const bytes = await blocks.load(data.evidence!.key, i.block);
    if (view) URL.revokeObjectURL(view.url);
    setView({ id: i.id, url: URL.createObjectURL(new Blob([bytes], { type: i.mime })) });
  };
  const remove = async (i: EvidenceItem) => {
    await blocks.clear(i.block);
    setView(null);
    await onData({ ...data, evidence: { key: data.evidence!.key, items: items.filter((x) => x.id !== i.id) } });
  };

  return (
    <>
      <p>{t('evidence.gallery')}</p>
      <label htmlFor="ev-note">{t('evidence.note')}</label>
      <input id="ev-note" {...FIELD} value={note} onChange={(e) => setNote(e.target.value)} />
      <label className="filebtn">
        {t('evidence.add')}
        <input type="file" accept="image/*" className="sr" onClick={() => expectLeave()}
          onChange={(e) => { void add(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <p role="status">{msg}</p>
      {items.length === 0 ? <p>{t('evidence.empty')}</p> : (
        <ul>{items.map((i, n) => (
          <li key={i.id}>
            <span>{t('evidence.item', { n: n + 1, date: new Date(i.at).toLocaleDateString() })}{i.note ? `: ${i.note}` : ''}</span>
            <span className="acts">
              <button type="button" onClick={() => void show(i)}>{t('evidence.view')}</button>
              <button type="button" onClick={() => void remove(i)}>{t('evidence.delete')}</button>
            </span>
            {view?.id === i.id && <img className="evimg" src={view.url} alt={i.note || t('evidence.item', { n: n + 1, date: '' })} />}
          </li>))}
        </ul>
      )}
    </>
  );
}
