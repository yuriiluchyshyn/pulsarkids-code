import type { GameViewProps } from '@/core/game/kernel/types';
import type { TemplatePayload } from '@/core/game/templates/types';
import { BlocksHint } from './BlocksHint';
import { ClueHint } from './ClueHint';
import { CountingTowers } from './CountingTowers';
import { GroupsHint } from './GroupsHint';
import { SharePie } from './SharePie';
import styles from './TemplateHelper.module.css';

/**
 * Does this task bring something to count or a picture of its clues? (The
 * shell opens the helper panel only then.) A help told as a script —
 * `payload.help` — is the shell's own business (`components/hints`).
 */
export function hasHelper(task: { payload: unknown }): boolean {
  const payload = task.payload as Partial<TemplatePayload> | null;
  return Boolean(payload?.counting || payload?.clue);
}

/**
 * Zero-Aggression scaffolding (PRD §5) for any template task that carries a
 * `counting` model (sensory tap-to-count cubes or rows of dots) or a `clue`
 * picture of what the story told. Never says "wrong" — it is an invitation to
 * count it out or to look again.
 */
export function TemplateHelper({ task }: GameViewProps) {
  const { counting, clue } = task.payload as TemplatePayload;
  if (clue) {
    return (
      <div className={styles.helper}>
        <ClueHint clue={clue} />
      </div>
    );
  }
  if (!counting) return null;
  return (
    <div className={styles.helper}>
      {counting.kind === 'groups' ? (
        <GroupsHint rows={counting.rows} cols={counting.cols} />
      ) : counting.kind === 'blocks' ? (
        <BlocksHint rows={counting.rows} each={counting.each} caption={counting.caption} />
      ) : counting.kind === 'share' ? (
        <SharePie total={counting.total} parts={counting.parts} />
      ) : (
        <CountingTowers count={counting.count} parts={counting.parts} crossed={counting.crossed} />
      )}
    </div>
  );
}
