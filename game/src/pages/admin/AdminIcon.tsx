import { ADMIN_ICON, ADMIN_ICON_PATHS, type AdminIconId } from '@pulsar/ui/admin-icons';

export type { AdminIconId };

/** The line icons of the admin panel (`@pulsar/ui/admin-icons`): one stroke, the colour of the text around them. */
export function AdminIcon({ id }: { id: AdminIconId }) {
  return (
    <svg viewBox={ADMIN_ICON.viewBox} width="1.15em" height="1.15em" fill="none" stroke="currentColor" strokeWidth={ADMIN_ICON.strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d={ADMIN_ICON_PATHS[id]} />
    </svg>
  );
}
