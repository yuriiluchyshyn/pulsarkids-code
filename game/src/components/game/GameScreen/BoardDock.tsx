import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from './BoardDock.module.css';

/**
 * What is said about the task once it is up — the fact after a right answer,
 * the help after a wrong one — held at the bottom of the screen like a toast:
 * it never scrolls away with the board, however tall the board is. It lives
 * on `body` (no transformed parent can unpin it), and its height is left as
 * room under the whole screen (`--dock-h`, the game screen's bottom padding) —
 * never inside the board, which would grow an empty strip under the answers.
 */
export function BoardDock({ children }: { children: ReactNode }) {
  const dock = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const el = dock.current;
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--dock-h', `${height}px`);
    return () => {
      root.style.removeProperty('--dock-h');
    };
  }, [height]);

  return (
    <>
      {createPortal(
        <div className={styles.dock} ref={dock}>
          {children}
        </div>,
        document.body,
      )}
    </>
  );
}
