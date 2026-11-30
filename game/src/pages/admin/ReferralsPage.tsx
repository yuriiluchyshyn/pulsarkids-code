import { useEffect, useMemo, useState } from 'react';
import { referralApi, type AdminReferral, type ReferralChannel, type ReferralStatus } from '@/core/account/api/client';
import { PLANET_IDS } from '@/core/child/world/planetWorlds';
import { giftsOf } from '@/core/child/world/friendGifts';
import WORLD from '@/locales/app/uk/world.json';
import { errorText, formatMoment } from './shared';
import { SortTable, type Column } from './Table';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';

const CHANNEL: Record<ReferralChannel, string> = { email: '✉️ Email', sms_native: '📱 SMS (з телефона батьків)', copy_link: '📋 Копія', messenger_share: '💬 Месенджер', qr: '📷 QR' };
const STATUS: Record<ReferralStatus, string> = { sent: '📤 надіслано', clicked: '👀 відкрито посилання', completed: '🎁 чекає розпакування', claimed: '✅ відкрито', expired: '⌛ анульовано' };

/**
 * «🎁 Запрошення» (`/admin/referrals`, spec v3.0 §6; backend `referral/`): every invitation of «Подарунки друзів» —
 * who sent it, for which child and gift, by which way, to whom, and where it is now.
 */
export function ReferralsPage({ adminKey }: { adminKey: string }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof referralApi.admin>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    referralApi.admin(adminKey).then(setData).catch((err) => setError(errorText(err)));
  }, [adminKey]);

  const columns: Column<AdminReferral>[] = useMemo(
    () => [
      { id: 'id', label: 'ID / створено', value: (r) => r.id, render: (r) => <span>#{r.id} <span className={styles.meta}>{formatMoment(r.createdAt)}{r.expiredAt ? ` · анульовано ${formatMoment(r.expiredAt)}` : ''}</span></span> },
      { id: 'parent', label: 'Батьки', value: (r) => r.inviterEmail ?? '', render: (r) => `${r.inviterEmail ?? '—'} (#${r.inviterParentId})` },
      { id: 'child', label: 'Дитина', value: (r) => r.childName ?? '', render: (r) => `${r.childName ?? '—'}${r.childNickname ? ` @${r.childNickname}` : ''}` },
      {
        id: 'gift',
        label: 'Планета → подарунок',
        value: (r) => r.planet * 10 + r.slot,
        render: (r) => `${(WORLD.world.PLANET_NAMES as Record<string, string>)[PLANET_IDS[r.planet - 1]] ?? r.planet} → №${r.slot} «${giftsOf(r.planet, 'uk')[r.slot - 1]?.name ?? '?'}»`,
      },
      { id: 'channel', label: 'Канал і отримувач', value: (r) => r.channel, render: (r) => `${CHANNEL[r.channel]}${r.recipientName ? ` · ${r.recipientName}` : ''}${r.recipientEmail ? ` · ${r.recipientEmail}` : ''} · ${r.locale.toUpperCase()}` },
      { id: 'status', label: 'Статус', value: (r) => r.status, render: (r) => STATUS[r.status] ?? r.status },
      { id: 'invited', label: 'Запрошений акаунт', value: (r) => r.invitedEmail ?? '', render: (r) => (r.invitedEmail ? `${r.invitedEmail} · ${formatMoment(r.invitedAt)}` : '—') },
    ],
    [],
  );

  if (!data)
    return (
      <div className={styles.page}>
        <PageHead icon="gift" title="Запрошення" />
        <p className={error ? styles.noteErr : styles.meta}>{error ?? 'Завантаження…'}</p>
      </div>
    );
  const c = data.counts;
  return (
    <div className={styles.page}>
      <PageHead
        icon="gift"
        title="Запрошення"
        totals={
          <>
            <span>Усього: {c.total}</span>
            <span>Реєстрацій: {c.completed + c.claimed} ({c.conversion} %)</span>
            <span>Активні: {c.sent + c.clicked}</span>
            <span>Анульовані: {c.expired}</span>
            <span>Чекають розпакування: {c.completed}</span>
            <span>Відкрито: {c.claimed}</span>
          </>
        }
      />
      {data.referrals.length === 0 ? (
        <p className={styles.empty}>Запрошень ще не було.</p>
      ) : (
        <SortTable columns={columns} rows={data.referrals} rowKey={(r) => r.id} initial={{ by: 'id', desc: true }} rowClass={(r) => (r.status === 'expired' ? styles.rowOff : undefined)} />
      )}
    </div>
  );
}
