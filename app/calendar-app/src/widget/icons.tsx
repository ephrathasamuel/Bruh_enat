// Small bundled line pictures for the Learn widget. Decorative only (the text next to them says the same).
import type { ReactElement } from 'react';

const PATHS: Record<string, ReactElement> = {
  home: (<><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v10h13V10" /><path d="M10 20v-5h4v5" /></>),
  pot: (<><path d="M4 10h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" /><path d="M2 10h20" /><path d="M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3" /></>),
  people: (<><circle cx="8" cy="8" r="3" /><circle cx="16.5" cy="9" r="2.5" /><path d="M2.5 20a5.5 5.5 0 0 1 11 0" /><path d="M13.5 15.2A4.5 4.5 0 0 1 21 18.5" /></>),
  list: (<><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M8.5 8.5h7M8.5 12.5h7M8.5 16.5h4" /></>),
  chat: (<><path d="M4 5h16v10H10l-4 4v-4H4z" /><path d="M8 9.5h8M8 12h5" /></>),
  ear: (<><path d="M7 9a5 5 0 0 1 10 0c0 3-3 3.5-3 6.5a3 3 0 0 1-5.5 1.6" /><path d="M10 10a2 2 0 0 1 4 0" /></>),
  leaf: (<><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" /><path d="M5 19 13 11" /></>),
  star: (<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z" />),
  heart: (<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  hands: (<><path d="M3 13.5 7.5 9l4 1.5 2.5-1.5 7 4.5" /><path d="M7.5 9 12 16a1.6 1.6 0 0 0 2.6-1.8L12 10.5" /><path d="M3 13.5 9 19.5M21 13.5 15.5 18.5" /></>),
  book: (<><path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" /><path d="M12 6.5V20" /></>),
  coin: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5" /></>),
  wallet: (<><rect x="3.5" y="6.5" width="17" height="12" rx="2" /><path d="M15 11.5h5.5v3H15a1.5 1.5 0 0 1 0-3z" /><path d="M6 6.5 15 3.5l1 3" /></>),
  eye: (<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></>),
  lock: (<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>),
  hand: (<><path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11V5a1.5 1.5 0 0 1 3 0v6V6.5a1.5 1.5 0 0 1 3 0V14a6.5 6.5 0 0 1-12.5 2.5L3 13a1.5 1.5 0 0 1 2.6-1.5L8 14" /></>),
  cup: (<><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16" /><path d="M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3" /></>),
  basket: (<><path d="M3 10h18l-2 10H5z" /><path d="M8 10 11 4M16 10 13 4" /><path d="M9 14v3M12 14v3M15 14v3" /></>),
  phone: (<><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M11 18.5h2" /></>),
};

export function Pic({ name, className }: { name: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[name] ?? PATHS.star}
    </svg>
  );
}

export const PIC_NAMES = Object.keys(PATHS);
