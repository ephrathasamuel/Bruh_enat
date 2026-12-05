// Bundled line icons (no icon font, no network). 24 px grid, stroke follows the text colour.
// Concrete objects first (phone, house, cross), as low literacy research advises; always shown with a word.
const P: Record<string, string> = {
  home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z',
  pin: 'M12 21s-6-6-6-11a6 6 0 0112 0c0 5-6 11-6 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',
  medical: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10zM12 9v5M9.5 11.5h5',
  counselling: 'M4 5h11v8H9l-4 3v-3H4zM15 9h5v8h-1v3l-4-3h-4v-2',
  legal: 'M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 005 0zM19 8l-2.5 6a3 3 0 005 0z',
  shelter: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  hotline: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z',
  building: 'M4 20h16M6 20V9l6-4 6 4v11M9 12h1M14 12h1M9 16h1M14 16h1',
  safety: 'M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z',
  walk: 'M13 4a1.5 1.5 0 110 .1M10 21l2-6 3 3v3M9 12l2-4 4 2 2 3M11 8l-3 1-1 3',
  speaker: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11',
  question: 'M9.5 9a2.5 2.5 0 115 .5c0 1.5-2.5 2-2.5 3.5M12 17v.5M12 21a9 9 0 110-18 9 9 0 010 18z',
  note: 'M5 4h10l4 4v12H5zM15 4v4h4M8 12h8M8 16h6',
  send: 'M4 12l16-8-6 16-2.5-6.5z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5',
  key: 'M14 10a4 4 0 10-3.5 4L4 20.5V22h3v-2h2v-2h2l1.5-1.5A4 4 0 0014 10z',
  clock: 'M12 21a9 9 0 110-18 9 9 0 010 18zM12 7v5l3 2',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  chevron: 'M9 5l7 7-7 7',
  coin: 'M12 21a9 9 0 110-18 9 9 0 010 18zM14.5 9a2.5 2 0 00-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.9 2.5 2-1 2-2.5 2a2.5 2 0 01-2.5-1.5M12 6v1.5M12 16.5V18',
  child: 'M12 7a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8 21l1-7-2-3 3-2h4l3 2-2 3 1 7M10 14h4',
  hands: 'M4 13l4-4 3 2 3-3 6 5M4 13l5 5h5l6-5M9 9l3-3 3 2',
  play: 'M7 4v16l13-8z',
  check: 'M5 12l5 5 9-10',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16a3 3 0 100-6 3 3 0 000 6z',
  mic: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4M9 21h6',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  chat: 'M4 5h16v11H9l-5 4z',
  globe: 'M12 21a9 9 0 110-18 9 9 0 010 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  // Picture PIN keys (for women who do not read numbers): ten objects she knows from home.
  sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  cup: 'M5 8h11v6a5 5 0 01-5 5H10a5 5 0 01-5-5zM16 10h2a2 2 0 010 4h-2M8 3v2M11 3v2',
  tree: 'M12 3l6 8h-3l4 5H5l4-5H6zM12 16v5',
  cow: 'M6 9c-2 0-3-2-3-3 2 0 3 1 3 1M18 9c2 0 3-2 3-3-2 0-3 1-3 1M6 8h12v7a4 4 0 01-4 4h-4a4 4 0 01-4-4zM10 16h.5M13.5 16h.5M9 12h.5M14.5 12h.5',
  fish: 'M3 12c3-5 10-6 14 0-4 6-11 5-14 0zM17 12l4-3v6zM8 11h.5',
  flower: 'M12 9a3 3 0 100-6 3 3 0 000 6zM12 9v12M12 15c-3 0-5-2-5-4 3 0 5 2 5 4zM12 13c3 0 5-2 5-4-3 0-5 2-5 4z',
  bird: 'M4 13c3 0 5-3 8-3 3 0 4 2 8 0-1 4-4 7-8 7s-7-2-8-4zM9 10l-2-5 5 4M16 9.5h.5',
  hand: 'M8 13V5.5a1.5 1.5 0 013 0V11M11 11V4.5a1.5 1.5 0 013 0V11M14 11V6a1.5 1.5 0 013 0v7c0 4-2.5 8-6.5 8-3 0-4.5-2-6-4.5L3 13.5a1.5 1.5 0 012.5-1.5L8 14',
};

export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={P[name] ?? P.question} />
    </svg>
  );
}

