
import { useTimeBudget } from '@/core/child/time/screenTime';
import { useEffect, useRef, useState } from 'react';
import { ADD_CHILD_PARAM, ADD_CHILD_VALUE } from '@pulsar/platform';
import { AnimatePresence, motion } from 'framer-motion';
import { COUNTRY_CODES, countryLabel, countryName } from '@/core/app/countries';
import {
  useGameStore,
  selectPersistable,
  type CompanionSpeed,
  type Gender,
  type Milestone,
  type PersistableState,
} from '@/core/child/store/useGameStore';
import { api, ApiError } from '@/core/account/api/client';
import { saveState } from '@/core/account/sync/saveState';
import { useSyncControl } from '@/core/account/sync/syncControl';
import { birthMonths, birthYears, computeAge, monthNames } from '@/core/utils/age';
import { subSteps, pathKey } from '@/core/child/progress/path';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { titleFor } from '@/core/game/kernel/types';
import { isFreePlay } from '@/core/game/kernel/gameConfig';
import { GALAXIES, galaxyKey } from '@/core/game/galaxies';
import { useCurrency, useDeviceLang, useGameLang, useLang, useParentLang, useT, useVoiceLang } from '@/core/translator';
import { setsOf } from '@/core/game/kernel/sets';
import { language, type LangCode } from '@/core/language';
import { galaxyState, gameState, useAvailability, useGameLangChoices } from '@/core/app/availability';
import { CURRENCIES } from '@/core/game/content/currency';
import { getPortal, worksheetsUrl } from '@/core/app/portal';
import { askQuickAccess, QUICK_QUERY } from '@/core/app/quickAccess';
import { uid } from '@/core/utils/random';
import { Chip } from '@/components/ui/Chip';
import { cn } from '@/core/utils/cn';
import { LogoutEverywhere } from './LogoutEverywhere';
import { WantedGameBanner } from './WantedGameBanner';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { BillingSection } from '@/components/paywall/BillingSection';
import { Locked, PlanLock } from '@/components/paywall/PlanLock';
import { LogoMark } from '@/components/ui/LogoMark';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { GalaxyIcon } from '@/components/ui/GalaxyIcon';
import { GameIcon } from '@/components/ui/GameIcon';
import { IconTitle } from '@/components/ui/IconTitle';
import { AccessModal } from './AccessModal';
import { OverLimitNotice } from '@/components/paywall/OverLimitNotice';
import { TaskQuality } from './TaskQuality';
import { useAllowance } from '@/core/account/billing/usePlan';
import { ChildManager } from './ChildManager';
import { FirstChildWizard, type WizardReason } from './FirstChildWizard';
import { MailConsentBar } from './MailConsentBar';
import { NoticeBar } from './NoticeBar';
import { CabinetFooter } from './FamilyData';
import { AccountSettingsModal } from './AccountSettingsModal';
import { InfoTip, TitleWithInfo } from '@/components/ui/InfoTip';
import { PermissionsIcon } from '@/components/ui/PermissionsIcon';
import { GoalRow } from './GoalRow';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useOpenChildGame } from './useOpenChildGame';
import { CabinetButton } from '@/components/ui/CabinetButton';
import { GenderIcon } from '@/components/ui/GenderIcon';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { AudioSettings } from '@/components/settings/AudioSettings';
import type { FeatureIconId } from '@pulsar/ui/feature-icons';
import styles from './Parent.module.css';
import { blocking } from '@/core/app/busy';

/**
 * The children's settings as text, to tell whether anything was changed since
 * the last save. Play time is left out: the server owns it, and it moves by
 * itself (and with «Заправити»), which is not an edit to save.
 */
function settingsJson({ children, parentLang, parentCountry }: Pick<PersistableState, 'children' | 'parentLang' | 'parentCountry'>): string {
  return JSON.stringify({ children, parentLang, parentCountry }, (key, value) => (key === 'screenTime' ? undefined : value));
}

const GENDER_OPTIONS: { id: Gender }[] = [{ id: 'girl' }, { id: 'boy' }];

const SPEED_OPTIONS: readonly CompanionSpeed[] = ['off', 'verySlow', 'slow', 'medium', 'fast'];



/** Seconds as the `{min}`/`{sec}` the time lines are written with. */
function clock(totalSec: number): { min: number; sec: string } {
  const s = Math.max(0, Math.round(totalSec));
  return { min: Math.floor(s / 60), sec: String(s % 60).padStart(2, '0') };
}

const SESSION_MIN_OPTIONS = [5, 10, 15, 20, 30];
const COOLDOWN_MIN_OPTIONS = [15, 30, 45, 60, 90];
const DAILY_MIN_OPTIONS = [20, 30, 45, 60, 90, 120];

/** One chip per language offered in the visitor's country (and the one already chosen); the chosen one is lit. */
function LangSelect({ value, label, onPick }: { value: LangCode; label: string; onPick: (lang: LangCode) => void }) {
  const choices = useGameLangChoices(value);
  return (
    <Select value={value} label={label} onChange={onPick} options={choices.map((code) => ({ value: code, label: `${language(code).flag} ${language(code).name}` }))} />
  );
}

