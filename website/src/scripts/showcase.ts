/**
 * «See what the game looks like» (`[data-showcase]` in index.html): a carousel of short silent loops of real play in a
 * phone. Under the phone the shown game's icon and name (a link to its page) and a dot per game; the dot of the game
 * shown fills as its clip plays. When a clip ends the next game comes; a swipe across the phone or a tap on a dot turns
 * to another, the name sliding in from the side it came from. A clip is fetched only when it is about to be shown, and
 * nothing plays while the section is out of sight. With «reduce motion» nothing plays by itself: a tap plays the clip.
 */
export function wireShowcase(): void {
  const root = document.querySelector<HTMLElement>('[data-showcase]');
  if (!root) return;
  const videos = Array.from(root.querySelectorAll<HTMLVideoElement>('.phone video'));
  const caps = Array.from(root.querySelectorAll<HTMLElement>('[data-game]'));
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('.play-dot'));
  if (!videos.length || videos.length !== caps.length || dots.length !== caps.length) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let inSight = false;
  let frame = 0;

  const load = (video: HTMLVideoElement) => {
    if (video.src || !video.dataset.src) return;
    video.src = video.dataset.src;
  };
  // The dot of the game shown follows its clip.
  const track = () => {
    cancelAnimationFrame(frame);
    const video = videos[current];
    const dot = dots[current];
    const step = () => {
      if (video.duration) dot.style.setProperty('--done', String(video.currentTime / video.duration));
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
    const to = (index + videos.length) % videos.length;
    if (to === current && videos[current].classList.contains('on')) {
      if (start && inSight) play();
      return;
    }
    // Forward unless the turn went back (a swipe to the right, or a dot to the left).
    const back = index < current && !(current === videos.length - 1 && to === 0);
    root.style.setProperty('--from', back ? '-1' : '1');
    current = to;
    videos.forEach((video, i) => {
      const on = i === current;
      video.classList.toggle('on', on);
      if (!on) {
        video.pause();
        if (video.readyState > 0) video.currentTime = 0;
      }
    });
    caps.forEach((cap, i) => {
      const on = i === current;
      cap.classList.toggle('on', on);
      if (on) cap.removeAttribute('aria-hidden');
      else cap.setAttribute('aria-hidden', 'true');
      cap.tabIndex = on ? 0 : -1;
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('on', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
      dot.style.setProperty('--done', '0');
    });
    if (start && inSight) play();
  };

  videos.forEach((video, i) => {
    video.addEventListener('ended', () => i === current && show(current + 1));
    video.addEventListener('play', () => i === current && track());
  });
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i, true)));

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
