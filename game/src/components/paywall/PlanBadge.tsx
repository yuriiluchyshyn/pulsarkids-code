import type { FeatureIconId } from '@pulsar/brand/feature-icons';
import { FeatureIcon } from '@/components/ui/FeatureIcon';

/** The look of the account's plan: Family, a gift, a plan that is ending or overdue, Basic, none. */
export type PlanTone = 'paid' | 'gift' | 'warn' | 'alert' | 'free' | 'none';

const ICON: Record<PlanTone, FeatureIconId> = { paid: 'badge', gift: 'gift', warn: 'hourglass', alert: 'alert', free: 'sprout', none: 'card' };

/**
 * The drawn picture of the account's plan beside its name (the owner, 2026-11-25: «the rocket does not fit this
 * section»): a medal for Family, a gift box, an hourglass for one that ends, a sign for one not paid, a sprout for
 * Basic. Drawn like every icon of ours (`@pulsar/brand/feature-icons`) — never an emoji.
 */
export function PlanBadge({ tone, className }: { tone: PlanTone; className?: string }) {
  return <FeatureIcon id={ICON[tone]} className={className} />;
}
