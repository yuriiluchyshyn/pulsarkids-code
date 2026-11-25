/**
 * The phone on the first screen (`[data-showcase]` in index.html): short silent loops of real play shown one after
 * another — when one ends the next begins, a chip under the phone (or a swipe across it) jumps to any of them.
 * A clip is fetched only when it is about to be shown, and nothing plays while the phone is out of sight.
 * With «reduce motion» nothing plays by itself: the posters stand, and a tap on the phone plays the clip shown.
 */
export function wireShowcase(): void {
  const root = document.querySelector<HTMLElement>('[data-showcase]');
  if (!root) return;
  const videos = Array.from(root.querySelectorAll<HTMLVideoElement>('video'));
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const caption = root.querySelector<HTMLElement>('[data-caption]');
  if (!videos.length || videos.length !== tabs.length) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let inSight = false;

  const load = (video: HTMLVideoElement) => {
    if (video.src || !video.dataset.src) return;
    video.src = video.dataset.src;
  };
  const play = () => {
    const video = videos[current];
    load(video);
    video.muted = true;
    void video.play().catch(() => {});
    // The next clip is fetched while this one plays, so the turn is seamless.
    const next = videos[(current + 1) % videos.length];
    next.preload = 'auto';
    load(next);
  };

  const show = (index: number, start = !still) => {
    current = (index + videos.length) % videos.length;
    videos.forEach((video, i) => {
      const on = i === current;
      video.classList.toggle('on', on);
      if (!on) {
        video.pause();
        if (video.readyState > 0) video.currentTime = 0;
      }
    });
    tabs.forEach((tab, i) => tab.setAttribute('aria-selected', String(i === current)));
    if (caption) caption.textContent = tabs[current].dataset.text ?? '';
    if (start && inSight) play();
  };

  videos.forEach((video, i) => video.addEventListener('ended', () => i === current && show(current + 1)));
  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i, true)));

  // A swipe across the phone turns to the next or the previous clip; a tap with «reduce motion» plays the one shown.
  const phone = root.querySelector<HTMLElement>('.phone');
  let downX: number | null = null;
  phone?.addEventListener('pointerdown', (e) => (downX = e.clientX));
  phone?.addEventListener('pointerup', (e) => {
    if (downX === null) return;
    const dx = e.clientX - downX;
    downX = null;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1), true);
    else if (still) {
      if (videos[current].paused) play();
      else videos[current].pause();
    }
  });

  new IntersectionObserver(
    ([entry]) => {
      inSight = entry.isIntersecting;
      if (!inSight) videos[current].pause();
      else if (!still) play();
    },
    { threshold: 0.25 },
  ).observe(root);
}
