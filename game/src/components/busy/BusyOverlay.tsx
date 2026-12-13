import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBusy } from '@/core/app/busy';
import { getPortal } from '@/core/app/portal';
import { useT } from '@/core/translator';
import { isLang } from '@/core/language';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import styles from './BusyOverlay.module.css';

/** A wait shorter than this shows no veil — a flash of it would be worse than nothing. */
const SHOW_AFTER_MS = 180;

/**
 * The veil over the whole window while a blocking request runs (`core/app/busy.ts`): above every window of the
 * cabinet, it takes every tap and key so nothing is pressed twice. Mounted once, in `App`.
 */
export function BusyOverlay() {
  // Mounted above the audiences' language providers: it speaks the language on the screen (`<html lang>`, kept by `LangProvider`).
  const screen = typeof document === 'undefined' ? null : document.documentElement.lang;
  const t = useT(isLang(screen) ? screen : undefined);
  const count = useBusy((s) => s.count);
  const label = useBusy((s) => s.label);
  const inline = useBusy((s) => s.inline);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (count === 0) {
      setShown(false);
      return;
    }
    const timer = window.setTimeout(() => setShown(true), SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [count]);

  // While it is up nothing underneath may take a key (Escape would close a window mid-request).
  useEffect(() => {
    if (count === 0) return;
    const stop = (e: KeyboardEvent) => {
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener('keydown', stop, true);
    return () => window.removeEventListener('keydown', stop, true);
  }, [count]);

  if (count === 0) return null;
  // A wait with a loader of its own (a spinner on the pressed button, a window's Solar System) is only blocked here:
  // no dimming and no second loader, so the parent sees where the work is going on.
  // `modal-layer`: the veil often waits over an open window, and the page under one is paused (`styles/global.css`).
  return createPortal(
    <div className={`${shown && inline === 0 ? `${styles.veil} ${styles.shown}` : styles.veil} modal-layer`} data-kid={getPortal() === 'kid' || undefined} aria-busy="true">
      {shown && inline === 0 && (
        // No window around the loader: the Solar System stands on the dimmed, blurred page.
        <div className={styles.loader}>
          <SpaceLoader size="small" label={label ?? t('common.wait')} />
        </div>
      )}
    </div>,
    document.body,
  );
}
