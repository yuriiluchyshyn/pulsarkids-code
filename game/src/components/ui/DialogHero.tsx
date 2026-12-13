import type { ReactNode } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';
import styles from './DialogHero.module.css';

export interface DialogAction {
  label: string;
  onClick: () => void;
  /** A drawn icon (`ArtIcon`, a picture) before the words. */
  icon?: ReactNode;
  loading?: boolean;
}

export interface DialogHeroProps {
  /** The picture on top (`public/dialogs/*.webp`, or any drawn art). */
  art?: ReactNode;
  title: ReactNode;
  /** A short golden line under the title (the gift's name). */
  subtitle?: ReactNode;
  text?: ReactNode;
  /** The one main action: the yellow button, the same in every window. */
  action?: DialogAction;
  /** The quiet second choice under it («Не зараз»): a plain text button. */
  second?: { label: string; onClick: () => void };
  /** «Більше не показувати». */
  never?: { label: string; checked: boolean; onChange: (checked: boolean) => void };
  /** Anything more, between the text and the buttons. */
  children?: ReactNode;
}

/**
 * The body of a child's window: a picture, a title, a golden subtitle, a few words,
 * the yellow main button with its 🔊, a quiet «not now» and «don't show again». Every child's window is made of it,
 * so they all look the same; `ChildDialog` puts it in the common sheet (`Modal`).
 */
export function DialogHero({ art, title, subtitle, text, action, second, never, children }: DialogHeroProps) {
  return (
    <div className={styles.hero}>
      {art && (
        <div className={styles.art} aria-hidden>
          {art}
        </div>
      )}
      <h2 className={styles.title}>{title}</h2>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {text && <p className={styles.text}>{text}</p>}
      {children}
      {(action || second) && (
        <div className={styles.actions}>
          {action && (
            <Button variant="gold" size="lg" block icon={action.icon} loading={action.loading} onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {second && (
            <button type="button" className={styles.second} onClick={second.onClick}>
              {second.label}
            </button>
          )}
        </div>
      )}
      {never && (
        <label className={styles.never}>
          <input type="checkbox" checked={never.checked} onChange={(e) => never.onChange(e.target.checked)} />
          {never.label}
        </label>
      )}
    </div>
  );
}

/** A picture of `public/dialogs/` for the top of a window. */
export function DialogArt({ src }: { src: string }) {
  return <img className={styles.picture} src={src} alt="" draggable={false} decoding="async" />;
}

interface ChildDialogProps extends DialogHeroProps {
  open: boolean;
  onClose: () => void;
  keepOnOutside?: boolean;
}

/** A child's window: the common sheet with the common body. */
export function ChildDialog({ open, onClose, keepOnOutside, ...hero }: ChildDialogProps) {
  return (
    <Modal open={open} onClose={onClose} keepOnOutside={keepOnOutside}>
      <DialogHero {...hero} />
    </Modal>
  );
}
