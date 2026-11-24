import { featureIconSvg, type FeatureIconId } from '@pulsar/brand/feature-icons';

/**
 * One of the drawn icons of Pulsar Kids (`@pulsar/brand/feature-icons` — the same as the site's cards), in place of
 * an emoji: an emoji looks different on every phone and does not wear the night sky's colours. Never a planet —
 * planets stand only for galaxies of games. Sized by the font: `font-size` of the parent is its width.
 */
export function FeatureIcon({ id, className }: { id: FeatureIconId; className?: string }) {
  return <span className={className} aria-hidden dangerouslySetInnerHTML={{ __html: featureIconSvg(id) }} />;
}
