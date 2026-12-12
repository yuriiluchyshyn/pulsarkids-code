import { useT } from '@/core/translator';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackButton } from '@/components/ui/BackButton';
import styles from './SubPageHeader.module.css';

interface SubPageHeaderProps {
  title: string;
  /** An emoji, or a drawn icon (`FeatureIcon`) — drawn ones are preferred. */
  icon: ReactNode;
  /** Where the back arrow goes. `null` hides it entirely (e.g. parent portal). */
  backTo?: string | null;
  /** What the back arrow does instead of going to `backTo` (a page's own earlier step). */
  onBack?: () => void;
  /** The arrow's words for a screen reader, when «Назад» is not enough. */
  backLabel?: string;
  /** A control at the right end of the header (the cabinet's way into the child's game). */
  action?: ReactNode;
  /** Keep the action on the title's line on a phone too (a small counter, not a wide button). */
  actionInline?: boolean;
  /** The title is for screen readers only (the page shows what it is by itself). */
  titleHidden?: boolean;
}

/** Section header with an optional back arrow. */
export function SubPageHeader({ title, icon, backTo = '/', onBack, backLabel, action, actionInline, titleHidden }: SubPageHeaderProps) {
  const t = useT();
  const navigate = useNavigate();
  return (
    <div className={styles.header}>
      {backTo !== null && (
        <BackButton onClick={() => (onBack ? onBack() : navigate(backTo))} label={backLabel ?? t('common.back')} />
      )}
      <h1 className={titleHidden ? `${styles.title} ${styles.hidden}` : styles.title}>
        {typeof icon === 'string' ? (
          <span className="emoji" aria-hidden>
            {icon}
          </span>
        ) : (
          <span className={styles.drawnIcon} aria-hidden>
            {icon}
          </span>
        )}{' '}
        {title}
      </h1>
      {action && <div className={actionInline ? `${styles.action} ${styles.inline}` : styles.action}>{action}</div>}
    </div>
  );
}
