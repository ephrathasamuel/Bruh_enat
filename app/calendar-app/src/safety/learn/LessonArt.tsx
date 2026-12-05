// Learn page pictures (4 Dec upgrade). Bundled SVG only: no images loaded, no network, no people being hurt.
// One calm scene per path; `step` (0..3) changes small details so every screen looks a little different:
// the sun rises and a sprout grows one leaf per screen, so moving forward feels like growing.

const WARM = 'var(--art-warm)';
const LEAF = 'var(--art-leaf)';
const INK = 'var(--accent)'; // this build's main colour (there is no --primary here)

function Sprout({ x, leaves }: { x: number; leaves: number }) {
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill={LEAF}>
      <path d={`M${x} 118 V${96 - leaves * 6}`} fill="none" />
      {Array.from({ length: leaves }, (_, i) => {
        const y = 108 - i * 9;
        return i % 2 === 0
          ? <path key={i} d={`M${x} ${y} q10 -10 18 -4 q-8 8 -18 4z`} />
          : <path key={i} d={`M${x} ${y} q-10 -10 -18 -4 q8 8 18 4z`} />;
      })}
    </g>
  );
}

function Scene({ path }: { path: string }) {
  const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (path) {
    case 'a': // a window opening onto light
      return (
        <g {...s} fill="var(--surface)">
          <rect x="88" y="34" width="64" height="72" rx="6" />
          <path d="M120 34 V106 M88 70 H152" fill="none" />
          <path d="M80 106 H160" fill="none" />
        </g>
      );
    case 'b': // an open book with a leaf
      return (
        <g {...s}>
          <path d="M120 58 C104 50 86 50 72 56 V104 C86 98 104 98 120 106 C136 98 154 98 168 104 V56 C154 50 136 50 120 58 Z" fill="var(--surface)" />
          <path d="M120 58 V106" fill="none" />
          <path d="M84 70 H108 M84 80 H108 M132 70 H156 M132 80 H150" fill="none" strokeWidth="2" />
          <path d="M140 40 q14 -10 22 2 q-12 10 -22 -2z" fill={LEAF} strokeWidth="2" />
        </g>
      );
    case 'c': // a heart holding a leaf
      return (
        <g {...s}>
          <path d="M120 110 C92 90 76 76 76 60 C76 46 88 38 100 40 C110 42 116 48 120 54 C124 48 130 42 140 40 C152 38 164 46 164 60 C164 76 148 90 120 110 Z" fill="var(--surface)" />
          <path d="M108 80 q12 -22 28 -16 q-10 20 -28 16z" fill={LEAF} strokeWidth="2" />
        </g>
      );
    case 'd': // a small house and a path to its door
      return (
        <g {...s}>
          <path d="M84 70 L120 42 L156 70" fill="none" />
          <rect x="90" y="68" width="60" height="44" fill="var(--surface)" />
          <rect x="112" y="86" width="16" height="26" fill={WARM} strokeWidth="2" />
          <path d="M120 112 C118 122 104 126 96 132 M128 112 C130 122 140 126 148 132" fill="none" strokeWidth="2" />
        </g>
      );
    case 'e': // a plant growing from a small stack of coins
      return (
        <g {...s}>
          {[0, 1, 2].map((i) => <ellipse key={i} cx="120" cy={110 - i * 8} rx="22" ry="6" fill={WARM} strokeWidth="2" />)}
          <path d="M120 88 V58" fill="none" />
          <path d="M120 70 q-18 -14 -26 -4 q12 12 26 4z M120 62 q18 -14 26 -4 q-12 12 -26 4z" fill={LEAF} strokeWidth="2" />
        </g>
      );
    case 'f': // a big bird and a small bird on a branch
      return (
        <g {...s}>
          <path d="M70 100 C100 94 140 94 172 100" fill="none" />
          <path d="M96 96 C92 80 100 66 114 68 C122 70 126 78 124 86 C122 94 112 98 96 96 Z" fill="var(--surface)" />
          <path d="M136 96 C134 88 138 80 146 81 C152 82 154 88 152 92 C150 96 144 97 136 96 Z" fill="var(--surface)" />
          <circle cx="116" cy="76" r="1.8" fill={INK} /><circle cx="148" cy="86" r="1.4" fill={INK} />
          <path d="M124 76 l7 2 l-7 3 M154 87 l5 1 l-5 2" fill={WARM} strokeWidth="1.5" />
        </g>
      );
    default: // g: two cups of coffee, sharing time
      return (
        <g {...s}>
          <path d="M82 80 H114 V100 C114 108 108 112 98 112 C88 112 82 108 82 100 Z" fill="var(--surface)" />
          <path d="M126 80 H158 V100 C158 108 152 112 142 112 C132 112 126 108 126 100 Z" fill="var(--surface)" />
          <path d="M94 70 c-4 -6 4 -10 0 -16 M146 70 c-4 -6 4 -10 0 -16" fill="none" strokeWidth="2" opacity="0.7" />
          <path d="M72 116 H168" fill="none" />
        </g>
      );
  }
}

