/**
 * «Say it again»: a little speaker inside a round arrow — drawn here, not an
 * emoji, so it looks the same on every phone and fits a small round button.
 */
export function ReplayIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      {/* the round arrow, open at the top right, its head pointing on round */}
      <path d="M26.5 11.5A11.5 11.5 0 1 0 27.5 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M27.8 5.6 26.8 12 20.6 10.4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* the speaker */}
      <path d="M10 13.4h2.6l4.2-3.4v12l-4.2-3.4H10z" fill="currentColor" />
      <path d="M19.4 13.2a3.8 3.8 0 0 1 0 5.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
