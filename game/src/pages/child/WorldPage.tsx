import { ArtIcon } from '@/components/art/ArtIcon';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useT } from '@/core/translator';
import { AnalyticsEvent, useTrackOpen } from '@/core/app/analytics';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import { WorldCounters, WorldView } from '@/components/world/WorldView';
import { WorldSky } from '@/components/world/WorldSky';
import styles from './WorldPage.module.css';

/** «Мій світ» — the town, stations of knowledge and residents the child has earned. */
export function WorldPage() {
  const t = useT();
  usePageMeta({ title: t('page.world') });
  useTrackOpen(AnalyticsEvent.WorldOpen);
  // Come with a part to show (the hub's keys → the stations): glide to it once the page stands.
  const target = (useLocation().state as { scrollTo?: string } | null)?.scrollTo;
  useEffect(() => {
    if (!target) return;
    const timer = window.setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
    return () => window.clearTimeout(timer);
  }, [target]);
  return (
    <div className={`page stack ${styles.world}`}>
      <WorldSky />
      <SubPageHeader title={t('page.world')} icon={<ArtIcon id="earth" />} action={<WorldCounters />} actionInline titleHidden />
      <WorldView />
    </div>
  );
}
