import { useEffect, useRef, useState } from 'react';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import { useGameStore, selectNicknameTaken, type Gender } from '@/core/child/store/useGameStore';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { api, ApiError } from '@/core/account/api/client';
import { saveState } from '@/core/account/sync/saveState';
import { useAllowance } from '@/core/account/billing/usePlan';
import { AVATARS } from '@/core/child/avatars';
import { useLang, useT } from '@/core/translator';

export const NICKNAME_RE = /^[a-z0-9_]{3,12}$/;
/** The live check of a nickname waits this long after the last letter. */
const NICK_DEBOUNCE_MS = 300;

export type NickStatus = 'idle' | 'invalid' | 'checking' | 'available' | 'taken' | 'error';

export interface NewChild {
  name: string;
  nickname: string;
  pin: string;
  /** Required, with nothing chosen at first: a guessed age or gender would pass for the parent's answer. */
  gender: Gender | null;
  birthMonth: number | null;
  birthYear: number | null;
  /** The family's country (`parentCountry` once saved); empty at first, the parent picks it for every new child. */
  country: string | null;
  /** One of the six heroes of the chosen gender (`core/child/avatars.ts`); none until the parent taps one (required). */
  avatar: string | null;
}

const BLANK: NewChild = { name: '', nickname: '', pin: '', gender: null, birthMonth: null, birthYear: null, country: null, avatar: null };

/** The hero chosen in a draft: the one tapped, if it is of the chosen gender; else none. */
export const heroOf = (draft: NewChild): string | null =>
  draft.gender !== null && draft.avatar && AVATARS[draft.gender].includes(draft.avatar) ? draft.avatar : null;

/**
 * A new child's profile, as the wizard (`ChildWizard`) fills it: the draft, the live check of the nickname against
 * the family and the whole platform, and the save — sent to the server at once, the parent waiting on the button.
 * A refusal (no room in the plan, no connection) takes the profile back and says why.
 */
export function useNewChild() {
  const lang = useLang();
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const { goals: noGoals } = useAllowance();
  const [draft, setDraft] = useState<NewChild>(BLANK);
  const [nickStatus, setNickStatus] = useState<NickStatus>('idle');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checkSeq = useRef(0);

  const reset = () => {
    setDraft(BLANK);
    setNickStatus('idle');
    setError(null);
  };

  // Live nickname validation: charset → within-account → backend uniqueness.
  useEffect(() => {
    const nick = draft.nickname.trim().toLowerCase();
    if (!nick) return setNickStatus('idle');
    if (!NICKNAME_RE.test(nick)) return setNickStatus('invalid');
    if (selectNicknameTaken(useGameStore.getState(), nick)) return setNickStatus('taken');
    setNickStatus('checking');
    const seq = ++checkSeq.current;
    const timer = window.setTimeout(async () => {
      if (!token) {
        if (checkSeq.current === seq) setNickStatus('available');
        return;
      }
      try {
        const { available } = await api.checkNickname(token, nick);
        if (checkSeq.current === seq) setNickStatus(available ? 'available' : 'taken');
      } catch (err) {
        if (checkSeq.current !== seq) return;
        setNickStatus(err instanceof ApiError && err.code === 'invalid_nickname' ? 'invalid' : 'error');
      }
    }, NICK_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [draft.nickname, token]);

  const pinValid = /^\d{4}$/.test(draft.pin);
  const stepOneDone = draft.name.trim().length > 0 && draft.country !== null && draft.gender !== null;
  const stepTwoDone = draft.birthMonth !== null && draft.birthYear !== null && heroOf(draft) !== null;
  const stepThreeDone = NICKNAME_RE.test(draft.nickname.trim().toLowerCase()) && (nickStatus === 'available' || nickStatus === 'error') && pinValid;

  /** Makes the profile for real; answers the new child's id, or null when it was not made (`error` says why). */
  const save = async (): Promise<string | null> => {
    const { gender, birthMonth, birthYear, country } = draft;
    if (!stepOneDone || !stepTwoDone || !stepThreeDone || creating || gender === null || birthMonth === null || birthYear === null || country === null) return null;
    const store = useGameStore.getState();
    const before = store.activeChildId;
    const countryBefore = store.parentCountry ?? null;
    // The family's country goes to the server with the new child, in the same save.
    store.setParentCountry(country);
    const id = store.addChild({
      lang,
      profile: { name: draft.name.trim(), nickname: draft.nickname, pin: draft.pin, gender, birthMonth, birthYear },
    });
    const hero = heroOf(draft);
    // The new child is the active one: the hero goes into its own save (`setAvatar` keeps it among its treasures).
    if (id && hero) useGameStore.getState().setAvatar(hero);
    // Goals are the plan's perk: a new child on the free plan starts with none (the server keeps none for it either).
    if (noGoals) useGameStore.getState().setMilestones([]);
    const undo = () => {
      if (id) useGameStore.getState().removeChild(id);
      useGameStore.getState().setParentCountry(countryBefore);
      if (before && useGameStore.getState().children.some((c) => c.id === before)) useGameStore.getState().setActiveChild(before);
    };
    if (!token || !id) {
      undo();
      setError(t('cm.createFailed'));
      return null;
    }
    setCreating(true);
    setError(null);
    try {
      await saveState(token);
      track(AnalyticsEvent.ChildCreated, { [AnalyticsParam.Children]: useGameStore.getState().children.length });
      return id;
    } catch (err) {
      undo();
      setError((err instanceof ApiError && err.text) || t('cm.createFailed'));
      return null;
    } finally {
      setCreating(false);
    }
  };

  return { draft, setDraft, reset, nickStatus, pinValid, stepOneDone, stepTwoDone, stepThreeDone, save, creating, error };
}
