import { useLang, useT } from '@/core/translator';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import { useEffect, useRef, useState } from 'react';
import {
  useGameStore,
  selectNicknameTaken,
  type Gender,
} from '@/core/child/store/useGameStore';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { api, ApiError } from '@/core/account/api/client';
import { saveState } from '@/core/account/sync/saveState';
import { ChildIcon } from '@/components/ui/ChildIcon';
import { Button } from '@/components/ui/Button';
import { CabinetButton } from '@/components/ui/CabinetButton';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { GenderIcon } from '@/components/ui/GenderIcon';
import { Chip } from '@/components/ui/Chip';
import { Modal } from '@/components/ui/Modal';
import { AddChildrenDialog } from '@/components/paywall/AddChildrenDialog';
import { usePlan, useAllowance } from '@/core/account/billing/usePlan';
import styles from './Parent.module.css';
import { ParentsIcon } from '@/components/ui/ParentsIcon';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { blocking } from '@/core/app/busy';
import { Select } from '@/components/ui/Select';
import { birthYears, monthNames } from '@/core/utils/age';
import { COUNTRY_CODES, countryLabel, countryName } from '@/core/app/countries';

const NICKNAME_RE = /^[a-z0-9_]{3,12}$/;

const GENDER_OPTIONS: { id: Gender }[] = [{ id: 'girl' }, { id: 'boy' }];

type NickStatus = 'idle' | 'invalid' | 'checking' | 'available' | 'taken' | 'error';

interface NewChild {
  name: string;
  nickname: string;
  pin: string;
  /** Required, with nothing chosen at first: a guessed age or gender would pass for the parent's answer. */
  gender: Gender | null;
  birthMonth: number | null;
  birthYear: number | null;
  /** The family's country (`parentCountry`): the one the account already has, the parent may change it. */
  country: string | null;
}

const BLANK: NewChild = {
  name: '',
  nickname: '',
  pin: '',
  gender: null,
  birthMonth: null,
  birthYear: null,
  country: null,
};

/**
 * Multi-child management (Tech Spec v2.1 US-1): the family roster with
 * "+ Додати дитину" in its header (Spec v2.6 §3). Each child has a unique nickname (validated live
 * against the whole platform) and a simple PIN. Tapping a child selects it so
 * the settings below edit that child.
 */