export type Pose = 'think' | 'calm' | 'hope' | 'talk';
/** Owner 5 Dec: women with an afro, braids, and one with a hijab. */
export type Look = 'afro' | 'braids' | 'hijab';
const SKIN = '#8A5A3C';
const HAIR = '#2B1D16';
// One look per learning path; exactly one path shows a woman in a hijab.
const LOOK_BY_PATH: Record<string, Look> = { a: 'afro', b: 'braids', c: 'hijab', d: 'afro', e: 'braids', f: 'afro', g: 'braids' };

/** A calm, simple woman (no face details that could look hurt). Pose shows the feeling of the slide. */
function Woman({ x, pose, look = 'afro', scarf = 'var(--art-warm)', flip = false }: { x: number; pose: Pose; look?: Look; scarf?: string; flip?: boolean }) {
  const f = flip ? -1 : 1;
  const ink = { stroke: INK, strokeWidth: 2, strokeLinecap: 'round' as const, fill: 'none' };
  const arm = { stroke: SKIN, strokeWidth: 4.5, strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <path d={`M${x - 20} 132 Q${x - 17} 94 ${x} 90 Q${x + 17} 94 ${x + 20} 132 Z`} fill={INK} opacity="0.88" />
      {look === 'hijab' && <path d={`M${x - 15} 96 Q${x - 17} 58 ${x} 56 Q${x + 17} 58 ${x + 15} 96 Q${x} 102 ${x - 15} 96 Z`} fill={scarf} />}
      {look === 'afro' && <g fill={HAIR}>
        <circle cx={x} cy={68} r={16} />
        {[-14, -7, 0, 7, 14].map((dx) => <circle key={dx} cx={x + dx} cy={56 + Math.abs(dx) / 2.2} r={6} />)}
      </g>}
      {look === 'braids' && <g fill={HAIR}>
        {[-1, 1].map((side) => [76, 82, 88, 94].map((y) => <ellipse key={`${side}${y}`} cx={x + 10 * side} cy={y} rx={2.4} ry={3.3} />))}
        {[-1, 1].map((side) => <circle key={`b${side}`} cx={x + 10 * side} cy={99.5} r={2.2} fill={WARM} />)}
      </g>}
      {look !== 'hijab' && <rect x={x - 3} y={80} width={6} height={11} rx={2} fill={SKIN} />}
      <circle cx={x} cy={73} r={9.5} fill={SKIN} />
      {look === 'braids' && <path d={`M${x - 10.5} 74 Q${x - 11} 60 ${x} 59.5 Q${x + 11} 60 ${x + 10.5} 74 Q${x + 6} 66 ${x} 66 Q${x - 6} 66 ${x - 10.5} 74 Z`} fill={HAIR} />}
      {look === 'afro' && <path d={`M${x - 9} 70 Q${x - 6} 63 ${x} 63.5 Q${x + 6} 63 ${x + 9} 70 Q${x + 4} 66 ${x} 66 Q${x - 4} 66 ${x - 9} 70 Z`} fill={HAIR} />}
      {pose === 'calm' && <path d={`M${x - 5} 72 q2 2 4 0 M${x + 1} 72 q2 2 4 0`} {...ink} strokeWidth={1.5} />}
      {pose === 'think' && <><circle cx={x - 2} cy={71} r={1.3} fill={INK} /><circle cx={x + 4} cy={71} r={1.3} fill={INK} /></>}
      {(pose === 'hope' || pose === 'talk') && <><circle cx={x - 3} cy={72} r={1.3} fill={INK} /><circle cx={x + 3} cy={72} r={1.3} fill={INK} /></>}
      <path d={pose === 'think' ? `M${x - 2} 78 h4` : `M${x - 3.5} 77 q3.5 3 7 0`} {...ink} strokeWidth={1.5} />
      {pose === 'think' && <path d={`M${x + 12} 104 Q${x + 14} 90 ${x + 6} 81`} {...arm} />}
      {pose === 'calm' && <path d={`M${x - 12} 106 Q${x - 4} 100 ${x + 2} 104 M${x + 12} 106 Q${x + 4} 100 ${x - 2} 104`} {...arm} />}
      {pose === 'hope' && <path d={`M${x - 12} 100 L${x - 24} 84 M${x + 12} 100 L${x + 24} 84`} {...arm} />}
      {pose === 'talk' && <path d={`M${x + 12} 102 Q${x + 22} 98 ${x + 26} 90`} {...arm} />}
      {pose === 'think' && <g opacity="0.7"><circle cx={x + 16 * f} cy={56} r={2} fill={INK} /><circle cx={x + 22 * f} cy={48} r={3} fill={INK} /></g>}
      {pose === 'hope' && <path d={`M${x} 44 v-6 M${x - 10} 48 l-4 -4 M${x + 10} 48 l4 -4`} {...ink} stroke={WARM} strokeWidth={2.5} />}
    </g>
  );
}

