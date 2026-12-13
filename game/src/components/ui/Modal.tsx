import { useT } from "@/core/translator";
import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { voice } from "@/core/audio/voice";
import { perf } from "@/core/app/platform";
import { motion as pace } from "@/core/app/motion";
import { ChildSheet } from "./sheetContext";
import { LogoMark } from "./LogoMark";
import styles from "./Modal.module.css";

/**
 * The surface of a window. Everything else — the dim, the rim, the corners, the ✕, the title, the motion — is the
 * same in every window of the product.
 * - `night` — the child's windows and the sales windows: a deep night-sky sheet with a lilac rim.
 * - `plain` — the parents' cabinet and the paywall: the theme's plain surface, the cabinet's sizes of texts.
 * - `admin` — the admin panel's light look (its colours come from `layerClassName`, the admin palette).
 */
export type ModalTone = "night" | "plain" | "admin";

/**
 * How the title is drawn.
 * - `plain` — the title as text (an emoji or a drawing before it, if `icon` is given).
 * - `brand` — the sales windows' head: the mark of Pulsar Kids with its turning star, the title in the display face,
 *   «Pulsar Kids» in it in the sun's gold, and a thin line of light under it.
 */
export type ModalHeading = "plain" | "brand";

const BRAND = "Pulsar Kids";

/** «Pulsar Kids» inside a text title, wrapped for the gold. */
function brandTitle(title: ReactNode) {
  if (typeof title !== "string") return title;
  const at = title.indexOf(BRAND);
  if (at < 0) return title;
  return (
    <>
      {title.slice(0, at)}
      <b className={styles.headingBrand}>{BRAND}</b>
      {title.slice(at + BRAND.length)}
    </>
  );
}

/** sm 440 px (a confirmation), md 460 (the usual window), lg 640 (a window with more to say), xl 1240 (the paywall: the whole screen on a phone). */
export type ModalSize = "sm" | "md" | "lg" | "xl";

export interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: ReactNode;
  /** An emoji, or a drawing of the brand (`ChildIcon`, `ParentsIcon`). */
  icon?: ReactNode;
  /** How the title is drawn (`ModalHeading`); `plain` by default. */
  heading?: ModalHeading;
  /** Something of its own in the title's place (the brand line of a sales window). */
  head?: ReactNode;
  /** Above the head, the full width of the window (the paywall's running promo line). */
  top?: ReactNode;
  /** The window's name for a screen reader when it shows no title. */
  label?: string;
  children: ReactNode;
  tone?: ModalTone;
  size?: ModalSize;
  /** Hide the close button (e.g. a gate the child must pass or cancel). */
  dismissible?: boolean;
  /** Something is being done (paid, saved): nothing closes the window, the ✕ waits too. */
  locked?: boolean;
  /** A tap beside the sheet does nothing (only ✕ and the sheet's own buttons close it): for a window whose closing does something. */
  keepOnOutside?: boolean;
  /**
   * The sheet itself never scrolls: it is a column that fits the screen, and
   * the content picks one part to scroll (`flex: 1; min-height: 0; overflow-y: auto`).
   * Avoids a scroll inside a scroll.
   */
  fit?: boolean;
  /** The content is a column with even gaps (a confirmation: text, error, `ModalActions`). */
  stack?: boolean;
  /** The sheet follows its content's size as the person goes from step to step (never when it opens). */
  layout?: boolean;
  /** One more class on the sheet (a window's own inside look, never its surface or ✕). */
  className?: string;
  /** One more class on the dim layer (the admin palette's variables). */
  layerClassName?: string;
  /** The site's seasonal theme (`data-site-theme`). */
  siteTheme?: string;
}

/** The ✕ of every sheet: drawn, so it is the same on every phone (an emoji or a font's «✕» is not). */
export function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="46%"
      height="46%"
      aria-hidden
      focusable="false"
    >
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/** The quiet words of a confirmation. */
export function ModalText({ children }: { children: ReactNode }) {
  return <p className={styles.text}>{children}</p>;
}

/**
 * The answers of a window: they share one row and its width; when they do not fit side by side they stand one above
 * the other, full width, the main answer on top (`wrap-reverse`) — so put the main answer last.
 */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}

/**
 * How a sheet comes and goes. A weaker device slides it without resizing it:
 * a sheet that changes size is drawn anew on every frame of the spring, and on
 * an Android phone the frames that are late show as holes in the sheet
 * (../docs/architecture/game-code-implementation/browser-support.md). Nor does it fade on its own there: the dim
 * around it already fades, and a fading layer inside a fading layer needs one
 * more full-screen picture in the phone's memory for every frame.
 */
