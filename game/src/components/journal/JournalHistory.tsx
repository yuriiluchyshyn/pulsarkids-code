import { ArtIcon } from '@/components/art/ArtIcon';
import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { dayOf, daysNewestFirst } from '@/core/game/journal/journal';
import type { Journal, JournalGame } from '@/core/game/journal/types';
import type { LangCode } from '@/core/language';
import { useT } from '@/core/translator';
import { cn } from '@/core/utils/cn';
import { JournalPicture } from './JournalPicture';
import styles from './Journal.module.css';

interface Props {
  game: JournalGame;
  journal: Journal;
  lang: LangCode;
  today: string;
  streak: number;
  onOpen: (day: string) => void;
  /** A day swiped away and its «delete» pressed. */
  onDelete?: (day: string) => void;
}

/** How far a row slides open: the width of its «delete» button. */
const SWIPE_OPEN = 112; // = `.swipeDelete` width
/** How far a finger moves before the row decides it is a swipe (not a tap, not a scroll). */
const SWIPE_SLOP = 8;

/**
 * A row that slides to the left under the finger (or the mouse) and shows «delete» behind it.
 * Up and down still scroll the page; a tap on an open row only closes it.
 */
function SwipeRow({ open, onOpenChange, onDelete, deleteLabel, children }: { open: boolean; onOpenChange: (open: boolean) => void; onDelete: () => void; deleteLabel: string; children: ReactNode }) {
  const t = useT();
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef<{ x: number; y: number; base: number; swiping: boolean } | null>(null);
  const swiped = useRef(false);
  const offset = drag ?? (open ? -SWIPE_OPEN : 0);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, base: open ? -SWIPE_OPEN : 0, swiping: false };
    swiped.current = false;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.swiping) {
      if (Math.abs(dy) > SWIPE_SLOP && Math.abs(dy) > Math.abs(dx)) {
        start.current = null; // a scroll of the page
        return;
      }
      if (Math.abs(dx) <= SWIPE_SLOP) return;
      s.swiping = true;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDrag(Math.min(0, Math.max(-SWIPE_OPEN * 1.4, s.base + dx)));
  };
  const up = () => {
    const s = start.current;
    start.current = null;
    if (!s?.swiping) return;
    onOpenChange(offset < -SWIPE_OPEN / 2);
    setDrag(null);
  };
  // A swipe ends with a click on the row: it must not open the day. Neither does a tap on an open row.
  const click = (e: MouseEvent<HTMLDivElement>) => {
    if (!swiped.current && !open) return;
    e.preventDefault();
    e.stopPropagation();
    if (!swiped.current) onOpenChange(false);
    swiped.current = false;
  };

  return (
    <div className={styles.swipeRow}>
      <div className={styles.swipeContent} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={click}>
        {children}
      </div>
      {/* «Delete» comes in from the right over the row, which stays put: the day's name stays in sight. */}
      <button
        type="button"
        className={cn(styles.swipeDelete, drag !== null && styles.swiping)}
        style={{ transform: `translateX(${SWIPE_OPEN + Math.max(offset, -SWIPE_OPEN)}px)`, visibility: offset < 0 ? 'visible' : 'hidden' }}
        tabIndex={open ? 0 : -1}
        aria-label={deleteLabel}
        onClick={onDelete}
      >
        <span className="emoji" aria-hidden>
          <ArtIcon id="trash" />
        </span>
        {t('journal.delete')}
      </button>
    </div>
  );
}

/** «чт, 5 листопада» — a day as the language names it. */
export const dayName = (day: string, lang: LangCode): string =>
  new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'long' }).format(dayOf(day));

/** The bars of the last days: up from the zero line when warm, down when below it. */
function Chart({ game, journal, lang }: { game: JournalGame; journal: Journal; lang: LangCode }) {
  const t = useT();
  const points = game.chart?.(journal) ?? [];
  if (points.length < 2) return null;
  const top = Math.max(0, ...points.map((p) => p.value));
  const bottom = Math.min(0, ...points.map((p) => p.value));
  const span = Math.max(1, top - bottom);
  const zero = (top / span) * 100;
  return (
    <figure className={styles.chart}>
      <figcaption>{t('journal.chart')}</figcaption>
      <div className={styles.bars} style={{ '--zero': `${zero}%` } as CSSProperties}>
        {points.map((p) => {
          const size = (Math.abs(p.value) / span) * 100;
          return (
            <span
              key={p.day}
              className={styles.bar}
              title={dayName(p.day, lang)}
              style={{ height: `${Math.max(2, size)}%`, top: p.value >= 0 ? `${zero - size}%` : `${zero}%`, background: p.color } as CSSProperties}
            />
          );
        })}
      </div>
    </figure>
  );
}

/** The days noted so far: a few numbers, the chart of the last days, and the list (newest first). */
export function JournalHistory({ game, journal, lang, today, streak, onOpen, onDelete }: Props) {
  const t = useT();
  // One row open at a time: swiping another closes the one before.
  const [swiped, setSwiped] = useState<string | null>(null);
  const days = daysNewestFirst(journal);
  const stats = game.stats?.(journal, lang) ?? [];
  if (days.length === 0) return null;
  return (
    <section className={styles.history}>
      <h2 className={styles.historyTitle}>{t('journal.history')}</h2>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>📅 {days.length}</span>
          <span className={styles.statLabel}>{t('journal.observed')}</span>
        </div>
        {streak > 1 && (
          <div className={styles.stat}>
            <span className={styles.statValue}>🔥 {streak}</span>
            <span className={styles.statLabel}>{t('journal.streak')}</span>
          </div>
        )}
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <span className={styles.statValue}>
              <JournalPicture icon={stat.icon} className={styles.statPicture} />
              <span style={stat.color ? { color: stat.color } : undefined}>{stat.value}</span>
            </span>
            <span className={styles.statLabel}>{stat.label}</span>
          </div>
        ))}
      </div>
      <Chart game={game} journal={journal} lang={lang} />
      {onDelete && <p className={styles.swipeHint}>{t('journal.swipeHint')}</p>}
      <ul className={styles.days}>
        {days.map((day) => {
          const summary = game.summary(journal[day], lang);
          const name = day === today ? t('journal.today') : dayName(day, lang);
          const row = (
            <button type="button" className={styles.day} onClick={() => onOpen(day)}>
              <span className={styles.dayName}>{name}</span>
              {summary.time && <span className={styles.dayTime}>{summary.time}</span>}
              <span className={styles.dayIcons}>
                {summary.icons.map((icon, i) => (
                  <JournalPicture key={`${icon}-${i}`} icon={icon} className={styles.dayIcon} />
                ))}
              </span>
              {summary.value && (
                <span className={styles.temp} style={{ background: summary.value.color }}>
                  {summary.value.text}
                </span>
              )}
            </button>
          );
          return (
            <li key={day}>
              {onDelete ? (
                <SwipeRow
                  open={swiped === day}
                  onOpenChange={(open) => setSwiped(open ? day : swiped === day ? null : swiped)}
                  onDelete={() => {
                    setSwiped(null);
                    onDelete(day);
                  }}
                  deleteLabel={t('journal.deleteOf', { day: name })}
                >
                  {row}
                </SwipeRow>
              ) : (
                row
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
