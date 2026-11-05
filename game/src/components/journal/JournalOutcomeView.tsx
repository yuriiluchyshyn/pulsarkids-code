import type { EntrySummary, JournalOutcome } from '@/core/game/journal/types';
import { JournalPicture } from './JournalPicture';
import styles from './Journal.module.css';

/** What a day was like and what it means: the headline, the things to wear, the notes. */
export function JournalOutcomeView({ outcome, summary, title }: { outcome: JournalOutcome; summary: EntrySummary; title?: string }) {
  return (
    <div className={styles.outcome}>
      <div className={styles.outcomeDay}>
        <span className={styles.outcomeIcons}>
          {summary.icons.map((icon, i) => (
            <JournalPicture key={`${icon}-${i}`} icon={icon} className={styles.outcomeIcon} />
          ))}
        </span>
        {summary.value && (
          <span className={styles.temp} style={{ background: summary.value.color }}>
            {summary.value.text}
          </span>
        )}
        {summary.time && <span className={styles.outcomeTime}>🕰️ {summary.time}</span>}
      </div>
      {outcome.headline && <p className={styles.headline}>{outcome.headline}</p>}
      <h3 className={styles.outcomeTitle}>{title ?? outcome.title}</h3>
      <ul className={styles.items}>
        {outcome.lines.map((line) => (
          <li key={line.text} className={styles.item}>
            <JournalPicture icon={line.icon} className={styles.itemPicture} />
            <span className={styles.itemText}>
              <strong>{line.text}</strong>
              {line.why && <small>{line.why}</small>}
            </span>
          </li>
        ))}
      </ul>
      {outcome.notes.length > 0 && (
        <ul className={styles.notes}>
          {outcome.notes.map((note) => (
            <li key={note.text} className={styles.noteLine}>
              <JournalPicture icon={note.icon} className={styles.notePicture} />
              <span>{note.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
