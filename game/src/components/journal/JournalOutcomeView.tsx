import type { EntrySummary, JournalOutcome } from '@/core/game/journal/types';
import { cn } from '@/core/utils/cn';
import { JournalPicture } from './JournalPicture';
import styles from './Journal.module.css';

/** One sentence of a thing to wear and why: «Шапка. Щоб не змерзли голова й вуха». */
const sentence = (text: string, why?: string) => [text, why].filter(Boolean).map((part) => (/[.!?…]$/.test(part!) ? part : `${part}.`)).join(' ');

/**
 * What a day was like and what it means: the headline, the things to wear, the notes.
 * With `onSay`, every part is a button that reads that part alone — a child who
 * cannot read yet taps «шапка» and hears why to wear it.
 */
export function JournalOutcomeView({ outcome, summary, title, onSay }: { outcome: JournalOutcome; summary: EntrySummary; title?: string; onSay?: (text: string) => void }) {
  const sayable = (text: string, className?: string) =>
    onSay
      ? {
          role: 'button' as const,
          tabIndex: 0,
          'data-no-read': true,
          className: cn(className, styles.sayable),
          onClick: () => onSay(text),
          onKeyDown: (e: { key: string }) => {
            if (e.key === 'Enter' || e.key === ' ') onSay(text);
          },
        }
      : { className };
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
      {outcome.headline && (
        <p {...sayable(outcome.headline, styles.headline)}>{outcome.headline}</p>
      )}
      <h3 {...sayable(title ?? outcome.title, styles.outcomeTitle)}>
        {title ?? outcome.title}
      </h3>
      <ul className={styles.items}>
        {outcome.lines.map((line) => (
          <li key={line.text} {...sayable(sentence(line.text, line.why), styles.item)}>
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
            <li key={note.text} {...sayable(note.text, styles.noteLine)}>
              <JournalPicture icon={note.icon} className={styles.notePicture} />
              <span>{note.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
