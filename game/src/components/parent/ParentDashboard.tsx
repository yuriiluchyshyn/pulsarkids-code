
import { useTimeBudget } from '@/core/child/time/screenTime';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  useGameStore,
  selectPersistable,
  TIP_PREFIX,
  type CompanionSpeed,
  type Gender,
  type Milestone,
  type PersistableState,
} from '@/core/child/store/useGameStore';
import { api, ApiError } from '@/core/account/api/client';
import { useSyncControl } from '@/core/account/sync/syncControl';
import { computeAge } from '@/core/utils/age';
import { subSteps, pathKey } from '@/core/child/progress/path';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { isFreePlay } from '@/core/game/kernel/gameConfig';
import { GALAXIES, galaxyKey } from '@/core/game/galaxies';
import { Rich, useCurrency, useDeviceLang, useGameLang, useLang, useParentLang, useT, useVoiceLang } from '@/core/translator';
import { setsOf } from '@/core/game/kernel/sets';
import { language, type LangCode } from '@/core/language';
import { galaxyState, gameState, useAvailability, useGameLangChoices } from '@/core/app/availability';
import { CURRENCIES } from '@/core/game/content/currency';
import { getPortal, portalUrl } from '@/core/app/portal';
import { askQuickAccess, QUICK_QUERY } from '@/core/app/quickAccess';
import { uid } from '@/core/utils/random';
import { Chip } from '@/components/ui/Chip';
import { cn } from '@/core/utils/cn';
import { Button } from '@/components/ui/Button';
import { ThemeGrid } from '@/components/settings/ThemeGrid';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { BillingSection } from '@/components/paywall/BillingSection';
import { PlanLock } from '@/components/paywall/PlanLock';
import { OverLimitNotice } from '@/components/paywall/OverLimitNotice';
import { useAllowance } from '@/core/account/billing/usePlan';
import { ChildManager } from './ChildManager';
import { CabinetFooter, FamilyData } from './FamilyData';
import { GoalRow } from './GoalRow';
import { CHILD_HANDOFF, useAuthStore } from '@/core/account/auth/useAuthStore';
import { auth0Enabled, auth0SendPasswordReset } from '@/core/account/auth/auth0';
import styles from './Parent.module.css';

/**
 * The children's settings as text, to tell whether anything was changed since
 * the last save. Play time is left out: the server owns it, and it moves by
 * itself (and with «Заправити»), which is not an edit to save.
 */
function settingsJson({ children, parentLang }: Pick<PersistableState, 'children' | 'parentLang'>): string {
  return JSON.stringify({ children, parentLang }, (key, value) => (key === 'screenTime' ? undefined : value));
}

const GENDER_OPTIONS: { id: Gender; icon: string }[] = [
  { id: 'girl', icon: '👧' },
  { id: 'boy', icon: '👦' },
];

/** «Січень» … «Грудень» — the months as the language itself names them. */
function monthNames(lang: LangCode): string[] {
  const format = new Intl.DateTimeFormat(lang, { month: 'long' });
  return Array.from({ length: 12 }, (_, i) => {
    const name = format.format(new Date(2021, i, 1));
    return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1);
  });
}

const SPEED_OPTIONS: { id: CompanionSpeed; icon: string }[] = [
  { id: 'off', icon: '🛑' },
  { id: 'verySlow', icon: '🐌' },
  { id: 'slow', icon: '🐢' },
  { id: 'medium', icon: '🚶' },
  { id: 'fast', icon: '⚡' },
];



/** Seconds as the `{min}`/`{sec}` the time lines are written with. */
function clock(totalSec: number): { min: number; sec: string } {
  const s = Math.max(0, Math.round(totalSec));
  return { min: Math.floor(s / 60), sec: String(s % 60).padStart(2, '0') };
}

