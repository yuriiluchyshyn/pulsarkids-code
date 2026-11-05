import type { CSSProperties } from 'react';
import { dayOf, daysNewestFirst } from '@/core/game/journal/journal';
import type { Journal, JournalGame } from '@/core/game/journal/types';
import type { LangCode } from '@/core/language';
import { useT } from '@/core/translator';
import { JournalPicture } from './JournalPicture';
import styles from './Journal.module.css';

interface Props {
  game: JournalGame;
  journal: Journal;
  lang: LangCode;
  today: string;
  streak: number;
  onOpen: (day: string) => void;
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
export function JournalHistory({ game, journal, lang, today, streak, onOpen }: Props) {
  const t = useT();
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
      <ul className={styles.days}>
        {days.map((day) => {
          const summary = game.summary(journal[day], lang);
          return (
            <li key={day}>
              <button type="button" className={styles.day} onClick={() => onOpen(day)}>
                <span className={styles.dayName}>{day === today ? t('journal.today') : dayName(day, lang)}</span>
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
            </li>
          );
        })}
      </ul>
    </section>
  );
}
