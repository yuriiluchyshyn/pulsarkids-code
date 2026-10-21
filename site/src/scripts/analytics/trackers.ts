/**
 * THE TRACKERS OF THE SITE — every place the site's events are reported to.
 *
 * To add one: write it as a `Tracker` of `@pulsar/analytics` (a `name` and
 * `track(event, params)`; see `google.ts`), import it here and put it in the
 * list. A tracker that sets cookies or fetches another company's script must
 * wait for the visitor's consent, as `google.ts` does (`../consent.ts` starts
 * and stops it), and be named in the privacy policy.
 */
import type { Tracker } from '@pulsar/analytics';
import { googleAnalytics } from './google.ts';

export const SITE_TRACKERS: readonly Tracker[] = [googleAnalytics()];