/**
 * The step a path game is on: the parent may empty it and type anew. Only a whole number from 1 to the path's
 * length reaches the store; anything else stays in the field, marked, and tells the cabinet the form cannot be saved.
 */
function StepInput({ step, max, label, disabled = false, onStep, onValid }: { step: number; max: number; label: string; /** Seen, not changed: the plan does not give it. */ disabled?: boolean; onStep: (step: number) => void; onValid: (ok: boolean) => void }) {
  const [draft, setDraft] = useState(String(step));
  const typing = useRef(false);
  // A step changed elsewhere (another device, a reset) shows here unless the parent is typing in this field.
  useEffect(() => {
    if (!typing.current) setDraft(String(step));
  }, [step]);
  const valid = /^\d+$/.test(draft) && Number(draft) >= 1 && Number(draft) <= max;
  useEffect(() => onValid(valid), [valid]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <input
      className={cn(styles.textInput, !valid && styles.inputInvalid)}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={draft}
      disabled={disabled}
      aria-invalid={!valid}
      aria-label={label}
      onFocus={() => (typing.current = true)}
      onBlur={() => (typing.current = false)}
      onChange={(e) => {
        const next = e.target.value.replace(/\D/g, '').slice(0, 4);
        setDraft(next);
        if (/^\d+$/.test(next) && Number(next) >= 1 && Number(next) <= max) onStep(Number(next));
      }}
    />
  );
}

/** How much time is left, as a bar: what it is, the number, and the bar of it (`filling` — the bar fills as the time passes). */
function TimeBar({ icon, label, left, of, filling = false, info }: { icon: FeatureIconId; label: string; left: number; of: number; filling?: boolean; info?: string }) {
  const t = useT();
  const part = Math.max(0, Math.min(1, left / Math.max(1, of)));
  const pct = (filling ? 1 - part : part) * 100;
  return (
    <div>
      <div className={styles.timeBarHead}>
        <FeatureIcon id={icon} className={styles.timeBarIcon} />
        <span>
          {label} {info && <InfoTip text={info} label={label} />}
        </span>
        <b>{t('parent.time.clock', clock(left))}</b>
      </div>
      <div className={styles.timeBar} role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
    </div>
  );
}

/**
 * The parents' cabinet (Spec v2.6): no page header — it opens on the account
 * (with its settings in a window), then the children (with «+ Додати дитину»
 * in their header), then ONE card holding everything of the chosen child, in
 * three groups: learning and play, screen time and rest, the companion and
 * sound. The world's theme is chosen by the child in the game's drawer; the
 * button tips are off (`BUTTON_TIPS_ENABLED`); progress is not reset here.
 */
