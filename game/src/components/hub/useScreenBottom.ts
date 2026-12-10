import { useEffect, useState } from 'react';

/**
 * Where the bottom of what the child really sees is, px from the top of the page's viewport. On some phones and
 * previews the browser's bars cover the bottom of the layout viewport, and a button pinned with `bottom: 18px`
 * sits half under them; the visual viewport says what is really on screen.
 */
export function useScreenBottom(): number {
  const read = () => {
    const v = window.visualViewport;
    return v ? Math.min(window.innerHeight, v.height + v.offsetTop) : window.innerHeight;
  };
  const [bottom, setBottom] = useState(read);
  useEffect(() => {
    const v = window.visualViewport;
    const update = () => setBottom(read());
    v?.addEventListener('resize', update);
    v?.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      v?.removeEventListener('resize', update);
      v?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return bottom;
}
