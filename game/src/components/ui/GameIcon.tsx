import { gameIconSvg } from '@pulsar/brand/game-icons';

/** A game's drawn icon (`@pulsar/brand/game-icons`) by its emoji in the catalogue; one not drawn yet shows the emoji. `flag` — the icon of its set: a language game wears its country's flag. */
export function GameIcon({ emoji, flag, className = '' }: { emoji: string; flag?: string; className?: string }) {
  const svg = gameIconSvg(emoji, flag);
  return svg ? (
    // The drawing is our own constant markup.
    <span className={className} style={{ display: 'inline-flex', lineHeight: 1 }} aria-hidden dangerouslySetInnerHTML={{ __html: svg }} />
  ) : (
    <span className={`${className} emoji`} aria-hidden>
      {emoji}
    </span>
  );
}
