/**
 * Twinkling stars over the sky's layers (`sky.css`): a few brighter stars scattered over the screen, each with a
 * four-pointed glint, each flickering and swelling on its own beat — so the sky lives without one star blinking in step
 * with another. Only `transform` and `opacity` move; a visitor who asked for less motion sees them still.
 */
const COUNT_WIDE = 26;
const COUNT_NARROW = 14;

export function wireTwinkles(): void {
  const sky = document.querySelector('.sky');
  if (!sky) return;
  const layer = document.createElement('div');
  layer.className = 'twinkles';
  const count = window.innerWidth < 720 ? COUNT_NARROW : COUNT_WIDE;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('b');
    const size = 2 + Math.random() * 2.5;
    star.style.cssText = [
      `left:${(Math.random() * 100).toFixed(2)}%`,
      `top:${(Math.random() * 100).toFixed(2)}%`,
      `--s:${size.toFixed(1)}px`,
      `--d:${(2.2 + Math.random() * 3.6).toFixed(2)}s`,
      `animation-delay:${(-Math.random() * 6).toFixed(2)}s`,
    ].join(';');
    if (Math.random() < 0.25) star.classList.add('warm');
    layer.append(star);
  }
  // Beside the sky, not in it: its `i:last-child` layer must stay the last child.
  sky.after(layer);
}
