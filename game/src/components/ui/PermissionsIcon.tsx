import { PERMISSIONS } from '@pulsar/ui/icons';

/**
 * «Дозволи й підказки» — a rounded shield with a tick and a little star (`@pulsar/ui/icons`), in place of an emoji:
 * the section is about what the child may use. The shield is the colour of the text; the star is the theme's accent.
 * Sized by the font: `1em`.
 */
export function PermissionsIcon({ className }: { className?: string }) {
  const { viewBox, shield, shieldWidth, tick, tickWidth, spark } = PERMISSIONS;
  return (
    <svg className={className} viewBox={viewBox} width="1em" height="1em" style={{ verticalAlign: '-0.15em' }} aria-hidden focusable="false">
      <path d={shield} fill="none" stroke="currentColor" strokeWidth={shieldWidth} strokeLinejoin="round" />
      <path d={tick} fill="none" stroke="currentColor" strokeWidth={tickWidth} strokeLinecap="round" strokeLinejoin="round" />
      <path d={spark} fill="var(--accent, currentColor)" />
    </svg>
  );
}
