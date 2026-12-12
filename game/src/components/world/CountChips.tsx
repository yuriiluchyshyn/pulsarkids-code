import type { ReactNode } from 'react';
import { ArtIcon, ArtifactIcon } from '@/components/art/ArtIcon';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useSound } from '@/core/audio/useSound';
import { cn } from '@/core/utils/cn';
import { useT } from '@/core/translator';
import type { World } from '@/core/child/world/useWorld';
import { useTell } from './useTell';
import styles from './CountChips.module.css';

/** What a count is of: each has its picture and its own little motion (as on the hub). */
export type CountKind = 'artifacts' | 'keys' | 'residents' | 'gifts';

export interface CountChip {
  kind: CountKind;
  value: number;
  /** For screen readers. */
  label: string;
  /** Tapped: read out what it is (and play the tap). */
  onTap: () => void;
  /** A picture of its own instead of the kind's (the planet's gift). */
  icon?: ReactNode;
}

const MOVE: Record<CountKind, string> = { keys: styles.spin, artifacts: styles.hop, residents: styles.wave, gifts: styles.hop };

/** A glass capsule with a dark chip for each count — the hub's counters, used in the header of «Мій світ» and beside each of its sections. */
export function CountChips({ chips, className }: { chips: CountChip[]; className?: string }) {
  const theme = useActiveTheme();
  const { play } = useSound();
  const icon = (c: CountChip) =>
    c.icon ?? (c.kind === 'artifacts' ? <ArtifactIcon artifact={theme.artifact} /> : c.kind === 'keys' ? <ArtIcon id="key" /> : <ArtIcon id="resident" />);
  return (
    <div className={cn(styles.capsule, className)}>
      {chips.map((c) => (
        <button
          key={c.kind}
          type="button"
          className={styles.count}
          aria-label={c.label}
          onClick={() => {
            play('tap');
            c.onTap();
          }}
        >
          <span className={styles.chip}>
            <span className={cn(styles.icon, MOVE[c.kind])} aria-hidden>
              {icon(c)}
            </span>
            <span className={styles.value}>{c.value}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** The counts of «Мій світ» as chips: each one reads out, when tapped, what it is and where it comes from. */
export function useWorldChips(world: World) {
  const t = useT();
  const { tell } = useTell(world.planet);
  const living = world.residents.here.length;
  return {
    keys: { kind: 'keys', value: world.keys, label: t('world.keys.label', { count: world.keys }), onTap: () => tell((vt) => vt('world.keys.about', { count: world.keys })) },
    artifacts: { kind: 'artifacts', value: world.balance, label: t('world.purse', { balance: world.balance }), onTap: () => tell((vt) => vt('world.purse', { balance: world.balance })) },
    residents: { kind: 'residents', value: living, label: `${t('world.residents.title')}: ${living}`, onTap: () => tell((vt) => vt('world.residents.hint')) },
  } satisfies Record<string, CountChip>;
}
