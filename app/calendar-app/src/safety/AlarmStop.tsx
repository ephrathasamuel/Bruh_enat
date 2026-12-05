// Full screen Stop for the loud sound (no PIN needed). The sound is made on the phone (Web Audio), no files.
import { useEffect, useRef, useState } from 'react';
import { ALARM_EVENT } from './alarm';
import { t } from '../i18n/t';

export function AlarmStop() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const timer = useRef(0);
  const btn = useRef<HTMLButtonElement>(null);
  const stop = () => { clearInterval(timer.current); void ctx.current?.close(); ctx.current = null; setOn(false); };
  useEffect(() => {
    const start = () => {
      if (ctx.current) return;
      const c = new AudioContext(); ctx.current = c;
      const o = c.createOscillator(); const g = c.createGain();
      o.type = 'square'; g.gain.value = 1; o.connect(g).connect(c.destination); o.start();
      let up = true;
      timer.current = window.setInterval(() => { o.frequency.setTargetAtTime(up ? 1400 : 700, c.currentTime, 0.05); up = !up; }, 350);
      setOn(true);
    };
    window.addEventListener(ALARM_EVENT, start);
    return () => { window.removeEventListener(ALARM_EVENT, start); stop(); };
  }, []);
  useEffect(() => { if (on) btn.current?.focus(); }, [on]);
  if (!on) return null;
  return (
    <div className="alarm" role="alertdialog" aria-labelledby="alarm-h" aria-modal="true">
      <h1 id="alarm-h">{t('alarm.title')}</h1>
      <button ref={btn} type="button" className="primary big" onClick={stop}>{t('alarm.stop')}</button>
    </div>
  );
}
