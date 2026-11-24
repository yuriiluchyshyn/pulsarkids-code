import { useEffect, useState } from 'react';
import { useT } from '@/core/translator';
import { promoApi, referralApi, type PromoReward } from '@/core/account/api/client';
import { cleanPromo } from '@/core/app/promo';
import styles from './LoginPage.module.css';

/** The promo code of a partner's link this page was opened with (`?promo=CODE`), or null. Read once. */
export function promoOfAddress(): string | null {
  return cleanPromo(new URLSearchParams(window.location.search).get('promo'));
}

/**
 * «✨ Партнерське запрошення …» — what a partner's link (`…/parent-login?promo=OLENA_FREE`) promises, said before the
 * parent goes on to sign up (spec v2.0 §3.3). The code itself is already kept on the device (`core/app/promo.ts`)
 * and goes with the sign-in; a code that can no longer be taken never stops anyone.
 */
export function PromoBanner({ code }: { code: string }) {
  const t = useT();
  const [state, setState] = useState<{ valid: boolean; reward: PromoReward | null } | null>(null);

  useEffect(() => {
    let alive = true;
    promoApi
      .check(code)
      .then((answer) => alive && setState({ valid: answer.valid, reward: answer.reward }))
      .catch(() => alive && setState({ valid: true, reward: null }));
    return () => {
      alive = false;
    };
  }, [code]);

  if (!state) return null;
  const text = !state.valid ? t('parentLogin.promo.invalid', { code }) : state.reward === 'lifetime_free' ? t('parentLogin.promo.lifetime', { code }) : t('parentLogin.promo.code', { code });
  return (
    <p className={styles.promo} role="status">
      {text}
    </p>
  );
}

/**
 * «Вашу родину запросили…» — what a friend's invitation link (`…/parent-login?ref=tok_…`, «Подарунки друзів») says
 * before the parent goes on to sign up. The token is already kept on the device (`core/app/referral.ts`); an expired
 * one is said gently and never stops anyone.
 */
export function InviteBanner({ token }: { token: string }) {
  const t = useT();
  const [state, setState] = useState<{ valid: boolean; childName: string | null } | null>(null);
  useEffect(() => {
    let alive = true;
    referralApi
      .invite(token)
      .then((a) => alive && setState({ valid: a.valid, childName: a.childName }))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [token]);
  if (!state) return null;
  return (
    <p className={styles.promo} role="status">
      {state.valid ? t('parentLogin.invite.valid', { child: state.childName ?? '' }) : t('parentLogin.invite.expired')}
    </p>
  );
}
