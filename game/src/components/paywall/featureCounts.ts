import counts from '@pulsar/catalog/counts';
import { gamesOf, type CatalogPlan, type FeatureCounts } from '@pulsar/plans';
import type { useT } from '@/core/translator';

/** The words for the holes of a plan's lines (`{games}`, `{open_games}`, `{topics}`) in the cabinet's language: the numbers of the plan itself. */
export const featureCounts = (t: ReturnType<typeof useT>, lang: string) => (plan: CatalogPlan): FeatureCounts => {
  const of = gamesOf(plan, lang, counts[lang as keyof typeof counts] ?? counts.uk);
  const games = t('billing.games', { count: of.open });
  return {
    kids: t('billing.kids', { count: plan.facts.childrenIncluded ?? 1 }),
    minutes: t('billing.minutes', { count: plan.facts.dailyMinutes ?? 0 }),
    games,
    open_games: of.open < of.all ? t('billing.gamesSome', { games, all: of.all }) : t('billing.gamesAll', { games }),
    topics: t('billing.topics', { count: of.topics }),
  };
};
