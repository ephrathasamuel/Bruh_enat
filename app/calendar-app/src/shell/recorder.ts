// Records one voice note on the phone (MediaRecorder). Nothing is uploaded. Low bitrate so 60 s fits one
// voice block (src/vault/voice.ts). Stops by itself at the limit; stop() ends it early; cancel() keeps nothing
// (used on lock and quick exit).
import { VOICE_BYTES, VOICE_MAX_MS } from '../vault/voice';

export interface Recording {
  stop(): Promise<{ audio: Uint8Array; mime: string; ms: number } | null>;
  cancel(): void;
}

/** Asks for the microphone only after her tap. Throws 'no-mic' when the phone cannot record. */
export async function startRecording(onLimit?: () => void): Promise<Recording> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('no-mic');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mime = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
  const rec = new MediaRecorder(stream, { mimeType: mime || undefined, audioBitsPerSecond: 24_000 });
  const parts: Blob[] = [];
  let size = 0;
  let keep = true;
  const began = performance.now();
  const release = () => stream.getTracks().forEach((t) => t.stop()); // the mic light goes off
  const done = new Promise<void>((r) => { rec.onstop = () => { release(); r(); }; });
  rec.ondataavailable = (e) => {
    parts.push(e.data);
    size += e.data.size;
    if (size > VOICE_BYTES - 16 * 1024 && rec.state === 'recording') { rec.stop(); onLimit?.(); }
  };
  rec.start(1000);
  const timer = setTimeout(() => { if (rec.state === 'recording') { rec.stop(); onLimit?.(); } }, VOICE_MAX_MS);

  return {
    async stop() {
      clearTimeout(timer);
      if (rec.state === 'recording') rec.stop();
      await done;
      if (!keep) return null;
      const audio = new Uint8Array(await new Blob(parts).arrayBuffer());
      parts.length = 0;
      if (audio.length > VOICE_BYTES - 4) return null;
      return { audio, mime: rec.mimeType || mime, ms: Math.round(performance.now() - began) };
    },
    cancel() {
      keep = false;
      clearTimeout(timer);
      parts.length = 0;
      if (rec.state === 'recording') rec.stop(); else release();
    },
  };
}