export function ChildManager({
  onCreated,
  addSignal = 0,
  formOnly = false,
}: {
  /** The profile was made and saved on the server. */
  onCreated?: () => void;
  /** Each new value opens the form of a new child (the first child's wizard, `FirstChildWizard`; a free seat of the subscription's page). */
  addSignal?: number;
  /** Only the windows (the new child's form and what may come before it), with no roster — the subscription's page. */
  formOnly?: boolean;
} = {}) {
  const lang = useLang();
  const t = useT();
  const children = useGameStore((s) => s.children);
  const activeChildId = useGameStore((s) => s.activeChildId);
  const addChild = useGameStore((s) => s.addChild);
  const removeChild = useGameStore((s) => s.removeChild);
  const setActiveChild = useGameStore((s) => s.setActiveChild);
  const token = useAuthStore((s) => s.token);

  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<NewChild>(BLANK);
  const [nickStatus, setNickStatus] = useState<NickStatus>('idle');
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  /** The places the plan had when the window for more of them was opened; null — it is not open. */
  const [toppingUp, setToppingUp] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const checkSeq = useRef(0);

  // With the paid mode on, a child beyond the plan is the plan's to give (the server holds the same limit: a save that adds
  // one is refused). No plan and the free plan are the same: one child — the offer shows the plans. Family has as many
  // as it has places — when they are full the parent chooses how many to add, and pays the difference.
  const { state: plan, catalog, ask, setState: setPlanState } = usePlan();
  const { children: room, goals: noGoals } = useAllowance();
  const restricted = plan?.access !== 'family';

  /** The form of a new child. */
  const startAdd = () => {
    setCreateError(null);
    setDraft({ ...BLANK, country: useGameStore.getState().parentCountry ?? null });
    setNickStatus('idle');
    setAdding(true);
  };

  const openAdd = () => {
    if (room !== null && children.length >= room) {
      // First the window of what the step gives (`UpsellDialog`), then the payment or the window of more places.
      if (restricted) ask({ kind: 'upgrade', perk: 'children' });
      else if (plan?.plan) {
        const places = plan.plan.children ?? room;
        ask({ kind: 'seat', nth: children.length + 1, go: () => setToppingUp(places) });
      }
      return;
    }
    startAdd();
  };

  useEffect(() => {
    if (addSignal > 0) openAdd();
  }, [addSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live nickname validation: charset → within-account → backend uniqueness.
  useEffect(() => {
    if (!adding) return;
    const nick = draft.nickname.trim().toLowerCase();
    if (!nick) {
      setNickStatus('idle');
      return;
    }
    if (!NICKNAME_RE.test(nick)) {
      setNickStatus('invalid');
      return;
    }
    if (selectNicknameTaken(useGameStore.getState(), nick)) {
      setNickStatus('taken');
      return;
    }
    setNickStatus('checking');
    const seq = ++checkSeq.current;
    const timer = window.setTimeout(async () => {
      if (!token) {
        // Offline / no session: fall back to the local check already passed.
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
    }, 400);
    return () => window.clearTimeout(timer);
  }, [draft.nickname, adding, token]);

  // A new profile needs its PIN: the child signs in with the nickname and these 4 digits, so «Створити профіль»
  // stays off until all four are there. Only a typed-but-short PIN is called out; an empty field just waits.
  const pinValid = /^\d{4}$/.test(draft.pin);
  const pinShort = draft.pin !== '' && !pinValid;
  const canSave =
    draft.name.trim().length > 0 &&
    NICKNAME_RE.test(draft.nickname.trim().toLowerCase()) &&
    (nickStatus === 'available' || nickStatus === 'error') &&
    pinValid &&
    draft.birthMonth !== null &&
    draft.birthYear !== null &&
    draft.gender !== null &&
    draft.country !== null;

  /**
   * «Створити профіль» makes the profile for real: it is sent to the server at once (the cabinet's
   * «Зберегти зміни» is for the settings, not for this). If the server refuses — no room for the child in
   * the plan, no connection — the profile is taken back and the window says why.
   */
  const save = async () => {
    if (!canSave || creating || draft.gender === null || draft.birthMonth === null || draft.birthYear === null || draft.country === null) return;
    const before = useGameStore.getState().activeChildId;
    const countryBefore = useGameStore.getState().parentCountry ?? null;
    // The family's country goes to the server with the new child, in the same save.
    useGameStore.getState().setParentCountry(draft.country);
    const id = addChild({
      lang,
      profile: {
        name: draft.name,
        nickname: draft.nickname,
        pin: draft.pin,
        gender: draft.gender,
        birthMonth: draft.birthMonth,
        birthYear: draft.birthYear,
      },
    });
    // Goals are the plan's perk: a new child on the free plan starts with none (the server keeps none for it either).
    if (noGoals) useGameStore.getState().setMilestones([]);
    if (!token || !id) {
      setCreateError(t('cm.createFailed'));
      if (id) removeChild(id);
      useGameStore.getState().setParentCountry(countryBefore);
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      // A new child is saved while the parent waits (the profile must exist before its game opens).
      await blocking(saveState(token));
      track(AnalyticsEvent.ChildCreated, { [AnalyticsParam.Children]: useGameStore.getState().children.length });
      onCreated?.();
      setAdding(false);
    } catch (err) {
      removeChild(id);
      useGameStore.getState().setParentCountry(countryBefore);
      if (before && useGameStore.getState().children.some((c) => c.id === before)) setActiveChild(before);
      setCreateError((err instanceof ApiError && err.text) || t('cm.createFailed'));
    } finally {
      setCreating(false);
    }
  };

  const NICK_MESSAGE: Record<NickStatus, string> = {
    idle: t('cm.nick.idle'),
    invalid: t('cm.nick.invalid'),
    checking: t('cm.nick.checking'),
    available: t('cm.nick.available'),
    taken: t('cm.nick.taken'),
    error: t('cm.nick.error'),
  };

  // The windows are portals: a roster-less mount draws nothing of its own on the page.
  return (
    <section className={formOnly ? undefined : styles.section}>
      {!formOnly && (
      <>
      {/* The section's own header: its title, and «+ Додати дитину» at its right (Spec v2.6 §3). */}
      <div className={styles.sectionHead}>
        <h3 className={styles.sectionTitle}>
          <TitleWithInfo label={t('cm.title')} info={t('cm.hint')}>
            <ParentsIcon /> {t('cm.title')}
          </TitleWithInfo>
        </h3>
        <CabinetButton icon="plus" onClick={openAdd}>
          {t('cm.add')}
        </CabinetButton>
      </div>

      <div className={styles.childrenGrid}>
        {children.map((c) => (
          <div
            key={c.id}
            className={`${styles.childCard} ${c.id === activeChildId ? styles.childCardActive : ''}`}
          >
            <button
              type="button"
              className={styles.childPick}
              onClick={() => setActiveChild(c.id)}
              aria-label={t('cm.edit', { name: c.profile.name })}
            >
              <GenderIcon gender={c.profile.gender} className={styles.childAvatar} />
              <span className={styles.childName}>{c.profile.name}</span>
              {c.profile.nickname && <span className={styles.childNick}>@{c.profile.nickname}</span>}
              {c.id === activeChildId && <span className={styles.activeTag}>{t('cm.editing')}</span>}
            </button>
            <button
              type="button"
              className={styles.childRemove}
              onClick={() => setConfirmRemove(c.id)}
              aria-label={t('cm.remove', { name: c.profile.name })}
            >
              <FeatureIcon id="trash" />
            </button>
          </div>
        ))}
      </div>
      </>
      )}

      {/* ---- Family, every place taken: how many more children? (then the amount due, then the payment) ---- */}
      {toppingUp !== null && token && plan?.plan && (
        <AddChildrenDialog
          token={token}
          current={plan.plan.children ?? toppingUp}
          period={plan.plan.period ?? 'year'}
          region={plan.plan.region}
          catalog={catalog}
          onClose={() => {
            const before = toppingUp;
            setToppingUp(null);
            // The places grew: on to the new child's form.
            if ((usePlan.getState().state?.plan?.children ?? 0) > before) startAdd();
          }}
          onDone={(next) => setPlanState(next)}
        />
      )}

      {/* ---- No plan chosen yet: what the family gets, one button, no ✕ ---- */}

      {/* ---- Add child ---- */}
      <Modal open={adding} onClose={() => setAdding(false)} title={t('cm.new')} icon={<ChildIcon />} compact>
        <div className="stack">
          <div>
            <label className={styles.fieldLabel}>{t('parent.profile.name')}</label>
            <input
              className={styles.textInput}
              value={draft.name}
              maxLength={16}
              placeholder={t('cm.namePlaceholder')}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              aria-label={t('parent.profile.nameLabel')}
            />
          </div>

          <div>
            <label className={styles.fieldLabel}>{t('parent.profile.nick')}</label>
            <input
              className={styles.textInput}
              value={draft.nickname}
              maxLength={12}
              placeholder={t('childLogin.nickPlaceholder')}
              autoCapitalize="none"
              autoCorrect="off"
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  nickname: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 12),
                }))
              }
              aria-label={t('parent.profile.nickShort')}
            />
            <p className={`${styles.nickStatus} ${styles[`nick_${nickStatus}`] ?? ''}`}>
              {NICK_MESSAGE[nickStatus]}
            </p>
          </div>

          <div>
            <label className={styles.fieldLabel}>{t('parent.profile.pin')}</label>
            <input
              className={styles.textInput}
              value={draft.pin}
              inputMode="numeric"
              maxLength={4}
              placeholder={t('parent.profile.pinPlaceholder')}
              onChange={(e) =>
                setDraft((d) => ({ ...d, pin: e.target.value.replace(/\D/g, '').slice(0, 4) }))
              }
              aria-label={t('parent.profile.pinLabel')}
              aria-required="true"
              aria-invalid={pinShort}
            />
            <p className={styles.nickStatus}>
              {pinShort ? t('cm.pinBad') : t('cm.pinOk')}
            </p>
          </div>

          <div>
            <div className={styles.fieldLabel}>
              <TitleWithInfo info={t('cm.countryInfo')}>{t('cm.country')}</TitleWithInfo>
            </div>
            <Select
              value={draft.country}
              placeholder={t('cm.pickCountry')}
              label={t('cm.country')}
              onChange={(country) => setDraft((d) => ({ ...d, country }))}
              options={[...COUNTRY_CODES]
                .sort((a, b) => countryName(a, lang).localeCompare(countryName(b, lang), lang))
                .map((code) => ({ value: code as string, label: countryLabel(code, lang) }))}
            />
          </div>

          <div>
            <div className={styles.fieldLabel}>
              <TitleWithInfo info={t('cm.birthInfo')}>{t('parent.profile.birth')}</TitleWithInfo>
            </div>
            <div className={styles.inline}>
              <Select
                value={draft.birthMonth}
                placeholder={t('cm.pickMonth')}
                label={t('parent.profile.birthMonth')}
                onChange={(birthMonth) => setDraft((d) => ({ ...d, birthMonth }))}
                options={monthNames(lang).map((name, i) => ({ value: i + 1, label: name }))}
              />
              <Select
                value={draft.birthYear}
                placeholder={t('cm.pickYear')}
                label={t('parent.profile.birthYear')}
                onChange={(birthYear) => setDraft((d) => ({ ...d, birthYear }))}
                options={birthYears().map((y) => ({ value: y, label: String(y) }))}
              />
            </div>
          </div>

          <div>
            <label className={styles.fieldLabel}>{t('parent.profile.gender')}</label>
            <div className={styles.chipRow}>
              {GENDER_OPTIONS.map((g) => (
                <Chip
                  key={g.id}
                  size="sm"
                  icon={<GenderIcon gender={g.id} />}
                  label={t(`gender.${g.id}`)}
                  active={draft.gender === g.id}
                  onClick={() => setDraft((d) => ({ ...d, gender: g.id }))}
                />
              ))}
            </div>
          </div>

          {createError && (
            <p className={styles.nickStatus} role="alert" style={{ color: '#f87171' }}>
              {createError}
            </p>
          )}

          {/* The wait for the server turns on this button, not over the window. */}
          <Button block size="sm" icon={<FeatureIcon id="free" />} onClick={() => void save()} disabled={!canSave} loading={creating}>
            {creating ? t('cm.creating') : t('cm.create')}
          </Button>
        </div>
      </Modal>

      {/* ---- Remove confirm ---- */}
      <Modal open={confirmRemove !== null} onClose={() => setConfirmRemove(null)} title={t('cm.removeTitle')} icon={<FeatureIcon id="trash" />} compact>
        <p className={styles.hint}>{t('cm.removeHint')}</p>
        <div className="stack">
          <Button
            block
            size="sm"
            icon={<FeatureIcon id="trash" />}
            onClick={() => {
              if (confirmRemove) removeChild(confirmRemove);
              setConfirmRemove(null);
            }}
          >
            {t('cm.removeYes')}
          </Button>
          <Button block size="sm" variant="ghost" onClick={() => setConfirmRemove(null)}>
            {t('common.cancel')}
          </Button>
        </div>
      </Modal>
    </section>
  );
}
