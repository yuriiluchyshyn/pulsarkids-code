import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { promoApi, type PromoAudience, type PromoCodeView, type PromoDraft, type PromoReward } from '@/core/account/api/client';
import { getPortal, portalUrl } from '@/core/app/portal';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { errorText, formatDate, formatMoment } from './shared';
import { CopyButton, SortTable, type Column } from './Table';
import styles from './Admin.module.css';

const AUDIENCE: Record<PromoAudience, string> = {
  blogger: 'Блогер / інфлюенсер',
  expert_partner: 'Логопед, вихователь, дитячий центр',
  subscriber_promo: 'Підписники блогера',
  friends_family: 'Друзі, команда, тестувальники',
};

const REWARD: Record<PromoReward, string> = {
  lifetime_vip: '👑 Довічний VIP (пейвол ніколи)',
  zero_price_checkout: '🆓 100 % знижка на оплату',
  percent_discount: '％ Відсоткова знижка',
  extended_trial: '⏳ Додаткові дні тріалу',
};

/** The parents' sign-in with the code in it — what is handed out. A code with a Stripe offer carries it on to the paywall. */
function promoUrl(code: string, offerCode: string | null): string {
  const query = new URLSearchParams({ promo: code });
  if (offerCode) query.set('offer', offerCode);
  const path = `/parent-login?${query}`;
  return getPortal() === 'dev' ? `${window.location.origin}${path}` : portalUrl('parent', path);
}

/** How many games there are now — the Direct message says it, so it is counted, never typed. */
function gamesCount(): number {
  return moduleRegistry.getAll().reduce((sum, m) => sum + m.subCategories.length, 0);
}

/** The approved message to a blogger (spec v2.0 §3.2), with the name, the topic, the link and the code put in. */
function directText(name: string, topic: string, code: string, url: string, vip: boolean): string {
  const gift = vip ? 'автоматично активує для вас довічний безкоштовний доступ до всіх преміум-функцій проєкту' : 'закріпиться за вашим акаунтом';
  return [
    `Вітаю, ${name || '[Ім’я]'}! Дуже подобається ваш блог, особливо ваші добірки ${topic || '[ігор / порад для батьків / вправ з мовлення]'}.`,
    `Я зараз запускаю освітній проєкт для дітей 4–10 років — Pulsar Kids (pulsarkids.com). Це ${gamesCount()} розвивальних ігор (логіка, математика, астрономія, мови) з озвучкою українською, польською та англійською, повністю без реклами та зі «здоровим таймером», щоб дитина не перевтомлювалась.`,
    `Оскільки ви чудово розумієтесь на розвитку дітей, мені дуже цінна ваша експертна думка. Буду радий, якщо ви з дітьми спробуєте платформу за цим персональним запрошенням: ${url} (промокод ${code} ${gift}).`,
    'Якщо вам справді сподобається і ви захочете поділитися платформою в сторіс як корисною безкоштовною знахідкою — буду безмежно вдячний, а з мене також персональний промокод для ваших підписників!',
  ].join('\n\n');
}

interface Draft {
  id?: number;
  code: string;
  audience: PromoAudience;
  reward: PromoReward;
  discountPercent: string;
  trialDays: string;
  offerCode: string;
  maxUses: string;
  expiresAt: string;
  note: string;
}

const EMPTY: Draft = { code: '', audience: 'blogger', reward: 'lifetime_vip', discountPercent: '20', trialDays: '30', offerCode: '', maxUses: '1', expiresAt: '', note: '' };

const num = (text: string): number | null => (text.trim() === '' ? null : Math.round(Number(text)));

function draftOf(code: PromoCodeView): Draft {
  return {
    id: code.id,
    code: code.code,
    audience: code.audience,
    reward: code.reward,
    discountPercent: String(code.discountPercent ?? 20),
    trialDays: String(code.trialDays ?? 30),
    offerCode: code.offerCode ?? '',
    maxUses: code.maxUses == null ? '' : String(code.maxUses),
    expiresAt: code.expiresAt ? code.expiresAt.slice(0, 10) : '',
    note: code.note,
  };
}

/** The card of a code: its link, the code, and the Direct message made of them. */
function CodeCard({ code }: { code: PromoCodeView }) {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const url = promoUrl(code.code, code.offerCode);
  return (
    <section className={styles.editor}>
      <h2>✓ {code.code}</h2>
      <div className={styles.sourceLink}>
        <div>
          <strong>Пряме посилання для реєстрації</strong>
          <code>{url}</code>
        </div>
        <CopyButton text={url} />
      </div>
      <div className={styles.sourceLink}>
        <div>
          <strong>Промокод</strong>
          <code>{code.code}</code>
        </div>
        <CopyButton text={code.code} />
      </div>
      <h3>💬 Текст для Direct (Instagram / TikTok / Telegram)</h3>
      <div className={styles.fields}>
        <label className={styles.field}>
          Ім’я
          <input value={name} maxLength={80} placeholder="Олено" onChange={(e) => setName(e.target.value)} />
        </label>
        <label className={styles.field}>
          Тематика блогу (родовий відмінок)
          <input value={topic} maxLength={120} placeholder="ігор для малюків" onChange={(e) => setTopic(e.target.value)} />
        </label>
      </div>
      <div className={styles.actions}>
        <CopyButton text={directText(name.trim(), topic.trim(), code.code, url, code.reward === 'lifetime_vip')} />
        <span className={styles.meta}>Скопіює готовий текст з ім’ям, посиланням і кодом.</span>
      </div>
    </section>
  );
}

