import counts from '@pulsar/catalog/counts';
import type { FeatureCounts } from '@pulsar/plans';
import type { useT } from '@/core/translator';

/** The words for the holes of the plans' lines (`{games}`, `{topics}`) in the cabinet's language, from the catalogue's counts. */
export function featureCounts(t: ReturnType<typeof useT>, lang: string): FeatureCounts {
  const of = counts[lang as keyof typeof counts] ?? counts.uk;
  return { games: t('billing.games', { count: of.games }), topics: t('billing.topics', { count: of.topics }) };
}
