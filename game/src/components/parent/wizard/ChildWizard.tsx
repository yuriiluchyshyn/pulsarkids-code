import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLang, useT } from '@/core/translator';
import { perf } from '@/core/app/platform';
import { cn } from '@/core/utils/cn';
import { api } from '@/core/account/api/client';
import { CHILD_HANDOFF, useAuthStore } from '@/core/account/auth/useAuthStore';
import type { Gender } from '@/core/child/store/useGameStore';
import { AVATARS } from '@/core/child/avatars';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import { forgetWantedGame } from '@/core/app/wantedGame';
import { portalUrl } from '@/core/app/portal';
import { skipWizard } from '@/core/app/childWizardLinks';
import { birthMonths, birthYears, computeAge } from '@/core/utils/age';
import { COUNTRY_CODES, countryLabel, countryName } from '@/core/app/countries';
import { useRestingPage } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { GenderIcon } from '@/components/ui/GenderIcon';
import { ChildAvatar } from '@/components/avatar/ChildAvatar';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { CheckIcon, NextIcon } from '@/components/ui/NextIcon';
import { heroOf, useNewChild, type NickStatus } from './useNewChild';
import { FieldMark, PickStrip, PinCells, WizardProgress, useVisibleScreen, type FieldState } from './WizardParts';
import { useSound } from '@/core/audio/useSound';
import { StarBurst } from './StarBurst';
import { DONE_STARS, LAUNCH_MOTION } from './launchMotion';
import styles from './ChildWizard.module.css';

const GENDERS: Gender[] = ['boy', 'girl'];
/** A mouse or a trackpad: the name's field takes the focus at once (on a phone that would raise the keyboard over the step). */
const FINE_POINTER = typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;
/** The done screen's star, the mark's four-pointed one. */
const STAR = 'M0-9l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4Z';

