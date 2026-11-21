import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useVoiceLang } from '@/core/translator';
import { speechEngine, type SpeechLang } from './SpeechEngine';
import type { VoiceChannel } from './voiceChannels';

/**
 * The voice of the app — the ONE door to speech. Screens and components talk
 * to `voice` (or the hooks in `useSpeech`, which are thin wrappers over it)
 * and never to `speechEngine`, which only knows how to make a phrase sound
 * (cloud voice or the browser's).
 *
 * The rules live here, so no screen has to remember them:
 *
 * - **One phrase at a time.** A new phrase cuts off the one before it; nothing
 *   is ever queued behind a phrase that is still sounding.
 * - **A phrase belongs to the screen that said it.** Whatever is sounding stops
 *   when the child goes somewhere else: another page (`VoiceGuard`), the
 *   browser's Back, a sheet closed with ✕ (`Modal`), a screen or overlay that
 *   goes away (`useVoiceStopsOnLeave`).
 * - **Nothing speaks into a dark screen.** Locking the phone, switching to
 *   another app or tab, the page being frozen or put away — all stop the voice
 *   (and coming back never resumes a phrase half-way).
 * - **The parent's switches are checked here.** `say` looks at the master
 *   switch and the channel itself.
 *
 * - **A tap on a text cuts the game's phrase — unless it is firm.** The child
 *   asked to hear something (Tap-to-Read), so a task being read out, an intro,
 *   a name gives way. A help and a fact are said to their end: their callers
 *   mark them `{ firm: true }` (a phrase on the `hint` channel is firm by itself).
 *
 * A phrase's `onEnd` fires exactly once however it ends — spoken to the end,
 * cut off by any of the above, or never started — so a screen that waits for
 * it cannot get stuck.
 */

/** How a phrase is said. */
export interface SayOptions {
  /** A tap on a text must not cut it (a help, a fact the level waits for). */
  firm?: boolean;
  /**
   * Said before anything that comes of the same moment: a help waits for it to end (`voice.afterLead`). What the
   * child chose is named first, the help comes after (the owner, 2026-11-21).
   */
  lead?: boolean;
}

/** The phrase in progress: its number and whether it is firm. */
let phrase = 0;
let firmPhrase = 0;
/** The lead phrase in progress (0 — none), and what waits for it to end. */
let leadPhrase = 0;
let afterLead: (() => void)[] = [];

function leadOver(): void {
  leadPhrase = 0;
  const waiting = afterLead;
  afterLead = [];
  waiting.forEach((fn) => fn());
}

/** Starts a phrase through the engine, remembering whether it is firm (and a lead) until it is over. */
function start(text: string, onEnd: (() => void) | undefined, lang: SpeechLang | undefined, firm: boolean, lead = false): void {
  const mine = ++phrase;
  firmPhrase = firm ? mine : 0;
  if (lead) leadPhrase = mine;
  speechEngine.speak(
    text,
    () => {
      if (firmPhrase === mine) firmPhrase = 0;
      if (leadPhrase === mine) leadOver();
      onEnd?.();
    },
    lang,
  );
}

export const voice = {
  get supported(): boolean {
    return speechEngine.supported;
  },

  /** May this be said at all — the master switch and, if named, the channel's own. */
  allowed(channel?: VoiceChannel): boolean {
    const { settings } = useGameStore.getState();
    return settings.voiceOn && (!channel || settings.voice[channel]);
  },

  /**
   * Says `text` if the parent's switches allow it, cutting off whatever was
   * sounding. `lang` — the language the text is in, when it is not the voice's own.
   */
  say(text: string, channel?: VoiceChannel, lang?: SpeechLang): void {
    if (voice.allowed(channel)) start(text, undefined, lang, channel === 'hint');
  },

  /**
   * Says `text` and reports when it is over — for a caller that has checked
   * the switches itself and waits for the last word (a fact, the win screen,
   * a card read in another language).
   */
  speak(text: string, onEnd?: () => void, lang?: SpeechLang, options?: SayOptions): void {
    start(text, onEnd, lang, options?.firm ?? false, options?.lead ?? false);
  },

  /**
   * Runs `fn` once the lead phrase being said (`SayOptions.lead`) is over — at once when there is none. Returns a
   * cancel. The engine ends every phrase exactly once (said, cut off or refused), so nothing waits for ever.
   */
  afterLead(fn: () => void): () => void {
    if (leadPhrase === 0) {
      fn();
      return () => {};
    }
    let live = true;
    afterLead.push(() => live && fn());
    return () => {
      live = false;
    };
  },

  /**
   * Gets `text` ready to be said at once, later — if it may be said at all
   * (the same switches as `say`). Nothing sounds now.
   */
  prefetch(text: string, channel?: VoiceChannel, lang?: SpeechLang): void {
    if (voice.allowed(channel)) speechEngine.prefetch(text, lang);
  },

  /** The language the voice reads in (a phrase may still name its own). */
  get language(): SpeechLang {
    return speechEngine.language;
  },

  /** Switches the language of the voice; whatever was sounding stops. */
  setLanguage(lang: SpeechLang): void {
    speechEngine.setLanguage(lang);
  },

  /** Something is being said right now. */
  get busy(): boolean {
    return speechEngine.busy;
  },

  /** What is being said now must be let finish: a help, a fact (see `SayOptions.firm`). */
  get firm(): boolean {
    return firmPhrase !== 0 && speechEngine.busy;
  },

  /** Silence, now. Safe to call when nothing is sounding. */
  stop(): void {
    speechEngine.cancel();
  },
};

// Leaving by the browser's own doors. (The engine itself goes silent whenever
// the page is hidden; these are the cases a hidden page does not cover.)
if (typeof window !== 'undefined') {
  // Back / Forward: stop at once, before the old screen is even torn down.
  window.addEventListener('popstate', voice.stop);
  // The window lost the child's attention: another window, the task switcher.
  window.addEventListener('blur', voice.stop);
  // A background tab being frozen by the browser.
  document.addEventListener('freeze', voice.stop);
}

/**
 * Mounted once inside the router: every change of page stops the voice, and
 * the voice reads in the child's voice language. A
 * layout effect, so it runs before the new page's own effects — the first
 * thing a page says is never the thing that gets cut.
 */
export function VoiceGuard(): null {
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    voice.stop();
  }, [pathname, search]);
  // A phrase that names no language of its own is read in the child's voice
  // language — not in the engine's default (Ukrainian), which read «Shape
  // Builder» on the hub with a Ukrainian voice.
  const lang = useVoiceLang();
  useLayoutEffect(() => {
    voice.setLanguage(lang);
  }, [lang]);
  return null;
}

/** For a screen or overlay that speaks: when it goes away, so does its voice. */
export function useVoiceStopsOnLeave(): void {
  useEffect(() => () => voice.stop(), []);
}
