import { logoMarkSvg } from '@pulsar/ui/icons';

/** The mark of Pulsar Kids (`@pulsar/ui/icons`, the same on the site), its star going round the ring (`@pulsar/ui/logo.css`). Sized by the font. */
export function LogoMark({ className }: { className?: string }) {
  return <span className={className} aria-hidden dangerouslySetInnerHTML={{ __html: logoMarkSvg() }} />;
}
