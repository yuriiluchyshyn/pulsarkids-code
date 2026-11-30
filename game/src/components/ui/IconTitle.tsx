import type { ReactNode } from 'react';
import type { FeatureIconId } from '@pulsar/brand/feature-icons';
import { FeatureIcon } from './FeatureIcon';
import styles from './IconTitle.module.css';

/** A title of the cabinet with its drawn icon in place of an emoji. */
export function IconTitle({ icon, children }: { icon: FeatureIconId; children: ReactNode }) {
  return (
    <span className={styles.title}>
      <FeatureIcon id={icon} className={styles.icon} />
      <span>{children}</span>
    </span>
  );
}
