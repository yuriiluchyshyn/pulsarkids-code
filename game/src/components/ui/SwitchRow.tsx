import type { FeatureIconId } from '@pulsar/brand/feature-icons';
import { FeatureIcon } from './FeatureIcon';
import styles from './SwitchRow.module.css';

/** A setting of two states, as one button: its icon, its words (they say which state it is), the switch at the right. */
export function SwitchRow({ icon, off = icon, label, text, on, disabled, onToggle }: {
  icon: FeatureIconId;
  /** The icon of the state «off». */
  off?: FeatureIconId;
  /** The setting's name, for a screen reader. */
  label: string;
  text: string;
  on: boolean;
  disabled?: boolean;
  onToggle: (on: boolean) => void;
}) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={styles.toggle} onClick={() => onToggle(!on)}>
      <FeatureIcon id={on ? icon : off} className={styles.icon} />
      <span className={styles.word}>{text}</span>
      <span className={styles.track} aria-hidden>
        <span className={styles.knob} />
      </span>
    </button>
  );
}