/** How a step comes in and goes: sideways, the way the parent moves (forward — from the right). */
const SLIDE = {
  enter: (dir: number) => (perf.lite ? { opacity: 0 } : { x: `${dir * 40}%`, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => (perf.lite ? { opacity: 0 } : { x: `${dir * -40}%`, opacity: 0 }),
};

/** How the wizard was put away: «Налаштувати пізніше» (or Escape) on a step, «Залишитись у кабінеті» after it. */
export type WizardExit = 'later' | 'stay';

/** The new tab, while the child's session is asked for: the game's night sky and a word, not a blank white page. */
function waitingTab(tab: Window, words: string): void {
  try {
    const doc = tab.document;
    doc.title = words;
    doc.body.style.cssText =
      'margin:0;min-height:100vh;display:grid;place-items:center;font:700 18px system-ui,sans-serif;color:#f3f1ff;background:linear-gradient(170deg,#0b1026 0%,#2b1a52 55%,#0b1026 100%)';
    doc.body.textContent = words;
  } catch {
    // A tab of another origin cannot be written to; it only waits a moment longer.
  }
}

/**
 * The child's profile in three short steps over the parents' cabinet, and the bridge into the child's first game
 * (`docs/specs/features/first-child-wizard.feature`): 1 — name, country, gender; 2 — date of birth and one of the six
 * heroes of that gender; 3 — a unique nickname and a PIN typed on the phone's own keyboard of digits. «Створити профіль»
 * saves it and the sheet turns into «Готово!», whose button bursts into stars while the child's game opens.
 * A sheet from the bottom on a phone (it rides up above the keyboard), a card in the middle on a wide screen.
 */
export function ChildWizard({ open, onClose, onCreated }: {
  open: boolean;
  onClose: (how: WizardExit) => void;
  /** The profile was made and saved on the server. */
  onCreated?: (childId: string) => void;
}) {
  const t = useT();
  const lang = useLang();
  const child = useNewChild();
  const { draft, setDraft } = child;
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [childId, setChildId] = useState<string | null>(null);
  const [burst, setBurst] = useState<{ x: number; y: number } | null>(null);
  const [launchError, setLaunchError] = useState(false);
  const [nickFocused, setNickFocused] = useState(false);
  const [pinFocused, setPinFocused] = useState(false);
  const { play } = useSound();
  const screen = useVisibleScreen(open);
  const sheet = useRef<HTMLDivElement>(null);
  useRestingPage(open, sheet);

  // Every opening starts afresh.
  useEffect(() => {
    if (!open) return;
    child.reset();
    setStep(0);
    setDir(1);
    setChildId(null);
    setBurst(null);
    setLaunchError(false);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Back from the game to a page kept whole (back/forward cache): the sheet again, not the sky.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setBurst(null);
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);
  const done = step === 3;
  const close = (how: WizardExit) => {
    if (how === 'later') {
      skipWizard(useAuthStore.getState().since);
      track(AnalyticsEvent.ChildWizardLater, { [AnalyticsParam.Step]: step + 1 });
    }
    onClose(how);
  };

  // Escape: «later» on a step, «stay» on the done screen — never while the game is opening.
  useEffect(() => {
    if (!open || burst) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(done ? 'stay' : 'later');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // The keyboard came up: the field typed in is brought into the part of the sheet still seen.
  useEffect(() => {
    if (!screen) return;
    const field = document.activeElement;
    if (field instanceof HTMLElement && sheet.current?.contains(field)) field.scrollIntoView({ block: 'nearest' });
  }, [screen]);

  const go = (next: number) => {
    if (next > step) track(AnalyticsEvent.ChildWizardStep, { [AnalyticsParam.Step]: next === 3 ? 'done' : next + 1 });
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const create = async () => {
    const id = await child.save();
    if (!id) return;
    setChildId(id);
    onCreated?.(id);
    go(3);
  };

  /** «Почати гру зараз»: the child's home (the planets to choose from, not a game chosen for them) in a new tab,
   *  signed in as the new child, as «Відкрити гру дитини» does; the cabinet stays here with the child in it. The tab
   *  is opened inside the tap itself (a browser allows it only there) and pointed at the game once the server has
   *  given the child's session. A browser that refuses a new tab gets the old way: the sheet bursts into stars and
   *  the game opens in this tab. */
  const [launching, setLaunching] = useState(false);
  const launch = async (from: HTMLElement) => {
    const token = useAuthStore.getState().token;
    if (!token || !childId || burst || launching) return;
    setLaunchError(false);
    setLaunching(true);
    const tab = window.open('', '_blank');
    if (tab) waitingTab(tab, t('parent.wizard.launching'));
    const box = from.getBoundingClientRect();
    if (!tab) setBurst({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
    const shattered = new Promise((r) => setTimeout(r, tab ? 0 : LAUNCH_MOTION.shatterMs));
    try {
      const session = await api.openChild(token, childId);
      forgetWantedGame();
      track(AnalyticsEvent.FirstGameLaunch, { [AnalyticsParam.Via]: 'wizard' });
      const url = new URL(portalUrl('kid', '/'), window.location.origin).href + CHILD_HANDOFF + session.token;
      if (tab) {
        tab.location.replace(url);
        setLaunching(false);
        close('stay');
        return;
      }
      // This tab: the page goes when the last shards fade (or when the session comes, if later), so the cabinet is
      // never seen in between.
      await shattered;
      window.location.assign(url);
    } catch {
      tab?.close();
      setBurst(null);
      setLaunching(false);
      setLaunchError(true);
    }
  };

  const age = draft.birthYear ? computeAge(draft.birthYear, draft.birthMonth ?? 1) : null;
  const years = useMemo(() => birthYears().map((y) => ({ value: y, label: String(y) })), []);
  // Only the months that keep the child 4–18 in the chosen year (all twelve until a year is chosen).
  const months = useMemo(() => {
    const format = new Intl.DateTimeFormat(lang, { month: 'short' });
    const allowed = draft.birthYear ? birthMonths(draft.birthYear) : Array.from({ length: 12 }, (_, i) => i + 1);
    return allowed.map((month) => {
      const name = format.format(new Date(2021, month - 1, 1)).replace('.', '');
      return { value: month, label: name.charAt(0).toLocaleUpperCase(lang) + name.slice(1) };
    });
  }, [lang, draft.birthYear]);
  const countries = useMemo(
    () => [...COUNTRY_CODES].sort((a, b) => countryName(a, lang).localeCompare(countryName(b, lang), lang)).map((code) => ({ value: code as string, label: countryLabel(code, lang) })),
    [lang],
  );
  const hero = heroOf(draft);
  const pinShort = draft.pin !== '' && !child.pinValid;

  const NICK: Record<NickStatus, string> = {
    idle: '',
    invalid: t('cm.nick.invalid'),
    checking: t('cm.nick.checking'),
    available: t('parent.wizard.nickFree'),
    taken: t('parent.wizard.nickTaken'),
    error: t('cm.nick.error'),
  };
  // Every field answers at its right: a yellow tick or a red cross; what exactly is wrong is the first line behind its
  // «?», which turns red. A nickname too short is wrong only once the parent leaves the field (not while typing it).
  const nickMark: FieldState =
    child.nickStatus === 'available' ? 'ok' : child.nickStatus === 'taken' || (child.nickStatus === 'invalid' && !nickFocused) ? 'bad' : null;
  const nickNote = NICK[child.nickStatus];
  const pinMark: FieldState = child.pinValid ? 'ok' : pinShort && !pinFocused ? 'bad' : null;

  // Under «Далі»: «Налаштувати пізніше» on the first step only, «Назад» on the next two (there is no other way back).
  const later = (
    <button type="button" className={styles.quiet} onClick={() => close('later')}>
      {t('parent.wizard.later')}
    </button>
  );
  const back = (
    <button type="button" className={styles.quiet} onClick={() => go(step - 1)}>
      {t('parent.wizard.back')}
    </button>
  );
  const next = (enabled: boolean, onClick: () => void, label = t('parent.wizard.next'), loading = false) => (
    <Button block variant="accent" onClick={onClick} disabled={!enabled} loading={loading}>
      <span className={styles.nextLabel}>
        {label}
        {!loading && <NextIcon className={styles.nextIcon} />}
      </span>
    </Button>
  );

  const steps: ReactNode[] = [
    // ---- 1: name, country, gender ----
    <div className={styles.step} key="one">
      <h2 className={styles.title} id="child-wizard-title">{t('parent.wizard.title1')}</h2>
      <label className={styles.label} htmlFor="child-wizard-name">{t('parent.wizard.name')}</label>
      <div className={styles.inputWrap}>
        <input
          id="child-wizard-name"
          className={cn(styles.input, draft.name.trim() && styles.inputOk)}
          value={draft.name}
          maxLength={16}
          placeholder={t('parent.wizard.namePlaceholder')}
          // On a phone the keyboard would hide the rest of the step at once: the parent taps the field when ready.
          autoFocus={FINE_POINTER}
          onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
        />
        <FieldMark state={draft.name.trim() ? 'ok' : null} />
      </div>
      <div className={styles.label}>
        <TitleWithInfo info={t('cm.countryInfo')} label={t('cm.country')}>{t('cm.country')}</TitleWithInfo>
      </div>
      <Select value={draft.country} placeholder={t('cm.pickCountry')} label={t('cm.country')} onChange={(country) => setDraft((d) => ({ ...d, country }))} options={countries} />
      <div className={styles.label}>{t('parent.wizard.gender')}</div>
      <div className={styles.genders} role="radiogroup" aria-label={t('parent.wizard.gender')}>
        {GENDERS.map((g) => (
          <button
            key={g}
            type="button"
            role="radio"
            aria-checked={draft.gender === g}
            className={cn(styles.gender, draft.gender === g && styles.genderChosen)}
            // Another gender, other heroes: the pick of step 2 starts again with none chosen.
            onClick={() => setDraft((d) => ({ ...d, gender: g, avatar: d.gender === g ? d.avatar : null }))}
          >
            <GenderIcon gender={g} className={styles.genderIcon} />
            <span>{t(`gender.${g}`)}</span>
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        {next(child.stepOneDone, () => go(1))}
        {later}
      </div>
    </div>,

    // ---- 2: date of birth, hero ----
    <div className={styles.step} key="two">
      <h2 className={styles.title} id="child-wizard-title">{t('parent.wizard.title2', { name: draft.name.trim() })}</h2>
      <div className={styles.label}>
        <TitleWithInfo info={t('cm.birthInfo')} label={t('parent.wizard.birth')}>
          {t('parent.wizard.birth')}
          {age !== null && <span className={styles.age}> · {t('parent.wizard.age', { n: age })}</span>}
        </TitleWithInfo>
      </div>
      <PickStrip
        options={years}
        centre={new Date().getFullYear() - 6}
        value={draft.birthYear}
        label={t('parent.wizard.year')}
        // A month the new year has not (the child would be under 4 or over 18) is chosen again.
        onPick={(birthYear) => setDraft((d) => ({ ...d, birthYear, birthMonth: d.birthMonth && birthMonths(birthYear).includes(d.birthMonth) ? d.birthMonth : null }))}
        onTick={() => play('tick')}
        onTap={() => play('tap')}
      />
      <PickStrip
        // Fewer months (the youngest and the oldest years): a new row, standing on its own middle.
        key={`months-${months[0]?.value}-${months.length}`}
        wide
        options={months}
        centre={months[Math.floor((months.length - 1) / 2)]?.value}
        value={draft.birthMonth}
        label={t('parent.wizard.month')}
        onPick={(birthMonth) => setDraft((d) => ({ ...d, birthMonth }))}
        onTick={() => play('tick')}
        onTap={() => play('tap')}
      />
      <div className={styles.label}>{t('parent.wizard.hero')}</div>
      <div className={styles.heroes} role="radiogroup" aria-label={t('parent.wizard.hero')}>
        {(draft.gender ? AVATARS[draft.gender] : []).map((id, i) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === hero}
            aria-label={t('parent.wizard.heroPick', { n: i + 1 })}
            className={cn(styles.hero, id === hero && styles.heroChosen)}
            onClick={() => setDraft((d) => ({ ...d, avatar: id }))}
          >
            <ChildAvatar id={id} size={74} className={id === hero ? 'loop-bob' : undefined} />
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        {next(child.stepTwoDone, () => go(2))}
        {back}
      </div>
    </div>,

    // ---- 3: nickname, PIN ----
    <div className={styles.step} key="three">
      <h2 className={styles.title} id="child-wizard-title">{t('parent.wizard.title3')}</h2>
      <div className={styles.label}>
        <TitleWithInfo
          alert={nickMark === 'bad'}
          info={
            <>
              {nickNote && <span className={cn(styles.tipNote, styles[`nick_${child.nickStatus}`])}>{nickNote}</span>}
              {/* The rules once: a nickname too short already says them in red. */}
              {child.nickStatus !== 'invalid' && (
                <>
                  {t('cm.nick.idle')}
                  <br />
                </>
              )}
              {t('parent.wizard.nickInfo')}
            </>
          }
          label={t('parent.wizard.nick')}
        >
          {t('parent.wizard.nick')}
        </TitleWithInfo>
      </div>
      <div className={styles.inputWrap}>
        <input
          className={cn(styles.input, nickMark === 'ok' && styles.inputOk, nickMark === 'bad' && styles.inputBad)}
          onFocus={() => setNickFocused(true)}
          onBlur={() => setNickFocused(false)}
          value={draft.nickname}
          maxLength={12}
          placeholder={t('parent.wizard.nickPlaceholder')}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-label={t('parent.wizard.nick')}
          aria-required="true"
          onChange={(e) => setDraft((d) => ({ ...d, nickname: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 12) }))}
        />
        <FieldMark state={nickMark} />
      </div>
      <div className={styles.label}>
        <TitleWithInfo
          alert={pinMark === 'bad'}
          info={
            <>
              {pinMark === 'bad' && <span className={cn(styles.tipNote, styles.nick_taken)}>{t('parent.wizard.pinShort')}</span>}
              {t('parent.wizard.pinHint')}
            </>
          }
          label={t('parent.wizard.pin')}
        >
          {t('parent.wizard.pin')}
        </TitleWithInfo>
      </div>
      <PinCells
        value={draft.pin}
        onChange={(pin) => setDraft((d) => ({ ...d, pin }))}
        label={t('parent.wizard.pin')}
        showLabel={t('parent.wizard.pinShow')}
        hideLabel={t('parent.wizard.pinHide')}
        invalid={pinShort}
        mark={pinMark}
        onFocusChange={setPinFocused}
      />
      {/* What the marks say, for a screen reader (the words themselves are behind «?»). */}
      <p className={styles.srOnly} aria-live="polite">
        {[nickNote, pinMark === 'bad' ? t('parent.wizard.pinShort') : ''].filter(Boolean).join(' ')}
      </p>
      {child.error && <p className={cn(styles.status, styles.nick_taken)} role="alert">{child.error}</p>}
      <div className={styles.actions}>
        {next(child.stepThreeDone, () => void create(), child.creating ? t('parent.wizard.creating') : t('parent.wizard.create'), child.creating)}
        {back}
      </div>
    </div>,

    // ---- Done: the bridge into the first game ----
    <div className={cn(styles.step, styles.done)} key="done">
      <h2 className={styles.doneTitle} id="child-wizard-title">
        <Sparkle /> {t('parent.wizard.doneTitle')} <Sparkle />
      </h2>
      <p className={styles.doneText}>{t('parent.wizard.doneText')}</p>
      <div className={styles.galaxy} aria-hidden>
        <span className={styles.galaxyGlow} />
        <FlyingStars />
        {[[12, 30], [84, 22], [90, 70], [8, 78], [50, 4]].map(([x, y], i) => (
          <svg key={i} className={styles.twinkle} viewBox="-10 -10 20 20" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.4}s` }}>
            <path d={STAR} fill="#fde047" />
          </svg>
        ))}
        {hero && <ChildAvatar id={hero} size={132} className={styles.doneAvatar} />}
      </div>
      <p className={styles.doneName}>
        {draft.name.trim()}
        {draft.nickname && <span className={styles.doneNick}> @{draft.nickname}</span>}
      </p>
      {launchError && <p className={cn(styles.status, styles.nick_taken)} role="alert">{t('parent.wizard.launchFailed')}</p>}
      <div className={styles.actions}>
        <motion.button
          type="button"
          className={`${styles.play} pulsar-warm`}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => void launch(e.currentTarget)}
          disabled={burst !== null || launching}
        >
          {t('parent.wizard.play')}
          <CheckIcon className={`pulsar-warm-check ${styles.playCheck}`} />
        </motion.button>
        <button type="button" className={styles.quiet} onClick={() => close('stay')}>
          {t('parent.wizard.stay')}
        </button>
      </div>
    </div>,
  ];

  return createPortal(
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className={`${styles.overlay} modal-layer`}
            style={screen ? { top: screen.top, height: screen.height, bottom: 'auto' } : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              ref={sheet}
              className={cn(styles.sheet, done && styles.sheetDone)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="child-wizard-title"
              initial={perf.lite ? { y: 28 } : { y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={perf.lite ? { y: 28 } : { y: 60, opacity: 0 }}
              transition={perf.lite ? { duration: 0.18, ease: 'easeOut' } : { type: 'spring', stiffness: 320, damping: 30 }}
            >
              {!done && (
                <div className={styles.head}>
                  <WizardProgress step={step} label={t('parent.wizard.stepOf', { n: step + 1 })} />
                </div>
              )}
              <div className={styles.viewport}>
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.div
                    key={step}
                    className={styles.page}
                    custom={dir}
                    variants={SLIDE}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: perf.lite ? 0.15 : 0.32, ease: [0.3, 0.7, 0.2, 1] }}
                  >
                    {steps[step]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {burst && <StarBurst x={burst.x} y={burst.y} sheet={sheet.current} label={t('parent.wizard.launching')} />}
    </>,
    document.body,
  );
}

function Sparkle() {
  return (
    <svg className={styles.sparkle} viewBox="-10 -10 20 20" aria-hidden focusable="false">
      <path d={STAR} fill="#fde047" />
    </svg>
  );
}

/**
 * Stars flying out of the nebula once the profile is made: four-pointed ones of gold, white, cyan and lilac, each
 * from near the child out in its own direction, turning a little and fading on the way (fewer on a weaker device).
 */
function FlyingStars() {
  const stars = useMemo(() => {
    const colours = ['#fde047', '#ffffff', '#fde047', '#67e8f9', '#c4b5fd', '#fef3c7'];
    const count = perf.lite ? DONE_STARS.countLite : DONE_STARS.count;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const reach = DONE_STARS.reachMin + Math.random() * (DONE_STARS.reachMax - DONE_STARS.reachMin);
      return {
        dx: Math.cos(angle) * reach,
        dy: Math.sin(angle) * reach,
        size: 8 + Math.random() * 12,
        delay: Math.random() * DONE_STARS.delayMaxMs,
        spin: (Math.random() - 0.5) * 240,
        colour: colours[i % colours.length],
      };
    });
  }, []);
  return (
    <>
      {stars.map((s, i) => (
        <svg
          key={i}
          className={styles.flyingStar}
          viewBox="-10 -10 20 20"
          style={{ width: s.size, height: s.size, animationDelay: `${s.delay}ms`, animationDuration: `${DONE_STARS.flightMs}ms`, '--dx': `${s.dx}px`, '--dy': `${s.dy}px`, '--spin': `${s.spin}deg`, '--glow': s.colour } as CSSProperties}
        >
          <path d={STAR} fill={s.colour} />
        </svg>
      ))}
    </>
  );
}