export function ParentDashboard() {
  const t = useT();
  const lang = useLang();
  const parentLang = useParentLang();
  const gameLang = useGameLang();
  const voiceLang = useVoiceLang();
  const setParentLang = useGameStore((s) => s.setParentLang);
  const chooseDeviceLang = useDeviceLang((s) => s.choose);
  // The cabinet's language is also what this device is offered from now on (the login page).
  const pickParentLang = (next: LangCode) => {
    setParentLang(next);
    chooseDeviceLang(next);
  };
  // The money in effect: chosen here, or — until then — that of the game's language.
  const currency = useCurrency();
  const hidden = new Set(useGameStore((s) => s.settings.hiddenGames));
  const setGamesHidden = useGameStore((s) => s.setGamesHidden);
  const activeChildId = useGameStore((s) => s.activeChildId);
  const profile = useGameStore((s) => s.profile);
  const theme = useActiveTheme();
  const setProfile = useGameStore((s) => s.setProfile);
  /** The minutes to choose from, the one set now always among them. */
  const minuteOptions = (all: readonly number[], now: number) => [...new Set([...all, now])].sort((a, b) => a - b).map((n) => ({ value: n, label: t('parent.time.minutes', { n }) }));
  const settings = useGameStore((s) => s.settings);
  const parentCountry = useGameStore((s) => s.parentCountry ?? null);
  const setParentCountry = useGameStore((s) => s.setParentCountry);
  // Every country, by its name in the cabinet's language.
  const countries = [...COUNTRY_CODES].sort((a, b) => countryName(a, lang).localeCompare(countryName(b, lang), lang));
  const updateSettings = useGameStore((s) => s.updateSettings);
  const updateTimeControl = useGameStore((s) => s.updateTimeControl);
  const milestones = useGameStore((s) => s.milestones);
  const setMilestones = useGameStore((s) => s.setMilestones);
  const progress = useGameStore((s) => s.progress);
  const setStep = useGameStore((s) => s.setStep);
  // Step fields the parent has emptied or typed something wrong into: «Зберегти» stays in sight but cannot be pressed.
  const [badSteps, setBadSteps] = useState<ReadonlySet<string>>(new Set());
  const markStepValid = (key: string, ok: boolean) =>
    setBadSteps((was) => {
      if (ok !== was.has(key)) return was;
      const next = new Set(was);
      if (ok) next.delete(key);
      else next.add(key);
      return next;
    });
  const stepsInvalid = badSteps.size > 0;
  const email = useAuthStore((s) => s.user?.email);
  const token = useAuthStore((s) => s.token);
  // What the plan holds back (the server holds it too).
  const locked = useAllowance();

  // Explicit-save mode: pause the live server-sync while editing here; snapshot
  // the saved state so leaving without "Save" discards unsaved edits.
  const setPaused = useSyncControl((s) => s.setPaused);
  const savedSnapshot = useRef<PersistableState | null>(null);
  // What was last saved, as text: «Зберегти» is offered only while the
  // children's settings differ from it.
  const [savedJson, setSavedJson] = useState(() => settingsJson(useGameStore.getState()));
  const dirty = useGameStore((s) => settingsJson(s)) !== savedJson;
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  /** Bumped by the first child's wizard: `ChildManager` opens its form of a new child. */
  const [addSignal, setAddSignal] = useState(0);
  const [addReason, setAddReason] = useState<WizardReason>('add');
  /** A child was just made: its card's «Відкрити гру» glows (and is brought into sight) until it is pressed. */
  const [playLit, setPlayLit] = useState(false);
  const playRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (playLit) playRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [playLit]);
  // The site's «How to start» leads here with `?add=child` (step 2): the form of a new child opens at once, and the
  // address forgets it, so a reload does not open it again.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get(ADD_CHILD_PARAM) !== ADD_CHILD_VALUE) return;
    url.searchParams.delete(ADD_CHILD_PARAM);
    window.history.replaceState(window.history.state, '', url);
    setAddReason('add');
    setAddSignal((n) => n + 1);
  }, []);
  const [timeReset, setTimeReset] = useState(false);
  const [timeError, setTimeError] = useState(false);

  useEffect(() => {
    savedSnapshot.current = selectPersistable(useGameStore.getState());
    setPaused(true);
    return () => {
      // Discard any unsaved edits by restoring the last saved snapshot — unless
      // the session was just cleared (logout already reset the store).
      if (savedSnapshot.current && useAuthStore.getState().token) {
        // Play time is not an edit: the server owns it, and «Заправити» and the
        // refresh below move it. Putting the old copy back would bring back a
        // rest that was lifted, or hide the one that is going on.
        const { children: live, logins, childWizardOff, planOfferOff, confirmed, demoFullGamesUntil } = useGameStore.getState();
        const snapshot = savedSnapshot.current;
        useGameStore.getState().hydrate({
          ...snapshot,
          // The account's own, never an edit of this page: the sign-ins the server counted, what was ticked «never again».
          logins,
          childWizardOff,
          planOfferOff,
          confirmed,
          demoFullGamesUntil,
          children: snapshot.children.map((c) => {
            const now = live.find((l) => l.id === c.id);
            return now ? { ...c, screenTime: now.screenTime } : c;
          }),
        });
      }
      setPaused(false);
    };
  }, [setPaused]);

  // The child plays elsewhere, so the numbers shown here would only go stale:
  // read the play time from the server now, and again every half minute.
  useEffect(() => {
    if (!token) return;
    let alive = true;
    const refresh = () => {
      api
        .getState<{ children?: unknown }>(token)
        .then(({ state }) => {
          if (alive && state) useGameStore.getState().syncScreenTimes(state.children);
        })
        .catch(() => {});
    };
    refresh();
    const id = window.setInterval(refresh, 30_000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [token]);

  const saveChanges = async () => {
    if (!token || saving) return;
    setSaving(true);
    try {
      // The parent pressed «Зберегти» and waits: the window is veiled until the server has it (`core/app/busy.ts`).
      // The cabinet saves the family only, never the child's play (`saveState`): a child who played meanwhile keeps it all.
      const data = await blocking(saveState(token));
      savedSnapshot.current = data;
      setSavedJson(settingsJson(data));
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2500);
      setSaveError(null);
    } catch (err) {
      // Keep editing; the parent can retry. A refusal of the server (no room for the child in the plan) is told in its own words.
      setSaveError(err instanceof ApiError ? err.text : null);
      // Another cabinet saved first: the page now shows what the server has (`saveState`) — that is what «leave
      // without saving» goes back to, and what the parent makes the change on once more.
      if (err instanceof ApiError && err.code === 'state_conflict') {
        savedSnapshot.current = selectPersistable(useGameStore.getState());
        setSavedJson(settingsJson(useGameStore.getState()));
      }
    } finally {
      setSaving(false);
    }
  };

  // «Так, видалити» is final: the profile is deleted on the server at once, with no «Зберегти» after it. The save
  // takes the page as it is, so edits not yet saved go with it. Refused, the child is put back and the reason shown.
  const removeChildNow = async (id: string) => {
    if (!token || saving) return;
    const { children: hadChildren, activeChildId: hadActive } = useGameStore.getState();
    setSaving(true);
    try {
      const data = await blocking(async () => {
        useGameStore.getState().removeChild(id);
        return saveState(token);
      });
      savedSnapshot.current = data;
      setSavedJson(settingsJson(data));
      setSaveError(null);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'state_conflict') {
        // Another cabinet saved first: the page shows what the server has (`saveState`), the parent deletes once more.
        savedSnapshot.current = selectPersistable(useGameStore.getState());
        setSavedJson(settingsJson(useGameStore.getState()));
      } else {
        useGameStore.setState({ children: hadChildren });
        if (hadActive) useGameStore.getState().setActiveChild(hadActive);
      }
      setSaveError(err instanceof ApiError ? err.text : null);
    } finally {
      setSaving(false);
    }
  };
  // Give the child a fresh tank right now: clear the cooldown + session + used
  // minutes. Takes effect immediately, without a full "Save".
  const budget = useTimeBudget();
  const resetTimeNow = async () => {
    const childId = useGameStore.getState().activeChildId;
    if (!token || !childId) return;
    setTimeError(false);
    try {
      // Play time lives on the server (PRD v4.0 §2.2) — the top-up is a
      // dedicated parent-only call, not part of the save. It is shown as done
      // only once the server has done it: the child's game asks the server, not
      // this screen, so a tank refilled here alone would still be empty there.
      const view = await api.sessionReset(token, childId);
      useGameStore.getState().applyServerScreenTime(childId, view, false);
      setTimeReset(true);
      window.setTimeout(() => setTimeReset(false), 2500);
    } catch {
      setTimeError(true);
    }
  };

  // Every game, to show it to the child or put it away; those with a difficulty
  // ladder also have a step to set (free play has none). One group per galaxy,
  // in the hub's order; inside it the games stay in their sets (a language).
  // What the owner does not offer in this country is not listed at all.
  const availability = useAvailability();
  const stepGroups = moduleRegistry
    .getAll(lang)
    .map((m) => {
      const galaxy = GALAXIES.find((g) => g.moduleId === m.id);
      const subs = galaxy && galaxyState(availability, galaxy.id) !== 'on' ? [] : m.subCategories.filter((sub) => gameState(availability, m.id, sub.id) !== 'hidden');
      return {
        moduleId: m.id,
        galaxyId: galaxy?.id ?? m.id,
        name: galaxy ? t(galaxyKey(galaxy.id)) : m.id,
        icon: galaxy?.icon ?? m.icon,
        order: galaxy ? GALAXIES.indexOf(galaxy) : GALAXIES.length,
        subs,
        sets: setsOf(subs),
      };
    })
    .filter((g) => g.subs.length > 0)
    .sort((a, b) => a.order - b.order);


  // «Відкрити гру»: the child's game in a new tab, signed in as that child.
  const { open: openChildGame, failed: openGameError } = useOpenChildGame();

  // Quick access to the child's game is added on the game's own portal (another origin): it opens
  // there — as the chosen child, or at the child's login — and offers itself on arrival.
  const addGameQuickAccess = () => {
    if (getPortal() === 'dev') return askQuickAccess('kid');
    const path = `/login?${QUICK_QUERY}`;
    openChildGame(path);
  };

  const patchMilestone = (id: string, patch: Partial<Milestone>) =>
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const removeMilestone = (id: string) =>
    setMilestones(milestones.filter((m) => m.id !== id));
  const addMilestone = () =>
    setMilestones([...milestones, { id: uid('m'), amount: (milestones.at(-1)?.amount ?? 0) + 50, reward: '' }]);

  const sampleGoal: Milestone = { id: 'sample-1', amount: 50, reward: t('parent.goals.sample1') };

  const years = birthYears();
  const age = computeAge(profile.birthYear, profile.birthMonth);

  // The cabinet's own language: in the account's settings window.
  const parentLanguage = (
    <>
      {/* The cabinet's language and the family's country: two short fields side by side,
          the two drop-downs on one line. */}
      <div className={styles.fieldRow}>
        <div>
          <h5 className={styles.subTitle}><IconTitle icon="globe">{t('parent.lang.parent')}</IconTitle></h5>
          <LangSelect value={parentLang} label={t('parent.lang.parent')} onPick={pickParentLang} />
        </div>
        <div>
          <h5 className={styles.subTitle}>
            <TitleWithInfo info={t('parent.familyCountry.hint')} label={t('parent.familyCountry.title')}><IconTitle icon="globe">{t('parent.familyCountry.title')}</IconTitle></TitleWithInfo>
          </h5>
          <Select
            value={parentCountry ?? ''}
            label={t('parent.familyCountry.title')}
            onChange={(code) => setParentCountry(code || null)}
            options={[...(parentCountry ? [] : [{ value: '', label: t('parent.familyCountry.none') }]), ...countries.map((code) => ({ value: code as string, label: countryLabel(code, lang) }))]}
          />
        </div>
      </div>
    </>
  );
  const [accountOpen, setAccountOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);

  return (
    <div className="stack">
      {/* ---- The account — the first thing on the page (no page header above it, Spec v2.6 §2):
          who is signed in, «⚙️ Налаштування акаунта», «Вийти», and the plan (paid mode only) ---- */}
      <section className={styles.section}>
        <div className={styles.accountHead}>
        {/* «Акаунт / <address>»: who is signed in, on the title's own line. */}
        <h3 className={styles.sectionTitle}>
          <LogoMark className={styles.accountMark} />
          {t('parent.account.title')}
          {email && (
            <>
              <span className={styles.accountSlash} aria-hidden>/</span>
              <span className={styles.accountEmail}>{email}</span>
            </>
          )}
        </h3>
          <button type="button" className={styles.gearButton} aria-label={t('parent.account.settings')} title={t('parent.account.settings')} onClick={() => setAccountOpen(true)}>
            <FeatureIcon id="settings" />
          </button>
        </div>
        {!email && <p className={styles.accountWho}>{t('parentLogin.title')}</p>}
        <BillingSection />
      </section>

      <AccountSettingsModal open={accountOpen} onClose={() => setAccountOpen(false)} languages={parentLanguage} onAddGame={addGameQuickAccess} />

      {/* More children than the plan has room for: the children's accounts are paused — the way to settle it is one tap away. */}
      {/* The owner's 2 months over: the children are stopped until a plan is chosen. */}
      <OverLimitNotice compact />

      {saveError && (
        <p className={styles.hint} role="alert" style={{ color: '#f87171' }}>
          {saveError}
        </p>
      )}

      {/* The game chosen on the site before signing up: open it for the child, or make a profile first. */}
      <NoticeBar />
      <WantedGameBanner onOpen={openChildGame} />

      {/* No child yet: the window that tells how to make one (after the plan, when one must be chosen). */}
      <FirstChildWizard
        onCreate={(reason) => {
          setAddReason(reason);
          setAddSignal((n) => n + 1);
        }}
      />
      <MailConsentBar />

      {/* A new profile is saved on the server when it is made: the dashboard's «unsaved» mark starts from there. */}
      <ChildManager
        addSignal={addSignal}
        addReason={addReason}
        onCreated={() => {
          const data = selectPersistable(useGameStore.getState());
          savedSnapshot.current = data;
          setSavedJson(settingsJson(data));
          setPlayLit(true);
        }}
        onRemove={removeChildNow}
      />

      {activeChildId ? (
      /* ---- ONE card with everything of the chosen child (Spec v2.6 §6) ---- */
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h3 className={styles.sectionTitle}>
            {t('parent.profile.cardTitle', { name: profile.name || '…' })}
            {profile.nickname && <span className={styles.childNick}> @{profile.nickname}</span>}
          </h3>
        </div>
        {/* The way into this child's game — the card's one big action, as wide as the card, under its title. */}
        <div className={styles.playRow} ref={playRef}>
          <CabinetButton
            kind="main"
            block
            icon="play"
            glow={playLit}
            onClick={() => {
              setPlayLit(false);
              openChildGame();
            }}
          >
            {t('parent.profile.openGame')}
          </CabinetButton>
          {/* This child's games end on every device: right under the way in, as wide as the card. */}
          <LogoutEverywhere childId={activeChildId} name={profile.name || '…'} block />
        </div>
        {openGameError && <p className={styles.hint}>{t('parent.profile.openFailed')}</p>}

        {/* ---- Profile ---- */}
        <div className={styles.group}>
        <h4 className={styles.groupTitle}><IconTitle icon="person">{t('parent.profile.title')}</IconTitle></h4>
        <div className={styles.profileGrid}>
        <div>
        <label className={styles.fieldLabel}>{t('parent.profile.name')}</label>
        <input
          className={styles.textInput}
          value={profile.name}
          maxLength={16}
          onChange={(e) => setProfile({ name: e.target.value })}
          aria-label={t('parent.profile.nameLabel')}
        />
        </div>

        <div>
        <label className={styles.fieldLabel}>
          {t('parent.profile.nick')} <InfoTip text={t('parent.profile.nickHint')} />
        </label>
        <input
          className={styles.textInput}
          value={profile.nickname}
          maxLength={12}
          placeholder={t('childLogin.nickPlaceholder')}
          onChange={(e) => setProfile({ nickname: e.target.value })}
          aria-label={t('parent.profile.nickLabel')}
        />
        </div>

        <div>
        <label className={styles.fieldLabel}>
          {t('parent.profile.pin')} <InfoTip text={t('parent.profile.pinHint')} />
        </label>
        {/* The field and its one button on one line, as high as the fields beside it: the bin marks the PIN to be removed, the key keeps it. */}
        <div className={styles.pinRow}>
          <input
            className={styles.textInput}
            value={profile.pin}
            inputMode="numeric"
            maxLength={4}
            placeholder={profile.clearPin ? t('parent.profile.pinOff') : profile.hasPin ? t('parent.profile.pinNew') : t('parent.profile.pinPlaceholder')}
            autoComplete="off"
            disabled={profile.clearPin}
            onChange={(e) => setProfile({ pin: e.target.value.replace(/\D/g, '').slice(0, 4) })}
            aria-label={t('parent.profile.pinLabel')}
          />
          {profile.hasPin && (
            <button
              type="button"
              className={cn(styles.removeBtn, profile.clearPin && styles.removeBtnOn)}
              onClick={() => setProfile({ pin: '', clearPin: !profile.clearPin })}
              aria-pressed={profile.clearPin}
              aria-label={profile.clearPin ? t('parent.profile.pinKeep') : t('parent.profile.pinClear')}
              title={profile.clearPin ? t('parent.profile.pinKeep') : t('parent.profile.pinClear')}
            >
              <FeatureIcon id={profile.clearPin ? 'key' : 'trash'} />
            </button>
          )}
        </div>
        {/* A new PIN is four digits: fewer is said at once (the server would keep the old one). */}
        {profile.pin.length > 0 && profile.pin.length < 4 && <p className={styles.hint}>{t('cm.pinBad')}</p>}
        </div>

        <div>
        <label className={styles.fieldLabel}>
          {t('parent.profile.birth')} <span className={styles.labelNote}>· {t('parent.profile.age', { age })}</span>
        </label>
        <div className={styles.inline}>
          <Select value={profile.birthMonth} label={t('parent.profile.birthMonth')} onChange={(birthMonth) => setProfile({ birthMonth })} options={monthNames(lang).map((name, i) => ({ value: i + 1, label: name })).filter((m) => m.value === profile.birthMonth || birthMonths(profile.birthYear).includes(m.value))} />
          <Select
            value={profile.birthYear}
            label={t('parent.profile.birthYear')}
            // A month the new year has not (the child would be under 4 or over 18): the nearest one it has.
            onChange={(birthYear) => {
              const allowed = birthMonths(birthYear);
              const birthMonth = allowed.includes(profile.birthMonth) ? profile.birthMonth : allowed.reduce((a, b) => (Math.abs(b - profile.birthMonth) < Math.abs(a - profile.birthMonth) ? b : a), allowed[0] ?? profile.birthMonth);
              setProfile({ birthYear, birthMonth });
            }}
            // The 4–18 years; a date saved before that rule stays in the list as it is.
            options={(years.includes(profile.birthYear) ? years : [...years, profile.birthYear].sort((a, b) => b - a)).map((y) => ({ value: y, label: String(y) }))}
          />
        </div>
        </div>

        <div>
        <label className={styles.fieldLabel}>{t('parent.profile.gender')}</label>
        <div className={styles.chipRow}>
          {GENDER_OPTIONS.map((g) => (
            <Chip key={g.id} size="sm" icon={<GenderIcon gender={g.id} />} label={t(`gender.${g.id}`)} active={profile.gender === g.id} onClick={() => setProfile({ gender: g.id })} />
          ))}
        </div>
        </div>
        </div>
        </div>

        {/* ---- Family goals: a group of their own, before learning and play ---- */}
        <div className={styles.group}>
        <h4 className={styles.groupTitle}>
          <TitleWithInfo info={t('parent.goals.hint')} label={t('parent.goals.title')}><IconTitle icon="goals">{t('parent.goals.title')}</IconTitle></TitleWithInfo>
        </h4>
        <Locked when={locked.goals} perk="goals">
        <div className="stack">
          {/* Where the plan holds the goals back, one shows what they are. */}
          {(locked.goals ? [milestones[0] ?? sampleGoal] : milestones).map((m) => (
            <GoalRow
              key={m.id}
              goal={m}
              artifact={theme.artifact.emoji}
              onChange={(patch) => patchMilestone(m.id, patch)}
              onRemove={() => removeMilestone(m.id)}
            />
          ))}
        </div>
        <div className={styles.actions} style={{ marginTop: 14 }}>
          <CabinetButton icon="plus" onClick={addMilestone}>
            {t('parent.goals.add')}
          </CabinetButton>
        </div>
        </Locked>
        </div>

        <TaskQuality />

        {/* ---- Group 1: learning and play ---- */}
        <div className={styles.group}>
        <h4 className={styles.groupTitle}><IconTitle icon="study">{t('parent.group.learning')}</IconTitle></h4>

        {/* The two languages of the child side by side, one drop-down each. */}
        <div className={styles.fieldRow}>
          <div>
            <h5 className={styles.subTitle}>
              <TitleWithInfo info={t('parent.lang.hint')} label={t('parent.lang.game')}>
                <IconTitle icon="globe">{t('parent.lang.game')}</IconTitle>
              </TitleWithInfo>
            </h5>
            <LangSelect value={gameLang} label={t('parent.lang.game')} onPick={(lang) => updateSettings({ gameLang: lang })} />
          </div>
          <div>
            <h5 className={styles.subTitle}>
              <IconTitle icon="voice">{t('parent.lang.voice')}</IconTitle>
            </h5>
            <LangSelect value={voiceLang} label={t('parent.lang.voice')} onPick={(lang) => updateSettings({ voiceLang: lang })} />
          </div>
        </div>

        {/* The child's country and the money of the games: two fields side by side. */}
        <div className={cn(styles.fieldRow, styles.fieldRowTop)}>
          <div>
            <h5 className={styles.subTitle}>
              <TitleWithInfo info={t('parent.country.hint')} label={t('parent.country.title')}><IconTitle icon="globe">{t('parent.country.title')}</IconTitle></TitleWithInfo>
            </h5>
            <Select
              value={settings.country ?? ''}
              label={t('parent.country.title')}
              onChange={(code) => updateSettings({ country: code || null })}
              options={[
                { value: '', label: parentCountry ? t('parent.country.auto', { name: countryLabel(parentCountry, lang) }) : t('parent.country.none') },
                ...countries.map((code) => ({ value: code as string, label: countryLabel(code, lang) })),
              ]}
            />
          </div>
          <div>
            <h5 className={styles.subTitle}>
              <TitleWithInfo info={t('parent.money.hint')} label={t('parent.money.title')}><IconTitle icon="coin">{t('parent.money.title')}</IconTitle></TitleWithInfo>
            </h5>
            <Select value={currency} label={t('parent.money.title')} onChange={(next) => updateSettings({ currency: next, currencyChosen: true })} options={Object.values(CURRENCIES).map((c) => ({ value: c.id, label: `${c.flag} ${t(`currency.${c.id}`)}, ${c.sign}` }))} />
          </div>
        </div>

        <h5 className={styles.subTitle}>
          <TitleWithInfo info={t('parent.games.hint')} label={t('parent.games.title')}><IconTitle icon="steps">{t('parent.games.title')}</IconTitle></TitleWithInfo>
        </h5>
        {locked.level && <PlanLock perk="level" />}
        <div className="stack">
          {/* One galaxy at a time: all closed until the parent opens one. */}
          {stepGroups.map((group) => (
            <details key={group.moduleId} className={styles.stepGroup}>
              <summary className={styles.stepGroupHead}>
                <GalaxyIcon id={group.galaxyId} emoji={group.icon} className={styles.stepGroupIcon} />
                <span className={styles.stepGroupName}>{group.name}</span>
                <span className={styles.stepGroupCount}>
                  {group.subs.filter((sub) => !hidden.has(pathKey(group.moduleId, sub.id))).length} / {group.subs.length}
                </span>
              </summary>
              <div className="stack">
                {group.sets.map((set) => {
                  const keys = set.subs.map((sub) => pathKey(group.moduleId, sub.id));
                  const shown = keys.filter((key) => !hidden.has(key)).length;
                  return (
                    <div key={set.group?.id ?? 'all'} className={cn('stack', set.group && styles.set)}>
                      {/* A whole set — a language — is shown or put away with one tick. */}
                      {set.group && (
                        <label className={styles.setHead}>
                          <input
                            type="checkbox"
                            className={styles.gameCheck}
                            checked={shown > 0}
                            ref={(el) => {
                              if (el) el.indeterminate = shown > 0 && shown < keys.length;
                            }}
                            onChange={(e) => setGamesHidden(keys, !e.target.checked)}
                            aria-label={t('parent.games.showSet', { name: set.group.label })}
                          />
                          <GameIcon emoji={set.group.icon} className={styles.stepIcon} />
                          {set.group.label}
                          <span className={styles.stepGroupCount}>
                            {shown} / {keys.length}
                          </span>
                        </label>
                      )}
                      {/* The games of a set sit indented under its head. */}
                      <div className={cn('stack', set.group && styles.setGames)}>
                      {set.subs.map((sub) => {
                        const key = pathKey(group.moduleId, sub.id);
                        const step = progress[key] ?? 1;
                        const maxSteps = subSteps(sub, settings.country ?? parentCountry);
                        return (
                          <div key={sub.id} className={cn(styles.stepRow, hidden.has(key) && styles.stepRowHidden)}>
                            <label className={styles.stepName}>
                              <input
                                type="checkbox"
                                className={styles.gameCheck}
                                checked={!hidden.has(key)}
                                onChange={(e) => setGamesHidden([key], !e.target.checked)}
                                aria-label={t('parent.games.showLabel', { name: titleFor(sub, settings.country ?? parentCountry) })}
                              />
                              <GameIcon emoji={sub.icon || group.icon} flag={sub.group?.icon} className={styles.stepIcon} />
                              <span className={styles.stepTitle}>{titleFor(sub, settings.country ?? parentCountry)}</span>
                            </label>
                            {!isFreePlay(sub) && (
                              <StepInput
                                step={step}
                                max={maxSteps}
                                disabled={locked.level}
                                label={t('parent.games.stepLabel', { name: titleFor(sub, settings.country ?? parentCountry), max: maxSteps })}
                                onStep={(next) => setStep(group.moduleId, sub.id, next, maxSteps)}
                                onValid={(ok) => markStepValid(key, ok)}
                              />
                            )}
                          </div>
                        );
                      })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>
          ))}
        </div>

        {/* «Аркуші для друку» — the public site's sheet maker, in the cabinet's language (PRD v4.1 §4.5). */}
        <div className={styles.actions} style={{ marginTop: 14 }}>
          <CabinetButton icon="printer" onClick={() => window.open(worksheetsUrl(lang), '_blank', 'noopener')}>
            {t('printables.link')}
          </CabinetButton>
        </div>

        </div>

        {/* ---- Group 2: screen time and rest ---- */}
        <div className={styles.group}>
        <h4 className={styles.groupTitle}>
          <TitleWithInfo info={t('parent.time.hint')} label={t('parent.group.time')}><IconTitle icon="hourglass">{t('parent.group.time')}</IconTitle></TitleWithInfo>
        </h4>

        <Locked when={locked.time} perk="time">
        {/* The three numbers of play time in one row (three columns on a wide screen). */}
        <div className={cn(styles.fieldRow, styles.fieldRow3)}>
          <div>
          <label className={styles.fieldLabel}>{t('parent.time.daily')}</label>
        <Select value={settings.timeControl.maxDailyMinutes} label={t('parent.time.dailyLabel')} onChange={(maxDailyMinutes) => updateTimeControl({ maxDailyMinutes })} options={minuteOptions(DAILY_MIN_OPTIONS, settings.timeControl.maxDailyMinutes)} />
          </div>
          <div>
          <label className={styles.fieldLabel}>{t('parent.time.session')}</label>
        <Select value={settings.timeControl.sessionDurationMinutes} label={t('parent.time.sessionLabel')} onChange={(sessionDurationMinutes) => updateTimeControl({ sessionDurationMinutes })} options={minuteOptions(SESSION_MIN_OPTIONS, settings.timeControl.sessionDurationMinutes)} />
          </div>
          <div>
          <label className={styles.fieldLabel}>{t('parent.time.cooldown')}</label>
        <Select value={settings.timeControl.cooldownMinutes} label={t('parent.time.cooldownLabel')} onChange={(cooldownMinutes) => updateTimeControl({ cooldownMinutes })} options={minuteOptions(COOLDOWN_MIN_OPTIONS, settings.timeControl.cooldownMinutes)} />
          </div>
        </div>

        {/* The real numbers live here, for the parent — the child's own screens never show a countdown. */}
        <div className={styles.timeBars} role="status">
          {budget.inCooldown ? (
            <TimeBar icon="rest" label={t('parent.time.barRest')} left={budget.cooldownRemainingSec} of={settings.timeControl.cooldownMinutes * 60} filling />
          ) : (
            <>
              {!budget.dailyLimited && <TimeBar icon="play" label={t('parent.time.barNow')} left={budget.availableSec} of={settings.timeControl.sessionDurationMinutes * 60} />}
              {budget.dailyRemainingSec !== null && (
                <TimeBar icon="calendar" label={t('parent.time.barDay')} left={budget.dailyRemainingSec} of={settings.timeControl.maxDailyMinutes * 60} info={budget.dailyLimited ? t('parent.time.dailyOnly') : undefined} />
              )}
              {budget.fullRestoreSec > 0 && !budget.dailyLimited && (
                <TimeBar icon="battery" label={t('parent.time.barFull')} left={budget.fullRestoreSec} of={settings.timeControl.cooldownMinutes * 60} filling info={budget.playing ? t('parent.time.playingNow') : undefined} />
              )}
            </>
          )}
        </div>
        {timeError && (
          <p className="muted" role="alert">
            {t('parent.time.refillFailed')}
          </p>
        )}
        <div className={styles.actions}>
          <CabinetButton icon={timeReset ? 'free' : 'battery'} onClick={() => void resetTimeNow()}>
            {timeReset ? t('parent.time.refilled') : t('parent.time.refillButton')}
          </CabinetButton>
        </div>
        </Locked>
        </div>

        {/* ---- Group 3: the companion and sound ---- */}
        <div className={styles.group}>
        <h4 className={styles.groupTitle}><IconTitle icon="headphones">{t('parent.group.companion')}</IconTitle></h4>
        <h5 className={styles.subTitle}>
          <TitleWithInfo info={t('parent.rollback.hint')} label={t('parent.rollback.title')}><IconTitle icon="walk">{t('parent.rollback.title')}</IconTitle></TitleWithInfo>
        </h5>
        <Select value={settings.companionSpeed} className={styles.shortInput} label={t('parent.rollback.title')} onChange={(companionSpeed) => updateSettings({ companionSpeed })} options={SPEED_OPTIONS.map((id) => ({ value: id, label: t(`speed.${id}`) }))} />
        <h5 className={styles.subTitle}>
          <TitleWithInfo info={t('parent.audio.hint')} label={t('parent.audio.title')}><IconTitle icon="voice">{t('parent.audio.title')}</IconTitle></TitleWithInfo>
        </h5>
        <div className={styles.actions}>
          <CabinetButton kind="open" icon="sliders" onClick={() => setAudioOpen(true)}>
            {t('parent.audio.open')}
          </CabinetButton>
        </div>
        <Modal open={audioOpen} onClose={() => setAudioOpen(false)} title={t('page.audio')} icon={<FeatureIcon id="voice" />} size="lg" tone="plain">
          <AudioSettings />
        </Modal>
        </div>

        {/* ---- Group 4: what the child may use, and the tips of the interface — in a window of their own ---- */}
        <div className={styles.group} id="access">
        <h4 className={styles.groupTitle}>
          <PermissionsIcon /> {t('parent.access.title')}
        </h4>
        <div className={styles.actions}>
          <CabinetButton kind="open" icon="mic" onClick={() => setAccessOpen(true)}>
            {t('parent.access.open')}
          </CabinetButton>
        </div>
        <AccessModal open={accessOpen} onClose={() => setAccessOpen(false)} />
        </div>
      </section>
      ) : null}

      {/* ---- Small print: the privacy policy, the terms, deleting the account ---- */}
      <CabinetFooter />

      {/* ---- Explicit save (no live auto-save in the parent cabinet): a round button in the bottom
          right corner, there only once something was changed, and gone a moment after it is saved. ---- */}
      <AnimatePresence>
        {(dirty || saving || justSaved || stepsInvalid) && (
          <motion.button
            type="button"
            className={styles.saveFloat}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.9 }}
            whileTap={{ scale: 0.95 }}
            onClick={saveChanges}
            disabled={saving || !dirty || stepsInvalid}
          >
            <span className="emoji" aria-hidden>
              {justSaved && !dirty ? '✅' : '💾'}
            </span>
            {saving ? t('parent.saving') : justSaved && !dirty ? t('parent.saved') : t('parent.save')}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
