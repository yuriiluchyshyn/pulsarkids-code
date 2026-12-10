/**
 * The speaker of the whole app — drawn, not an emoji, so it looks the same on every phone: a chunky rounded
 * body and two sound waves, in the colour of its text (`currentColor`). Its frosted lilac disc is `speakerDisc`
 * in `@/styles/speaker.module.css`.
 */
export function SpeakerIcon({ size = 18 }: { size?: number | string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3.6 10.2a1.6 1.6 0 0 1 1.6-1.6h2.4l4.3-3.5c.9-.7 2.1-.1 2.1 1v11.8c0 1.1-1.2 1.7-2.1 1L7.6 15.4H5.2a1.6 1.6 0 0 1-1.6-1.6z"
        fill="currentColor"
      />
      <path d="M16.6 9.2a4 4 0 0 1 0 5.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M19.2 6.6a7.6 7.6 0 0 1 0 10.8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
