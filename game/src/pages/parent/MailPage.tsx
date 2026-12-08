import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useLang, useT } from '@/core/translator';
import { paidPlan, planName } from '@pulsar/plans';
import { useAllowance, usePlan } from '@/core/account/billing/usePlan';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { ApiError, mailApi, type MailAsker, type MailSwitches } from '@/core/account/api/client';
import { portalUrl } from '@/core/app/portal';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import styles from './MailPage.module.css';

const LINK_PARAM = 't';

/** The letters a parent can switch on and off: the weekly digest, the news, tips and offers (apart since 2026-11-25). */
const FIELDS = ['digest', 'lockedGames', 'marketing', 'offers'] as const;
type Field = (typeof FIELDS)[number];

/**
 * «Розсилка» (spec v2.0 §1.3) — which letters the parent gets: the weekly digest of the children's progress and the
 * news. Every letter's «Відписатися» leads here with its own token (`?t=…`), so the page opens with no sign-in and
 * shows only these switches (the address masked); a signed-in parent reaches it from the cabinet. Each switch is
 * saved at once (backend `mail/`, `docs/architecture/emails.md`).
 */
export function MailPage() {
  const query = useMemo(() => new URLSearchParams(window.location.search), []);
  const address = query.get('e');
  const signature = query.get('s');
  if (address && signature) return <StopPage address={address} signature={signature} />;
  return <Switches />;
}

/**
 * A letter to an address that is no account (an invitation from a friend's family) leads here with `?e=&s=`: one
 * button, and Pulsar Kids writes to that address no more.
 */
function StopPage({ address, signature }: { address: string; signature: string }) {
  const t = useT();
  usePageMeta({ title: t('mail.stop.title') });
  const [state, setState] = useState<'ask' | 'done' | 'bad'>('ask');
  const stop = async () => {
    try {
      await mailApi.stop(address, signature);
      setState('done');
    } catch {
      setState('bad');
    }
  };
  return (
    <div className="page stack">
      <SubPageHeader title={t('mail.stop.title')} icon="✉️" backTo={null} />
      <div className={styles.card}>
        {state === 'done' ? (
          <p>{t('mail.stop.done')}</p>
        ) : state === 'bad' ? (
          <p>{t('mail.badLink')}</p>
        ) : (
          <>
            <p className={styles.intro}>{t('mail.stop.text', { email: address })}</p>
            <button type="button" className={styles.button} onClick={() => void stop()}>
              {t('mail.stop.button')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Switches() {
  const t = useT();
  usePageMeta({ title: t('mail.title') });
  const token = useAuthStore((s) => s.token);
  const lang = useLang();
  // The weekly letter is Family's: a parent of Basic (signed in) is told so beside its switch — the server sends none.
  const { progress: restricted } = useAllowance();
  const { state: plan, catalog, load } = usePlan();
  useEffect(() => {
    if (token && !plan) void load(token);
  }, [token, plan, load]);
  const paid = catalog ? paidPlan(catalog) : undefined;
  const isChild = useAuthStore((s) => s.childId) !== null;
  const link = useMemo(() => new URLSearchParams(window.location.search).get(LINK_PARAM), []);
  const asker: MailAsker | null = link ? { link } : token && !isChild ? { token } : null;

  const [switches, setSwitches] = useState<MailSwitches | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'bad' | 'unavailable'>('loading');
  /** The switch being saved now, and how the last save of each ended — said beside that switch, not under the list. */
  const [saving, setSaving] = useState<Field | null>(null);
  const [saved, setSaved] = useState<{ field: Field; ok: boolean } | null>(null);

  useEffect(() => {
    if (!asker) return;
    mailApi
      .read(asker)
      .then((answer) => {
        setSwitches(answer);
        setState('ready');
      })
      // Brevo, which keeps the switches, out of reach: the link is fine, the page says so.
      .catch((err) => setState(err instanceof ApiError && err.code === 'subscriptions_unavailable' ? 'unavailable' : 'bad'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link, token]);

  if (!asker) return <Navigate to="/parent-login" replace />;

  const change = async (field: Field, on: boolean) => {
    if (!switches || saving) return;
    setSwitches({ ...switches, [field]: on });
    setSaving(field);
    setSaved(null);
    try {
      setSwitches(await mailApi.save(asker, { [field]: on }));
      setSaved({ field, ok: true });
    } catch {
      setSwitches(switches);
      setSaved({ field, ok: false });
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="page stack">
      <SubPageHeader title={t('mail.title')} icon="✉️" backTo={token && !isChild ? '/parent' : null} backLabel={t('mail.back')} />
      {state === 'loading' && <SpaceLoader />}
      {state === 'unavailable' && (
        <div className={styles.card}>
          <p>{t('mail.unavailable')}</p>
        </div>
      )}
      {state === 'bad' && (
        <div className={styles.card}>
          <p>{t('mail.badLink')}</p>
          <a className={styles.button} href={portalUrl('parent', '/parent-login')}>
            {t('mail.signIn')}
          </a>
        </div>
      )}
      {switches && state === 'ready' && (
        <div className={styles.card}>
          <p className={styles.intro}>{t('mail.intro', { email: switches.email })}</p>
          {FIELDS.map((field) => (
            <label key={field} className={styles.row}>
              <input type="checkbox" checked={switches[field]} disabled={saving !== null} onChange={(e) => void change(field, e.target.checked)} />
              <span>
                <strong>
                  {t(`mail.${field}.label`)}
                  {/* How this switch's save went, beside it: a small wait, then «saved» that fades. */}
                  {saving === field && <span className={styles.saving} role="status" aria-label={t('mail.saving')} />}
                  {saved?.field === field && (
                    <span key={`${field}-${switches[field]}`} className={saved.ok ? styles.savedTag : styles.failedTag} role="status">
                      {saved.ok ? t('mail.saved') : t('mail.failed')}
                    </span>
                  )}
                </strong>
                <small>{t(`mail.${field}.hint`)}</small>
                {field === 'digest' && restricted && <small><FeatureIcon id="lock" /> {t('billing.lock.digest', { paid: paid ? planName(paid, lang) : '' })}</small>}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