const SESSION_MIN_OPTIONS = [5, 10, 15, 20, 30];
const COOLDOWN_MIN_OPTIONS = [15, 30, 45, 60, 90];
const DAILY_MIN_OPTIONS = [20, 30, 45, 60, 90, 120];

/** One chip per language offered in the visitor's country (and the one already chosen); the chosen one is lit. */
function LangChips({ value, onPick }: { value: LangCode; onPick: (lang: LangCode) => void }) {
  const choices = useGameLangChoices(value);
  return (
    <div className={styles.chipRow}>
      {choices.map((code) => (
        <Chip key={code} icon={language(code).flag} label={language(code).name} active={value === code} onClick={() => onPick(code)} />
      ))}
    </div>
  );
}

/** Main settings (PRD §10): profile, look & feel, pacing, goals. Audio lives
 *  on its own sub-page so the many sound options stay out of the way. */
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
  const navigate = useNavigate();
  const activeChildId = useGameStore((s) => s.activeChildId);
  const profile = useGameStore((s) => s.profile);
  const theme = useActiveTheme();
  const setProfile = useGameStore((s) => s.setProfile);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const updateTimeControl = useGameStore((s) => s.updateTimeControl);
  const milestones = useGameStore((s) => s.milestones);
  const setMilestones = useGameStore((s) => s.setMilestones);
  const progress = useGameStore((s) => s.progress);
  const setStep = useGameStore((s) => s.setStep);
  const resetProgress = useGameStore((s) => s.resetProgress);
  const tipsSeen = useGameStore((s) => s.treasures.filter((t) => t.startsWith(TIP_PREFIX)).length);
  const resetTips = useGameStore((s) => s.resetTips);
  const email = useAuthStore((s) => s.user?.email);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  // No plan and the free plan are the same: the family's goals and the screen time are the plan's to give (the server holds them too).
  const { restricted } = useAllowance();

  // Explicit-save mode: pause the live server-sync while editing here; snapshot
  // the saved state so leaving without "Save" discards unsaved edits.
  const setPaused = useSyncControl((s) => s.setPaused);
  const savedSnapshot = useRef<PersistableState | null>(null);
  // What was last saved, as text: «Зберегти» is offered only while the
  // children's settings differ from it.
  const [savedJson, setSavedJson] = useState(() => settingsJson(useGameStore.getState()));
  const dirty = useGameStore((s) => settingsJson(s)) !== savedJson;
  // Only a password account has a password to change here.
  const hasPassword = useAuthStore((s) => s.user?.provider) === 'auth0';
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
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
        const live = useGameStore.getState().children;
        const snapshot = savedSnapshot.current;
        useGameStore.getState().hydrate({
          ...snapshot,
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
      const data = selectPersistable(useGameStore.getState());
      await api.putState(token, data);
      savedSnapshot.current = data;
      setSavedJson(settingsJson(data));
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2500);
      setSaveError(null);
    } catch (err) {
      // Keep editing; the parent can retry. A refusal of the server (no room for the child in the plan) is told in its own words.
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
        name: galaxy ? t(galaxyKey(galaxy.id)) : m.id,
        icon: galaxy?.icon ?? m.icon,
        order: galaxy ? GALAXIES.indexOf(galaxy) : GALAXIES.length,
        subs,
        sets: setsOf(subs),
      };
    })
    .filter((g) => g.subs.length > 0)
    .sort((a, b) => a.order - b.order);

  // «Відкрити гру»: the child's game in a new tab, signed in as that child —
  // no nick and PIN to type. The tab is opened at once (a browser only allows
  // that inside the tap itself) and pointed at the game when the server has
  // answered with the child's session.
  // «Змінити пароль»: Auth0 emails the link; nothing about passwords lives here.
  const [reset, setReset] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const sendPasswordReset = async () => {
    if (!email || reset === 'sending') return;
    setReset('sending');
    setReset((await auth0SendPasswordReset(email)) ? 'sent' : 'failed');
  };

  const [openGameError, setOpenGameError] = useState(false);
  const openChildGame = (path = '/login') => {
    if (!token || !activeChildId) return;
    setOpenGameError(false);
    const tab = window.open('', '_blank');
    api
      .openChild(token, activeChildId)
      .then((session) => {
        const url = new URL(portalUrl('kid', path), window.location.origin).href + CHILD_HANDOFF + session.token;
        if (tab) tab.location.replace(url);
        else window.location.assign(url);
      })
      .catch(() => {
        tab?.close();
        setOpenGameError(true);
      });
  };

  // Quick access to the child's game is added on the game's own portal (another origin): it opens
  // there — as the chosen child, or at the child's login — and offers itself on arrival.
  const addGameQuickAccess = () => {
    if (getPortal() === 'dev') return askQuickAccess('kid');
    const path = `/login?${QUICK_QUERY}`;
    if (token && activeChildId) openChildGame(path);
    else window.open(portalUrl('kid', path), '_blank');
  };

  const patchMilestone = (id: string, patch: Partial<Milestone>) =>
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const removeMilestone = (id: string) =>
    setMilestones(milestones.filter((m) => m.id !== id));
  const addMilestone = () =>
    setMilestones([...milestones, { id: uid('m'), amount: (milestones.at(-1)?.amount ?? 0) + 50, reward: '' }]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 12 }, (_, i) => currentYear - 3 - i); // ages ~3–14
  const age = computeAge(profile.birthYear, profile.birthMonth);

  // Languages: the cabinet's own, and — for the chosen child — the game's and
  // the voice's. Below the child's profile when a child is chosen.
  const languages = (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{t('parent.lang.title')}</h3>
      <p className={styles.hint}>{t('parent.lang.hint')}</p>
      <label className={styles.fieldLabel}>{t('parent.lang.parent')}</label>
      <LangChips value={parentLang} onPick={pickParentLang} />
      {activeChildId && (
        <>
          <label className={styles.fieldLabel}>{t('parent.lang.game')}</label>
          <LangChips value={gameLang} onPick={(lang) => updateSettings({ gameLang: lang })} />
          <label className={styles.fieldLabel}>{t('parent.lang.voice')}</label>
          <LangChips value={voiceLang} onPick={(lang) => updateSettings({ voiceLang: lang })} />
        </>
      )}
    </section>
  );

  return (
    <div className="stack">
      {/* ---- The account: who is signed in, «Вийти», and the plan of the account (paid mode only) ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>
          <span className="emoji" aria-hidden>👤</span> {t('parent.account.title')}
        </h3>
        <div className={styles.accountBar}>
          <span className={styles.accountWho}>
            {email ? <Rich k="parent.signedInAs" name="email" value={email} /> : t('parentLogin.title')}
          </span>
          <button type="button" className={styles.barButton} onClick={logout}>
            {t('parent.logoutBar')}
          </button>
        </div>
        <BillingSection />
      </section>

      {/* ---- Quick access: the cabinet and the child's game on the home screen ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>
          <span className="emoji" aria-hidden>📲</span> {t('quick.section.title')}
        </h3>
        <p className={styles.hint}>{t('quick.section.hint')}</p>
        <div className={styles.buttonRow}>
          <Button block size="sm" icon="⚙️" onClick={() => askQuickAccess('parent')}>
            {t('quick.section.parent')}
          </Button>
          <Button block size="sm" variant="accent" icon="🎮" onClick={addGameQuickAccess}>
            {t('quick.section.kid')}
          </Button>
        </div>
        <p className={styles.hint} style={{ margin: '10px 0 0' }}>{t('quick.section.kidHint')}</p>
      </section>

      {/* More children than the plan has room for: the children's accounts are paused — the way to settle it is one tap away. */}
      <OverLimitNotice compact />

      {saveError && (
        <p className={styles.hint} role="alert" style={{ color: '#f87171' }}>
          {saveError}
        </p>
      )}

      {/* A new profile is saved on the server when it is made: the dashboard's «unsaved» mark starts from there. */}
      <ChildManager
        onCreated={() => {
          const data = selectPersistable(useGameStore.getState());
          savedSnapshot.current = data;
          setSavedJson(settingsJson(data));
        }}
      />

      {activeChildId ? (
        <>
      {/* ---- Child profile ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.profile.title')}</h3>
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

        <label className={styles.fieldLabel}>{t('parent.profile.nick')}</label>
        <input
          className={styles.textInput}
          value={profile.nickname}
          maxLength={12}
          placeholder={t('childLogin.nickPlaceholder')}
          onChange={(e) => setProfile({ nickname: e.target.value })}
          aria-label={t('parent.profile.nickLabel')}
        />
        <p className={styles.hint}>{t('parent.profile.nickHint')}</p>
        </div>

        <div>

        <label className={styles.fieldLabel}>{t('parent.profile.pin')}</label>
        <input
          className={styles.textInput}
          value={profile.pin}
          inputMode="numeric"
          maxLength={4}
          placeholder={t('parent.profile.pinPlaceholder')}
          onChange={(e) => setProfile({ pin: e.target.value })}
          aria-label={t('parent.profile.pinLabel')}
        />
        <p className={styles.hint}>{t('parent.profile.pinHint')}</p>
        </div>

        <div>

        <label className={styles.fieldLabel}>{t('parent.profile.birth')}</label>
        <div className={styles.inline}>
          <select
            className={styles.textInput}
            value={profile.birthMonth}
            onChange={(e) => setProfile({ birthMonth: Number(e.target.value) })}
            aria-label={t('parent.profile.birthMonth')}
          >
            {monthNames(lang).map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            className={styles.textInput}
            value={profile.birthYear}
            onChange={(e) => setProfile({ birthYear: Number(e.target.value) })}
            aria-label={t('parent.profile.birthYear')}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <p className={styles.hint}>{t('parent.profile.age', { age })}</p>
        </div>

        <div>

        <label className={styles.fieldLabel}>{t('parent.profile.gender')}</label>
        <div className={styles.chipRow}>
          {GENDER_OPTIONS.map((g) => (
            <Chip key={g.id} icon={g.icon} label={t(`gender.${g.id}`)} active={profile.gender === g.id} onClick={() => setProfile({ gender: g.id })} />
          ))}
        </div>
        </div>
        </div>

        {/* After the profile, apart from its fields: the way into this child's game. */}
        <div className={styles.openGame}>
          <Button size="sm" icon="🎮" onClick={() => openChildGame()}>
            {t('parent.profile.openGame')}
          </Button>
          <p className={styles.hint}>
            {openGameError
              ? t('parent.profile.openFailed')
              : t('parent.profile.openHint')}
          </p>
        </div>
      </section>

      {languages}

      {/* ---- Audio link (hidden sub-page) ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.audio.title')}</h3>
        <p className={styles.hint}>{t('parent.audio.hint')}</p>
        <div className={styles.actions}>
          <Button size="sm" icon="🎚️" onClick={() => navigate('/parent/audio')}>
            {t('parent.audio.open')}
          </Button>
        </div>
      </section>

      {/* ---- Appearance ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.theme.title')}</h3>
        <ThemeGrid />
      </section>

      {/* ---- Companion ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.rollback.title')}</h3>
        <p className={styles.hint}>
          {t('parent.rollback.hint')}
        </p>
        <div className={styles.chipRow}>
          {SPEED_OPTIONS.map((o) => (
            <Chip key={o.id} icon={o.icon} label={t(`speed.${o.id}`)} active={settings.companionSpeed === o.id} onClick={() => updateSettings({ companionSpeed: o.id })} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.tips.title')}</h3>
        <p className={styles.hint}>
          {t('parent.tips.hint', { count: tipsSeen })}
        </p>
        <div className={styles.actions}>
          <Button size="sm" variant="ghost" icon="🔄" disabled={tipsSeen === 0} onClick={resetTips}>
            {t('parent.tips.reset')}
          </Button>
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.money.title')}</h3>
        <p className={styles.hint}>
          {t('parent.money.hint')} {settings.currencyChosen ? t('parent.money.chosen') : t('parent.money.auto')}
        </p>
        <div className={styles.chipRow}>
          {Object.values(CURRENCIES).map((c) => (
            <Chip key={c.id} icon={c.flag} label={`${t(`currency.${c.id}`)}, ${c.sign}`} active={currency === c.id} onClick={() => updateSettings({ currency: c.id, currencyChosen: true })} />
          ))}
        </div>
      </section>

      {/* ---- Screen time / fuel ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.time.title')}</h3>
        <p className={styles.hint}>
          {t('parent.time.hint')}
        </p>

        {restricted ? (
          <PlanLock perk="time" />
        ) : (
        <>
        <label className={styles.fieldLabel}>{t('parent.time.session')}</label>
        <select
          className={styles.textInput}
          value={settings.timeControl.sessionDurationMinutes}
          onChange={(e) => updateTimeControl({ sessionDurationMinutes: Number(e.target.value) })}
          aria-label={t('parent.time.sessionLabel')}
        >
          {SESSION_MIN_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {t('parent.time.minutes', { n })}
            </option>
          ))}
        </select>

        <label className={styles.fieldLabel}>{t('parent.time.cooldown')}</label>
        <select
          className={styles.textInput}
          value={settings.timeControl.cooldownMinutes}
          onChange={(e) => updateTimeControl({ cooldownMinutes: Number(e.target.value) })}
          aria-label={t('parent.time.cooldownLabel')}
        >
          {COOLDOWN_MIN_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {t('parent.time.minutes', { n })}
            </option>
          ))}
        </select>

        <label className={styles.fieldLabel}>{t('parent.time.daily')}</label>
        <select
          className={styles.textInput}
          value={settings.timeControl.maxDailyMinutes}
          onChange={(e) => updateTimeControl({ maxDailyMinutes: Number(e.target.value) })}
          aria-label={t('parent.time.dailyLabel')}
        >
          {DAILY_MIN_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {t('parent.time.minutes', { n })}
            </option>
          ))}
        </select>

        <label className={styles.fieldLabel}>{t('parent.time.refill')}</label>
        <p className={styles.hint}>
          {t('parent.time.refillHint')}
        </p>
        {/* The real numbers live here, for the parent — the child's own screens never show a countdown. */}
        <div className="stack" role="status">
          {budget.inCooldown ? (
            <p className="muted">{t('parent.time.resting', clock(budget.cooldownRemainingSec))}</p>
          ) : (
            <>
              <p className="muted">{t('parent.time.available', clock(budget.availableSec))}</p>
              {budget.dailyRemainingSec !== null && (
                <p className="muted">{t(budget.dailyLimited ? 'parent.time.dailyLimited' : 'parent.time.dailyLeft', clock(budget.dailyRemainingSec))}</p>
              )}
              <p className="muted">
                {budget.fullRestoreSec > 0 ? t('parent.time.fullIn', clock(budget.fullRestoreSec)) : t('parent.time.full')}
                {budget.playing && budget.fullRestoreSec > 0 ? ` ${t('parent.time.playingNow')}` : ''}
              </p>
            </>
          )}
        </div>
        {timeError && (
          <p className="muted" role="alert">
            {t('parent.time.refillFailed')}
          </p>
        )}
        <div className={styles.actions}>
          <Button size="sm" icon={timeReset ? '✅' : '⛽'} onClick={resetTimeNow}>
            {timeReset ? t('parent.time.refilled') : t('parent.time.refillButton')}
          </Button>
        </div>
        </>
        )}
      </section>

      {/* ---- Milestone goals on the path ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.goals.title')}</h3>
        <p className={styles.hint}>
          {t('parent.goals.hint')}
        </p>
        {restricted ? (
          <PlanLock perk="goals" />
        ) : (
          <>
        <div className="stack">
          {milestones.map((m) => (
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
          <Button size="sm" variant="ghost" icon="➕" onClick={addMilestone}>
            {t('parent.goals.add')}
          </Button>
        </div>
          </>
        )}
      </section>

      {/* ---- Per-task step control ---- */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{t('parent.games.title')}</h3>
        <p className={styles.hint}>
          {t('parent.games.hint')}
        </p>
        <div className="stack">
          {/* One galaxy at a time: all closed until the parent opens one. */}
          {stepGroups.map((group) => (
            <details key={group.moduleId} className={styles.stepGroup}>
              <summary className={styles.stepGroupHead}>
                <span className="emoji" aria-hidden>
                  {group.icon}
                </span>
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
                          <span className="emoji" aria-hidden>
                            {set.group.icon}
                          </span>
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
                        const maxSteps = subSteps(sub);
                        return (
                          <div key={sub.id} className={cn(styles.stepRow, hidden.has(key) && styles.stepRowHidden)}>
                            <label className={styles.stepName}>
                              <input
                                type="checkbox"
                                className={styles.gameCheck}
                                checked={!hidden.has(key)}
                                onChange={(e) => setGamesHidden([key], !e.target.checked)}
                                aria-label={t('parent.games.showLabel', { name: sub.label })}
                              />
                              <span className="emoji" aria-hidden>
                                {sub.icon || group.icon}
                              </span>
                              {sub.label}
                            </label>
                            {!isFreePlay(sub) && (
                              <input
                                className={styles.textInput}
                                type="number"
                                inputMode="numeric"
                                min={1}
                                max={maxSteps}
                                value={step}
                                onChange={(e) => setStep(group.moduleId, sub.id, Number(e.target.value), maxSteps)}
                                aria-label={t('parent.games.stepLabel', { name: sub.label, max: maxSteps })}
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
      </section>

      <section className={styles.section}>
        <div className={styles.actions}>
          <Button size="sm" variant="ghost" icon="♻️" onClick={resetProgress}>
            {t('parent.games.reset')}
          </Button>
        </div>
      </section>
        </>
      ) : (
        <>
        {languages}
        <section className={styles.section}>
          <p className={styles.hint} style={{ margin: 0, textAlign: 'center' }}>
            {t('parent.pickChild')}
          </p>
        </section>
        </>
      )}

      {/* ---- Password ---- */}
      {auth0Enabled && email && hasPassword && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('parent.password.title')}</h3>
          <p className={styles.hint}>
            {reset === 'sent'
              ? t('parent.password.sent', { email })
              : reset === 'failed'
                ? t('parent.password.failed')
                : t('parent.password.hint', { email })}
          </p>
          <div className={styles.actions}>
            <Button size="sm" variant="ghost" icon="✉️" onClick={sendPasswordReset} disabled={reset === 'sending'}>
              {reset === 'sending' ? t('parent.password.sending') : reset === 'sent' ? t('parent.password.again') : t('parent.password.change')}
            </Button>
          </div>
        </section>
      )}

      {/* ---- The family's data: a copy of it ---- */}
      <FamilyData />

      {/* ---- Small print: the privacy policy, the terms, deleting the account ---- */}
      <CabinetFooter />

      {/* ---- Explicit save (no live auto-save in the parent cabinet): a round button in the bottom
          right corner, there only once something was changed, and gone a moment after it is saved. ---- */}
      <AnimatePresence>
        {(dirty || saving || justSaved) && (
          <motion.button
            type="button"
            className={styles.saveFloat}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.9 }}
            whileTap={{ scale: 0.95 }}
            onClick={saveChanges}
            disabled={saving || !dirty}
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
