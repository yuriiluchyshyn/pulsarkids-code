import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useT } from '@/core/translator';
import { getPortal } from '@/core/app/portal';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import styles from './PortraitOnly.module.css';

/** A phone held sideways: a touch screen, wider than tall, and low (a tablet sideways is left alone). */
const PHONE_SIDEWAYS = '(orientation: landscape) and (pointer: coarse) and (max-height: 600px)';

/** The grown-ups' pages turn with the phone; only the child's game stays upright. */
const grownUps = (path: string): boolean => getPortal() === 'parent' || /^\/(parent|admin)/.test(path);

/** Where the browser allows it (Android, an installed app or full screen), the screen stays upright by itself. */
function lockUpright(): void {
  const orientation = screen.orientation as ScreenOrientation & { lock?: (o: 'portrait') => Promise<void> };
  orientation?.lock?.('portrait').catch(() => undefined);
}

/**
 * The child's game is played upright only, for now. A web page cannot stop the phone from turning (Safari on iPhone
 * never allows it), so while the phone is held sideways the game is covered by a calm screen asking to turn it back;
 * turned upright, the game is there again as it was left.
 */
export function PortraitOnly() {
  const t = useT();
  const { pathname } = useLocation();
  const [sideways, setSideways] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE_SIDEWAYS).matches);

  useEffect(() => {
    const list = window.matchMedia(PHONE_SIDEWAYS);
    const update = () => setSideways(list.matches);
    update();
    lockUpright();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, []);

  if (!sideways || grownUps(pathname)) return null;
  return (
    <div className={`${styles.cover} modal-layer`} role="alertdialog" aria-modal="true" aria-label={t('app.turnUpright')}>
      <span className={styles.phone} aria-hidden>
        <FeatureIcon id="phone" />
      </span>
      <p className={styles.words}>{t('app.turnUpright')}</p>
    </div>
  );
}
