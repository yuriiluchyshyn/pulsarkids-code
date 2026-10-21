import { useT } from '@/core/translator';
import { AnalyticsEvent, useTrackOpen } from '@/core/app/analytics';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import { WorldView } from '@/components/world/WorldView';

/** «Мій світ» — the town, stations of knowledge and residents the child has earned. */
export function WorldPage() {
  const t = useT();
  usePageMeta({ title: t('page.world') });
  useTrackOpen(AnalyticsEvent.WorldOpen);
  return (
    <div className="page stack">
      <SubPageHeader title={t('page.world')} icon="🌍" />
      <WorldView />
    </div>
  );
}