function CodeForm({ adminKey, initial, suggestion, onSaved }: { adminKey: string; initial: Draft; suggestion: string; onSaved: (codes: PromoCodeView[], code: string) => void }) {
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const patch = (change: Partial<Draft>) => setDraft({ ...draft, ...change });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body: PromoDraft = {
      id: draft.id,
      code: draft.code.trim(),
      audience: draft.audience,
      reward: draft.reward,
      discountPercent: draft.reward === 'percent_discount' ? num(draft.discountPercent) : null,
      trialDays: draft.reward === 'extended_trial' ? num(draft.trialDays) : null,
      offerCode: draft.reward === 'lifetime_vip' ? null : draft.offerCode.trim() || null,
      maxUses: num(draft.maxUses),
      // The code can be taken to the end of the chosen day, Kyiv time.
      expiresAt: draft.expiresAt ? new Date(`${draft.expiresAt}T23:59:59+02:00`).toISOString() : null,
      note: draft.note,
    };
    try {
      const { codes } = await promoApi.save(adminKey, body);
      onSaved(codes, body.code.toUpperCase());
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.editor} onSubmit={save}>
      <h2>{draft.id ? `✏️ Змінити ${initial.code}` : '➕ Новий промокод або партнерське посилання'}</h2>
      <div className={styles.actions}>
        <input
          className={styles.codeInput}
          value={draft.code}
          maxLength={40}
          placeholder="OLENA_VIP"
          aria-label="Код"
          onChange={(e) => patch({ code: e.target.value.replace(/\s/g, '').toUpperCase() })}
        />
        <button type="button" className={styles.btn} onClick={() => patch({ code: suggestion })}>
          🎲 Згенерувати випадковий код
        </button>
      </div>
      <div className={styles.fields}>
        <label className={styles.field}>
          Аудиторія
          <select className={styles.select} value={draft.audience} onChange={(e) => patch({ audience: e.target.value as PromoAudience })}>
            {Object.entries(AUDIENCE).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Що дає
          <select className={styles.select} value={draft.reward} onChange={(e) => patch({ reward: e.target.value as PromoReward })}>
            {Object.entries(REWARD).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {draft.reward === 'percent_discount' && (
          <label className={styles.field}>
            Знижка, %
            <input type="number" min={1} max={100} value={draft.discountPercent} onChange={(e) => patch({ discountPercent: e.target.value })} />
          </label>
        )}
        {draft.reward === 'extended_trial' && (
          <label className={styles.field}>
            Додаткових днів тріалу
            <input type="number" min={1} max={365} value={draft.trialDays} onChange={(e) => patch({ trialDays: e.target.value })} />
          </label>
        )}
        {draft.reward !== 'lifetime_vip' && (
          <label className={styles.field}>
            Промокод Stripe для оплати (з «Офери»)
            <input value={draft.offerCode} maxLength={64} placeholder="MARIA20" onChange={(e) => patch({ offerCode: e.target.value.replace(/\s/g, '') })} />
          </label>
        )}
        <label className={styles.field}>
          Ліміт активацій (порожньо — без ліміту)
          <input type="number" min={1} value={draft.maxUses} onChange={(e) => patch({ maxUses: e.target.value })} />
        </label>
        <label className={styles.field}>
          Активувати до (порожньо — безстроково)
          <input type="date" value={draft.expiresAt} onChange={(e) => patch({ expiresAt: e.target.value })} />
        </label>
        <label className={styles.field}>
          Примітка: хто це
          <input value={draft.note} maxLength={1000} placeholder="Олена Іванова, Instagram @olena_kids, 45k, домовленість про сторіс" onChange={(e) => patch({ note: e.target.value })} />
        </label>
      </div>
      <p className={styles.outcome}>
        {draft.reward === 'lifetime_vip'
          ? '👑 Акаунт, зареєстрований за цим кодом, назавжди отримує «Сімейний» у подарунок: пейвол ніколи не з’явиться, навіть після дедлайну коду.'
          : 'Поки платний режим вимкнено, код лише запам’ятовує, хто кого привів. Знижку на оплату дає промокод Stripe, вказаний вище (його посилання передає в пейвол).'}
      </p>
      {error && <p className={styles.noteErr}>{error}</p>}
      <div className={styles.actions}>
        <button type="submit" className={styles.btnPrimary} disabled={busy || draft.code.trim().length < 3}>
          {busy ? 'Зберігаю…' : 'Зберегти'}
        </button>
      </div>
    </form>
  );
}

/**
 * «Промокоди» (`/admin/promocodes`, spec v2.0 part 3): the owner's own codes and partners' links — a lifetime VIP for
 * a blogger or an expert, a code for their followers — the card of a code with its link and the message for Direct,
 * and who registered with each. Backend `promo/`, `Docs/architecture/promo-codes.md`.
 */
export function PromoCodesPage({ adminKey }: { adminKey: string }) {
  const [codes, setCodes] = useState<PromoCodeView[]>([]);
  const [suggestion, setSuggestion] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ n: number; draft: Draft }>({ n: 0, draft: EMPTY });
  const [shown, setShown] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const answer = await promoApi.list(adminKey);
      setCodes(answer.codes);
      setSuggestion(answer.suggestion);
    } catch (err) {
      setError(errorText(err));
    }
  }, [adminKey]);
  useEffect(() => {
    void load();
  }, [load]);

  const toggle = async (code: PromoCodeView) => {
    try {
      setCodes((await promoApi.setActive(adminKey, code.id, !code.active)).codes);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const columns: Column<PromoCodeView>[] = useMemo(
    () => [
      { id: 'code', label: 'Код', value: (c) => c.code, render: (c) => <strong>{c.code}</strong> },
      { id: 'who', label: 'Хто', value: (c) => c.note, render: (c) => <span>{AUDIENCE[c.audience]}{c.note ? <span className={styles.meta}> · {c.note}</span> : null}</span> },
      { id: 'reward', label: 'Тип', value: (c) => c.reward, render: (c) => REWARD[c.reward] + (c.discountPercent && c.reward === 'percent_discount' ? ` ${c.discountPercent} %` : '') + (c.trialDays ? ` ${c.trialDays} дн.` : '') },
      { id: 'used', label: 'Використано', value: (c) => c.used, render: (c) => `${c.used} / ${c.maxUses ?? '∞'}` },
      { id: 'until', label: 'До', value: (c) => c.expiresAt ?? '', render: (c) => (c.expiresAt ? formatDate(c.expiresAt) : '—') },
      { id: 'active', label: 'Стан', value: (c) => (c.active ? 1 : 0), render: (c) => <span className={c.active ? styles.pillOn : styles.pillOff}>{c.active ? 'активний' : 'вимкнено'}</span> },
      {
        id: 'act',
        label: '',
        sortable: false,
        value: () => 0,
        render: (c) => (
          <span className={styles.rowActions}>
            <button type="button" className={styles.btn} onClick={(e) => { e.stopPropagation(); setShown(c.code); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              🔗
            </button>
            <button type="button" className={styles.btn} onClick={(e) => { e.stopPropagation(); setEditing((now) => ({ n: now.n + 1, draft: draftOf(c) })); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              ✏️
            </button>
            <button type="button" className={styles.btn} onClick={(e) => { e.stopPropagation(); void toggle(c); }}>
              {c.active ? 'Вимкнути' : 'Увімкнути'}
            </button>
          </span>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [adminKey],
  );

  const card = codes.find((c) => c.code === shown);
  return (
    <div className={styles.page}>
      <h1>🎫 Промокоди та партнери</h1>
      {error && <p className={styles.noteErr}>{error}</p>}
      {card && <CodeCard key={card.code} code={card} />}
      <CodeForm
        key={editing.n}
        adminKey={adminKey}
        initial={editing.draft}
        suggestion={suggestion}
        onSaved={(list, code) => {
          setCodes(list);
          setShown(code);
          setEditing((now) => ({ n: now.n + 1, draft: EMPTY }));
          void load();
        }}
      />
      {codes.length === 0 ? (
        <p className={styles.empty}>Промокодів ще немає.</p>
      ) : (
        <SortTable
          columns={columns}
          rows={codes}
          rowKey={(c) => c.id}
          initial={{ by: 'code', desc: false }}
          rowClass={(c) => (c.active ? undefined : styles.rowOff)}
          detail={(c) =>
            c.accounts.length === 0 ? (
              <p className={styles.meta}>За цим кодом ще ніхто не зареєструвався.</p>
            ) : (
              <table className={styles.gamesTable}>
                <thead>
                  <tr>
                    <th>Пошта</th>
                    <th>Акаунт створено</th>
                    <th>Код застосовано</th>
                    <th>Дітей</th>
                  </tr>
                </thead>
                <tbody>
                  {c.accounts.map((a) => (
                    <tr key={a.id}>
                      <td>{a.email}</td>
                      <td>{formatMoment(a.registeredAt)}</td>
                      <td>
                        {formatMoment(a.redeemedAt)} {a.context === 'login' ? '(пізніше, у кабінеті чи при вході)' : ''}
                      </td>
                      <td>{a.children}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          }
        />
      )}
    </div>
  );
}
