import { wireModal, type SiteModal } from '../modal.ts';

/** The window the form lives in, opened by every `[data-letter-open]` link and by the address `/#feedback`. */
export class LetterDialog {
  private readonly window: SiteModal;

  constructor(
    private readonly modal: HTMLDialogElement,
    /** A letter on its way keeps the window open: closing would look like giving up. */
    busy: () => boolean,
    private readonly onOpen: () => void,
  ) {
    this.window = wireModal(modal, { busy });
    document.querySelectorAll('[data-letter-open]').forEach((el) => el.addEventListener('click', (e) => this.open(e)));
    if (window.location.hash === '#feedback') this.open();
  }

  open(e?: Event): void {
    e?.preventDefault();
    if (this.modal.open) return;
    this.onOpen();
    this.window.open();
  }

  close(): void {
    this.window.close();
  }

  scrollToTop(): void {
    this.modal.scrollTop = 0;
  }
}
