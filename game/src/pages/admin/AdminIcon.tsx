/** The line icons of the admin panel: one stroke, the colour of the text around them. */
export type AdminIconId = 'tools' | 'users' | 'letter' | 'mail' | 'sheet' | 'link' | 'gift' | 'chart' | 'gear' | 'speech' | 'globe' | 'plans' | 'game' | 'queue' | 'refresh' | 'exit' | 'tag' | 'save' | 'lock' | 'power' | 'trash' | 'card' | 'down';

const PATHS: Record<AdminIconId, string> = {
  tools: 'M14.5 6.5a4 4 0 0 0 5 5L21 13a6 6 0 0 1-7.6-.6L6 20a2 2 0 0 1-3-3l7.6-7.4A6 6 0 0 1 10 2l1.5 1.5ZM4 4l5 5',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.5c2.2.8 3.5 2.8 3.5 5.5',
  letter: 'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM8 9.5h8M8 13h5',
  mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM3.5 7l8.5 6 8.5-6',
  sheet: 'M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3v5h5M9 13h6M9 17h6',
  link: 'M10 14a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7L12 17.7',
  gift: 'M4 11h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM3 7h18v4H3ZM12 7v14M12 7C9 7 7.5 5.8 7.5 4.5S9 2.5 10 3.5 12 7 12 7ZM12 7c3 0 4.5-1.2 4.5-2.5S15 2.5 14 3.5 12 7 12 7Z',
  chart: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6',
  gear: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM19 12l2-1.2-2-3.6-2.3.8-2-1.2L14.3 4H9.7l-.4 2.8-2 1.2L5 7.2l-2 3.6L5 12l-2 1.2 2 3.6 2.3-.8 2 1.2.4 2.8h4.6l.4-2.8 2-1.2 2.3.8 2-3.6Z',
  speech: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4ZM15.5 9.5a3.6 3.6 0 0 1 0 5M18 7a7 7 0 0 1 0 10',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3Z',
  plans: 'M12 3l9 4.5-9 4.5-9-4.5ZM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5',
  game: 'M7 8h10a4.5 4.5 0 0 1 4.4 5.5l-.6 2.7a2.5 2.5 0 0 1-4.3 1.1L14.5 15h-5l-2 2.3a2.5 2.5 0 0 1-4.3-1.1l-.6-2.7A4.5 4.5 0 0 1 7 8ZM8 10.5v3M6.5 12h3M16 12h.01',
  queue: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2',
  refresh: 'M20 5v5h-5M4 19v-5h5M19.5 10a8 8 0 0 0-14-3M4.5 14a8 8 0 0 0 14 3',
  exit: 'M14 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8M10 12h11M17.5 8.5L21 12l-3.5 3.5',
  tag: 'M3.5 4.5v7l9 9 8-8-9-9h-7a1 1 0 0 0-1 1ZM8 8h.01',
  save: 'M5 12.5l4.5 4.5L19 7.5',
  lock: 'M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  power: 'M12 3v9M7 6.3a8 8 0 1 0 10 0',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  card: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM3 10h18M7 15h4',
  down: 'M6 9l6 6 6-6',
};

export function AdminIcon({ id }: { id: AdminIconId }) {
  return (
    <svg viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d={PATHS[id]} />
    </svg>
  );
}