const POSES: Pose[] = ['think', 'talk', 'calm', 'hope']; // hope last, nearest to 'You can now'

/** The story card picture: two women sitting together over coffee. */
export function StoryArt() {
  return (
    <svg className="ui-art" viewBox="0 0 240 140" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="240" height="140" rx="16" fill="var(--soft)" />
      <path d="M0 122 C60 114 180 114 240 122 V140 H0 Z" fill={LEAF} opacity="0.35" />
      <Woman x={78} pose="talk" look="afro" />
      <Woman x={162} pose="talk" look="braids" flip />
      <g stroke={INK} strokeWidth="2" fill="var(--surface)">
        <path d="M108 112 h10 v6 q-5 4 -10 0 z M122 112 h10 v6 q-5 4 -10 0 z" />
      </g>
      <path d="M113 106 c-2 -3 2 -5 0 -8 M127 106 c-2 -3 2 -5 0 -8" stroke={INK} strokeWidth="1.5" fill="none" opacity="0.6" />
    </svg>
  );
}

/** The lesson picture. Decorative: the text on screen says everything, so screen readers skip it. */
export function LessonArt({ path, step }: { path: string; step: number }) {
  const sunY = 44 - step * 6;
  return (
    <svg className="ui-art" viewBox="0 0 240 140" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="240" height="140" rx="16" fill="var(--soft)" />
      <circle cx="214" cy={sunY} r="12" fill={WARM} opacity="0.9" />
      <path d="M0 122 C60 114 180 114 240 122 V140 H0 Z" fill={LEAF} opacity="0.35" />
      <g transform="translate(22 0)"><Scene path={path} /></g>
      <Woman x={44} pose={POSES[step % POSES.length]} look={LOOK_BY_PATH[path] ?? 'afro'} />
      <Sprout x={222} leaves={Math.min(step + 1, 4)} />
    </svg>
  );
}

/** Picture for the gentle check choices. */
export function ChoiceArt({ kind }: { kind: 'sun' | 'seed' | 'moon' }) {
  return (
    <svg className="ui-choice-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {kind === 'sun' && (
        <g stroke={WARM} strokeWidth="3" strokeLinecap="round">
          <circle cx="24" cy="24" r="9" fill={WARM} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M24 6 V10" transform={`rotate(${a} 24 24)`} />
          ))}
        </g>
      )}
      {kind === 'seed' && (
        <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill={LEAF}>
          <path d="M24 40 V22" fill="none" />
          <path d="M24 28 q-12 -12 -16 -2 q8 8 16 2z M24 24 q12 -12 16 -2 q-8 8 -16 2z" />
          <path d="M14 40 H34" fill="none" />
        </g>
      )}
      {kind === 'moon' && (
        <path d="M30 8 A16 16 0 1 0 40 32 A13 13 0 1 1 30 8 Z" fill={INK} opacity="0.85" />
      )}
    </svg>
  );
}

/** A flower that opens, shown when a lesson is finished. */
export function BloomArt({ full }: { full: boolean }) {
  return (
    <svg className="ui-bloom" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <path d="M60 112 V66" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M60 92 q-20 -14 -28 -2 q12 12 28 2z" fill={LEAF} stroke={INK} strokeWidth="2" />
      <g className="ui-bloom-petals">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="60" cy="38" rx="9" ry="16" fill={full ? WARM : LEAF} stroke={INK} strokeWidth="1.5"
            transform={`rotate(${a} 60 54)`} />
        ))}
        <circle cx="60" cy="54" r="9" fill={full ? 'var(--surface)' : WARM} stroke={INK} strokeWidth="2" />
      </g>
    </svg>
  );
}
