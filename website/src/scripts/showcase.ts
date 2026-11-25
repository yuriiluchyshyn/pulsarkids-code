/**
 * «See how your child plays» (`[data-showcase]` in index.html): short silent loops of real play in a phone, one after
 * another, and beside it the list of those games — the one playing opened with what it teaches and a bar of how much
 * of its clip is left. When a clip ends the next game opens; a tap on a game in the list (or a swipe across the phone)
 * turns to it. A clip is fetched only when it is about to be shown, and nothing plays while the section is out of sight.
 * With «reduce motion» nothing plays by itself: the posters stand, and a tap on the phone plays the clip shown.
 */
export function wireShowcase(): void {
  const root = document.querySelector<HTMLElement>('[data-showcase]');
  if (!root) return;
  const videos = Array.from(root.querySelectorAll<HTMLVideoElement>('.phone video'));
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-game]'));
  if (!videos.length || videos.length !== items.length) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let inSight = false;
  let frame = 0;

  const load = (video: HTMLVideoElement) => {
    if (video.src || !video.dataset.src) return;
    video.src = video.dataset.src;
  };
  // The bar of the opened game follows its clip.
  const track = () => {
    cancelAnimationFrame(frame);
    const video = videos[current];
    const bar = items[current].querySelector<HTMLElement>('.play-bar');
    const step = () => {
      if (bar && video.duration) bar.style.setProperty('--done', String(video.currentTime / video.duration));
      if (!video.paused) frame = requestAnimationFrame(step);
    };
    step();
  };
  const play = () => {
    const video = videos[current];
    load(video);
    video.muted = true;
    void video.play().then(track, () => {});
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
    items.forEach((item, i) => {
      item.classList.toggle('on', i === current);
      item.querySelector('.play-head')?.setAttribute('aria-expanded', String(i === current));
      item.querySelector<HTMLElement>('.play-bar')?.style.setProperty('--done', '0');
    });
    if (start && inSight) play();
  };

  videos.forEach((video, i) => {
    video.addEventListener('ended', () => i === current && show(current + 1));
    video.addEventListener('play', () => i === current && track());
  });
  items.forEach((item, i) => item.querySelector('.play-head')?.addEventListener('click', () => show(i, true)));

  // A swipe across the phone turns to the next or the previous game; a tap with «reduce motion» plays the one shown.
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
