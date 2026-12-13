/**
 * The one window of the site: every `<dialog class="modal">` (the letter, the address before a worksheet, the demo,
 * the prices) is opened and closed here, so they all behave alike — Escape, ✕ (`[data-modal-close]`) and a tap on the
 * dimmed page close it, unless `busy()` (something is being sent); it fades out; the page under it does not scroll.
 * The look is `styles/modal.css`.
 */

/** The page under an open window keeps still. */
const OPEN = 'modal-on';

/** The drawn ✕ of every window: the same on every phone (a font's «✕» is not). */
export const CLOSE_ICON =
  '<svg viewBox="0 0 24 24" width="46%" height="46%" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg>';

export interface ModalOptions {
  /** While it answers true nothing closes the window (a letter on its way). */
  busy?: () => boolean;
  /** The window was closed, by whatever means. */
  onClose?: () => void;
  /** Instead of closing at once: what ✕, Escape and the dim do (a window that tidies up first). */
  onDismiss?: () => void;
}

export interface SiteModal {
  readonly dialog: HTMLDialogElement;
  open(): void;
  close(): void;
}

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function wireModal(dialog: HTMLDialogElement, options: ModalOptions = {}): SiteModal {
  const busy = options.busy ?? (() => false);

  const close = (): void => {
    if (!dialog.open || busy()) return;
    const finish = (): void => {
      dialog.classList.remove('closing');
      if (typeof dialog.close === 'function') dialog.close();
      else {
        dialog.removeAttribute('open');
        dialog.dispatchEvent(new Event('close'));
      }
    };
    if (reducedMotion() || dialog.classList.contains('closing')) return finish();
    dialog.classList.add('closing');
    dialog.addEventListener('animationend', finish, { once: true });
  };
  const dismiss = (): void => {
    if (busy()) return;
    if (options.onDismiss) options.onDismiss();
    else close();
  };

  dialog.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-modal-close]')) dismiss();
  });
  // A tap on the dimmed page around the window lands on the dialog itself.
  dialog.addEventListener('mousedown', (e) => {
    if (e.target === dialog) dismiss();
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    dismiss();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove(OPEN);
    options.onClose?.();
  });

  return {
    dialog,
    open() {
      if (dialog.open) return;
      dialog.classList.remove('closing');
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      document.documentElement.classList.add(OPEN);
    },
    close,
  };
}
