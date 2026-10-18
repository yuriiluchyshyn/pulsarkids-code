import { useT } from '@/core/translator';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { AudioSettings } from '@/components/settings/AudioSettings';
import { SubPageHeader } from '@/components/layout/SubPageHeader';

/** Dedicated audio & text settings page (hidden sub-page of settings). */
export function AudioPage() {
  const t = useT();
  usePageMeta({ title: t('page.audio') });
  return (
    <div className="page stack">
      <SubPageHeader title={t('page.audio')} icon="🔊" backTo="/parent" backLabel={t('page.audioBack')} />
      <AudioSettings />
    </div>
  );
}