const SHEET = perf.lite
  ? {
      from: { y: 28 },
      to: { y: 0 },
      transition: { duration: 0.18, ease: "easeOut" },
    }
  : {
      from: { y: 40, scale: 0.92, opacity: 0 },
      to: { y: 0, scale: 1, opacity: 1 },
      transition: { type: "spring", stiffness: 320, damping: 26 },
    };

/** While a sheet is open, the page under it rests: its CSS animations (`global.css`) and its scenes (`motion.ts`). */
export function useRestingPage(
  open: boolean,
  layer: RefObject<HTMLDivElement | null>,
): void {
  useEffect(() => {
    if (!open) return;
    return pace.cover(() => layer.current);
  }, [open, layer]);
}

/**
 * The one window of the product: every confirmation, sheet, paywall and admin window is this component, configured
 * by its props. Portalled to <body>; Escape, ✕ and a tap beside it close it (unless `dismissible={false}`,
 * `locked` or `keepOnOutside`); the grown-ups' windows put the focus on their first button or field.
 */
export function Modal({
  open,
  onClose,
  title,
  icon,
  heading = "plain",
  head,
  top,
  label,
  children,
  tone = "night",
  size = "md",
  dismissible = true,
  locked = false,
  keepOnOutside = false,
  fit = false,
  stack = false,
  layout = false,
  className,
  layerClassName,
  siteTheme,
}: ModalProps) {
  const t = useT();
  const titleId = useId();
  // The page rests until the sheet is gone — not from the moment it starts to
  // leave: everything under it waking up while it still fades out made the
  // whole screen flicker on Android.
  const [leaving, setLeaving] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    setLeaving(!open);
  }
  const layer = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useRestingPage(open || leaving, layer);
  const closable = dismissible && !locked && Boolean(onClose);
  // Put away (✕, Escape, a tap beside it): whatever was being read out in it stops.
  const dismiss = () => {
    if (!closable) return;
    voice.stop();
    onClose?.();
  };
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;
  useEffect(() => {
    if (!open || !closable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closable]);
  // A grown-up's window takes the focus on its first button or field (a child's window does not: no ring on a tap).
  useEffect(() => {
    if (!open || tone === "night") return;
    content.current
      ?.querySelector<HTMLElement>(
        "button:not([disabled]), input:not([disabled]), select, textarea",
      )
      ?.focus();
  }, [open, tone]);

  const sheetClass = [
    styles.sheet,
    styles[tone],
    styles[size],
    fit ? styles.fit : "",
    stack ? styles.stack : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  const showHead = Boolean(head || title);
  // Portalled to <body>: a page is a stacking context of its own, so a sheet
  // left in place is sorted among that page's cards — under the sticky
  // play-time bar, and between layers that move. On Android the order was
  // decided anew on every frame: parts of the page kept showing through the
  // sheet (../docs/architecture/game-code-implementation/browser-support.md).
  return createPortal(
    <AnimatePresence onExitComplete={() => setLeaving(false)}>
      {open && (
        <motion.div
          ref={layer}
          className={[
            styles.overlay,
            styles[`layer_${size}`] ?? "",
            layerClassName ?? "",
            "modal-layer",
          ]
            .filter(Boolean)
            .join(" ")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !keepOnOutside) dismiss();
          }}
        >
          <motion.div
            layout={layout}
            className={sheetClass}
            data-site-theme={siteTheme}
            role="dialog"
            aria-modal="true"
            aria-labelledby={showHead && title ? titleId : undefined}
            aria-label={showHead && title ? undefined : label}
            initial={SHEET.from}
            animate={SHEET.to}
            exit={SHEET.from}
            transition={SHEET.transition}
          >
            {top && <div className={styles.top}>{top}</div>}
            {(showHead || (dismissible && onClose)) && (
              <motion.div
                layout={layout ? "position" : false}
                className={showHead ? styles.head : styles.headBare}
              >
                {head ??
                  (title &&
                    (heading === "brand" ? (
                      <h2
                        id={titleId}
                        className={`${styles.title} ${styles.brandHeading}`}
                      >
                        <LogoMark className={styles.headingLogo} />
                        <span>{brandTitle(title)}</span>
                      </h2>
                    ) : (
                      <h2 id={titleId} className={styles.title}>
                        {icon && (
                          <span
                            className={
                              typeof icon === "string" ? "emoji" : styles.icon
                            }
                            aria-hidden
                          >
                            {icon}
                          </span>
                        )}
                        {title}
                      </h2>
                    )))}
                {dismissible && onClose && (
                  <button
                    type="button"
                    className={styles.close}
                    onClick={dismiss}
                    disabled={locked}
                    aria-label={t("common.close")}
                  >
                    <CloseIcon />
                  </button>
                )}
              </motion.div>
            )}
            <div ref={content} className={styles.content}>
              <ChildSheet.Provider value={tone === "night"}>
                {children}
              </ChildSheet.Provider>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
