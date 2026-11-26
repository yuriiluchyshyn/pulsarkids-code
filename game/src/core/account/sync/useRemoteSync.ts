import { useEffect, useState } from 'react';
import { ApiError, api, mailApi } from '@/core/account/api/client';
import { speechEngine } from '@/core/audio/SpeechEngine';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useLimits } from '@/core/account/billing/useLimits';
import { useSyncControl } from '@/core/account/sync/syncControl';
import { adoptLoaded, forgetSaved, saveState } from '@/core/account/sync/saveState';
import { useGameStore, selectPersistable, type PersistableState } from '@/core/child/store/useGameStore';

export type SyncStatus = 'idle' | 'loading' | 'ready' | 'error';

/** Debounce window for writing changes back to the server. */
const SAVE_DELAY_MS = 700;

/**
 * Keeps the game store in sync with the server for the signed-in user:
 *
 *  1. On login, loads the saved state and hydrates the store.
 *  2. While loaded, writes any store change back to the server (debounced).
 *
 * Returns the load status so the UI can show a splash until data is ready.
 */
export function useRemoteSync(): SyncStatus {
  const token = useAuthStore((s) => s.token);
  const [status, setStatus] = useState<SyncStatus>('idle');

  // --- Load on login (or token change) ---
  useEffect(() => {
    if (!token) {
      forgetSaved();
      speechEngine.setCloudVoice(null);
      setStatus('idle');
      return;
    }

    let active = true;
    setStatus('loading');

    api
      .getState<PersistableState>(token)
      .then(({ state, features, limits, version }) => {
        if (!active) return;
        useLimits.getState().set(limits ?? null);
        // Natural cloud voice, when the admin switched it on for this account.
        speechEngine.setCloudVoice(features?.cloudTts ? (text, lang) => api.tts(token, text, lang) : null);
        // `state` is null for a brand-new user → hydrate falls back to defaults.
        useGameStore.getState().hydrate(state ?? {});
        // What the server has, and its version: every save names it (`saveState`), so an older copy cannot overwrite a newer one.
        adoptLoaded(selectPersistable(useGameStore.getState()), version);
        // Child session: auto-select the child the token logged in as, so the
        // hub shows immediately (no profile picker).
        const childId = useAuthStore.getState().childId;
        if (childId) useGameStore.getState().setActiveChild(childId);
        setStatus('ready');
        // The weekly digest comes on Friday evening where the family is: the browser tells its zone (backend `mail/`).
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (zone) void mailApi.tellTimeZone(token, zone).catch(() => undefined);
      })
      .catch((err: unknown) => {
        if (!active) return;
        // The session is no longer valid (it ran out, or the server's key
        // changed): that is not «the server is down» — go and sign in again.
        if (err instanceof ApiError && err.status === 401) useAuthStore.getState().expire();
        // The owner switched the account off: the login page says so.
        else if (err instanceof ApiError && err.code === 'account_disabled') useAuthStore.getState().expire(err.code);
        else setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [token]);

  // --- Save on change (debounced), only once loaded ---
  useEffect(() => {
    if (!token || status !== 'ready') return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const save = (keepalive = false) => {
      timer = undefined;
      // The parent cabinet pauses auto-save (explicit "Save" button there).
      if (useSyncControl.getState().paused) return;
      saveState(token, { keepalive }).catch(() => {
        // Best-effort: a dropped save is retried on the next change. The
        // local store stays authoritative for the session.
      });
    };

    const unsubscribe = useGameStore.subscribe((state, prev) => {
      // A child session follows the player picked on «Хто грає?»: the next
      // load selects that child, not the one the session signed in as.
      const auth = useAuthStore.getState();
      if (state.activeChildId && state.activeChildId !== prev.activeChildId && auth.childId && auth.childId !== state.activeChildId) {
        useAuthStore.setState({ childId: state.activeChildId });
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(save, SAVE_DELAY_MS);
    });

    // A reload or a closed tab must not drop the change still waiting for its debounce.
    const flush = () => {
      if (!timer) return;
      clearTimeout(timer);
      save(true);
    };
    const onHidden = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onHidden);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onHidden);
      unsubscribe();
    };
  }, [token, status]);

  return status;
}
