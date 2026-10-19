import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from './BoardDock.module.css';

/**
 * What is said about the task once it is up — the fact after a right answer,
 * the help after a wrong one — held at the bottom of the screen like a toast:
 * it never scrolls away with the board, however tall the board is. It lives
 * on `body` (no transformed parent can unpin it), and leaves a gap of its own
 * height under the board, so the board's end can still be scrolled above it.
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

  return (
    <>
      <div style={{ height }} aria-hidden />
      {createPortal(
        <div className={styles.dock} ref={dock}>
          {children}
        </div>,
        document.body,
      )}
    </>
  );
}
