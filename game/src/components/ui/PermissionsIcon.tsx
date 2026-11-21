/**
 * «Дозволи й підказки» — a rounded shield with a tick and a little star, drawn here in place of an emoji
 * (the owner found ♿ out of place: the section is about what the child may use, not about a disability).
 * The shield is the colour of the text; the star is the theme's accent. Sized by the font: `1em`.
 */
export function PermissionsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="1em" height="1em" style={{ verticalAlign: '-0.15em' }} aria-hidden focusable="false">
      <path
        d="M12 2.5 4.5 5.3v5.6c0 4.6 3.1 8.6 7.5 10.1 4.4-1.5 7.5-5.5 7.5-10.1V5.3L12 2.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="m8.4 12.1 2.5 2.5 4.8-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m19.2 1.2.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.3.7.3-1.4-1-1 1.4-.2.6-1.3Z" fill="var(--accent, currentColor)" />
    </svg>
  );
}
