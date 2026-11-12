import { galaxyIconBody, galaxyIconOf } from '@pulsar/brand/galaxies';

/**
 * A galaxy's drawn icon (`@pulsar/brand/galaxies`, the same on the site and in
 * the videos): its planet with the subject's sign. Sized by the font: `1em`.
 * A galaxy with no drawing keeps its emoji.
 */
export function GalaxyIcon({ id, emoji, className }: { id: string; emoji: string; className?: string }) {
  const drawn = galaxyIconOf(id);
  if (!drawn) {
    return (
      <span className={`${className ?? ''} emoji`} aria-hidden>
        {emoji}
      </span>
    );
  }
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      width="1em"
      height="1em"
      aria-hidden
      focusable="false"
      // The drawing is our own constant markup, not anything a visitor sent.
      dangerouslySetInnerHTML={{ __html: galaxyIconBody(drawn) }}
    />
  );
}
