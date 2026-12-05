// Voice notes (owner, 5 Dec): recorded and kept on this phone only, encrypted in fixed size blocks.
import { useEffect, useRef, useState } from 'react';
import type { SafetyData, SafetySession, VoiceNote } from '../../../shared/types';
import type { VoiceStore } from '../vault/voice';
import { newVoiceKey } from '../vault/voice';
import { startRecording, type Recording } from '../shell/recorder';
import { newId } from '../shell/id';
import { t } from '../i18n/t';

export function VoiceNotes({ session, voice, data, onData, expectLeave }:
  { session: SafetySession; voice: VoiceStore; data: SafetyData; onData(d: SafetyData): void; expectLeave(): void }) {
  const [rec, setRec] = useState<Recording | null>(null);
  const [msg, setMsg] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const recRef = useRef<Recording | null>(null);
  recRef.current = rec;
  useEffect(() => () => { recRef.current?.cancel(); }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const notes = data.voice?.notes ?? [];

  const save = async (next: SafetyData) => { await session.write(next); onData(next); };
  const start = async () => {
    const block = voice.freeBlock(notes.map((n) => n.block));
    if (block < 0) { setMsg(t('voice.full')); return; }
    try {
      expectLeave(); // the microphone question can take focus once
      const r = await startRecording(() => void finish(r));
      setRec(r); setMsg(t('voice.recording'));
    } catch { setMsg(t('voice.noMic')); }
  };
  const finish = async (r: Recording | null = rec) => {
    if (!r) return;
    setRec(null);
    const got = await r.stop();
    if (!got) { setMsg(t('voice.noMic')); return; }
    const key = data.voice?.key ?? newVoiceKey();
    const block = voice.freeBlock(notes.map((n) => n.block));
    await voice.save(key, block, got.audio);
    const note: VoiceNote = { id: newId(), at: Date.now(), block, ms: got.ms, mime: got.mime };
    await save({ ...data, voice: { key, notes: [...notes, note] } });
    setMsg(t('voice.saved'));
  };
  const play = async (n: VoiceNote) => {
    const audio = await voice.load(data.voice!.key, n.block);
    if (url) URL.revokeObjectURL(url);
    setUrl(URL.createObjectURL(new Blob([audio], { type: n.mime })));
  };
  const remove = async (n: VoiceNote) => {
    await voice.clear(n.block);
    await save({ ...data, voice: { key: data.voice!.key, notes: notes.filter((x) => x.id !== n.id) } });
    setUrl(null);
  };

  return (
    <>
      <button type="button" className="primary" onClick={() => (rec ? void finish() : void start())}>{rec ? t('voice.stop') : t('voice.record')}</button>
      <p role="status">{msg}</p>
      {url && <audio controls autoPlay src={url} />}
      {notes.length === 0 ? <p>{t('voice.empty')}</p> : (
        <ul>{notes.map((n, i) => (
          <li key={n.id}><span>{t('voice.item', { n: i + 1, s: Math.round(n.ms / 1000) })}</span>
            <span className="acts">
              <button type="button" onClick={() => void play(n)}>{t('voice.play')}</button>
              <button type="button" onClick={() => void remove(n)}>{t('voice.delete')}</button>
            </span></li>))}
        </ul>
      )}
    </>
  );
}
