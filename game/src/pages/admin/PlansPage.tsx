import { useEffect, useMemo, useState } from 'react';
import { adminApi, type AdminPlanRights, type PlanEdit, type PlansConfig } from '@/core/account/api/client';
import type { PlanTier } from '@pulsar/plans';
import { GALAXIES } from '@/core/game/galaxies';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { Spinner } from '@/components/ui/Spinner';
import { ShowcasePage } from './ShowcasePage';
import { draftOf, changesOf, type Draft, type FlagKey } from './plansDraft';
import { errorText } from './shared';
import styles from './Admin.module.css';
import own from './PlansPage.module.css';

const TIERS: { id: PlanTier; name: string }[] = [
  { id: 'free', name: 'Безкоштовний' },
  { id: 'basic', name: 'Базовий' },
  { id: 'family', name: 'Сімейний' },
  { id: 'max', name: 'Максимальний' },
];
type Tab = 'shown' | 'features' | 'games';
const TABS: { id: Tab; name: string }[] = [
  { id: 'shown', name: '👁️ Видимість та акції' },
  { id: 'features', name: '✨ Фічі' },
  { id: 'games', name: '🎮 Ігри' },
];
const FEATURES: { key: FlagKey; name: string; off: string }[] = [
  { key: 'timeControl', name: '⏱️ Час гри задають батьки', off: 'Замість налаштувань — замок; на день діє ліміт плану.' },
  { key: 'familyGoals', name: '🎯 Сімейні цілі', off: 'Замість цілей — замок і кнопка планів.' },
  { key: 'progress', name: '📈 Прогрес і помилки', off: 'Листа щотижня немає, картка якості завдань — із замком.' },
  { key: 'customThemes', name: '🎨 Усі теми', off: 'Дитині відкрита перша тема й та, у якій вона вже є.' },
  { key: 'startLevel', name: '🪜 Початковий рівень ігор', off: 'Сходинки в кабінеті — із замком.' },
];
const SHOWN: { key: FlagKey; name: string }[] = [
  { key: 'onSite', name: 'Показувати на сайті (/pricing)' },
  { key: 'onPaywall', name: 'Показувати у вікні планів у грі' },
];
const MAX_CHILDREN = 20;

/** Every game of the code, by galaxy — a new one appears by itself. */
function galaxyGames() {
  return GALAXIES.filter((galaxy) => galaxy.moduleId)
    .map((galaxy) => {
      const module = moduleRegistry.get(galaxy.moduleId as string, 'uk');
      return { id: galaxy.id, name: module?.title ?? galaxy.id, icon: galaxy.icon, games: (module?.subCategories ?? []).map((sub) => ({ id: `${module!.id}:${sub.id}`, name: sub.label, icon: sub.icon })) };
    })
    .filter((galaxy) => galaxy.games.length > 0);
}

/** One right or game: what it is on the left, open or locked on the right — the whole row is the switch. */
function SwitchRow({ name, note, on, yes = '✅ Доступно', no = '🔒 Заблюрено', onChange }: { name: string; note?: string; on: boolean; yes?: string; no?: string; onChange: (on: boolean) => void }) {
  return (
    <button type="button" className={own.row} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className={own.rowName}>
        {name}
        {note && <small>{note}</small>}
      </span>
      <span className={on ? own.on : own.off}>{on ? yes : no}</span>
    </button>
  );
}

/**
 * `/admin/settings/plans` — what each plan opens in the game and where it is shown (`/api/admin/plans-config`), with the
 * showcase's look and offers. One plan at a time, so a phone never scrolls sideways; nothing is saved until «Зберегти».
 */
export function PlansPage({ adminKey }: { adminKey: string }) {
  const [plans, setPlans] = useState<PlansConfig | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [tier, setTier] = useState<PlanTier>('free');
  const [tab, setTab] = useState<Tab>('shown');
  const [query, setQuery] = useState('');
  const [galaxy, setGalaxy] = useState('');
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const galaxies = useMemo(galaxyGames, []);

  useEffect(() => {
    adminApi.plansConfig(adminKey).then(
      (answer) => setPlans(answer.plans),
      (err) => setNote({ ok: false, text: errorText(err) }),
    );
  }, [adminKey]);

  if (!plans) return <div className={styles.page}>{note ? <p className={styles.noteErr}>{note.text}</p> : <Spinner />}</div>;
  const shown: AdminPlanRights = draftOf(plans[tier], draft[tier]);
  const changes = changesOf(plans, draft);
  const edit = (change: PlanEdit) => setDraft((was) => ({ ...was, [tier]: { ...was[tier], ...change, games: { ...was[tier]?.games, ...change.games } } }));
  const setGames = (ids: string[], open: boolean) => edit({ games: Object.fromEntries(ids.map((id) => [id, open])) });

  const save = async () => {
    setSaving(true);
    setNote(null);
    try {
      setPlans((await adminApi.savePlansConfig(adminKey, changes.edits)).plans);
      setDraft({});
      setNote({ ok: true, text: '✓ Збережено. Гра побачить зміни протягом хвилини.' });
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  const found = galaxies
    .filter((g) => !galaxy || g.id === galaxy)
    .map((g) => ({ ...g, games: g.games.filter((game) => game.name.toLowerCase().includes(query.trim().toLowerCase())) }))
    .filter((g) => g.games.length > 0);

  return (
    <div className={`${styles.page} ${own.page}`}>
      <header className={styles.header}>
        <h1>🧩 Плани</h1>
      </header>
      <div className={own.pills} role="tablist" aria-label="Розділ">
        {TABS.map((one) => (
          <button key={one.id} type="button" role="tab" aria-selected={tab === one.id} onClick={() => setTab(one.id)}>
            {one.name}
          </button>
        ))}
      </div>
      <div className={own.pills} role="tablist" aria-label="План">
        {TIERS.map((one) => (
          <button key={one.id} type="button" role="tab" aria-selected={tier === one.id} onClick={() => setTier(one.id)}>
            {one.name}
          </button>
        ))}
      </div>
      {note && <p className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</p>}

      {tab === 'shown' && (
        <div className={own.list}>
          {tier === 'max' ? (
            <p className={styles.meta}>Максимальний дає лише власник («Акаунти» → «Змінити план»): на сайті й у вікні планів його немає.</p>
          ) : (
            <>
              {tier === 'free' && <p className={styles.meta}>Безкоштовний родина отримує сама при реєстрації та після скасування платного плану.</p>}
              {SHOWN.map(({ key, name }) => (
                <SwitchRow key={key} name={name} on={shown[key]} yes="✅ Показано" no="🙈 Сховано" onChange={(on) => edit({ [key]: on })} />
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'features' && (
        <div className={own.list}>
          <div className={own.row}>
            <span className={own.rowName}>👧 Дітей у пакеті</span>
            {shown.childrenIncluded === null ? (
              <b>без обмежень</b>
            ) : (
              <Stepper value={shown.childrenIncluded} min={1} max={MAX_CHILDREN} step={1} label="Дітей у пакеті" onChange={(childrenIncluded) => edit({ childrenIncluded })} />
            )}
          </div>
          {!shown.timeControl && (
            <div className={own.row}>
              <span className={own.rowName}>⏳ Хвилин гри на день</span>
              <Stepper value={shown.dailyMinutes ?? 15} min={5} max={240} step={5} label="Хвилин гри на день" onChange={(dailyMinutes) => edit({ dailyMinutes })} />
            </div>
          )}
          {FEATURES.map(({ key, name, off }) => (
            <SwitchRow
              key={key}
              name={name}
              note={shown[key] ? undefined : off}
              on={shown[key]}
              // Where the parents do not set the time the plan has to: a limit comes with the lock.
              onChange={(on) => edit(key === 'timeControl' && !on && shown.dailyMinutes === null ? { timeControl: false, dailyMinutes: 15 } : { [key]: on })}
            />
          ))}
        </div>
      )}

      {tab === 'games' && (
        <div className={own.list}>
          <div className={own.filters}>
            <input type="search" placeholder="Назва гри" aria-label="Назва гри" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select aria-label="Галактика" value={galaxy} onChange={(e) => setGalaxy(e.target.value)}>
              <option value="">Усі</option>
              {galaxies.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          {found.map((g) => {
            const open = g.games.filter((game) => shown.games[game.id] !== false).length;
            return (
              <details key={g.id} className={own.galaxy} open={Boolean(query || galaxy) || undefined}>
                <summary>
                  <span className="emoji" aria-hidden>
                    {g.icon}
                  </span>{' '}
                  {g.name} <small>відкрито {open} з {g.games.length}</small>
                </summary>
                <div className={own.bulk}>
                  <button type="button" className={styles.btn} onClick={() => setGames(g.games.map((game) => game.id), true)}>
                    Відкрити всі
                  </button>
                  <button type="button" className={styles.btn} onClick={() => setGames(g.games.map((game) => game.id), false)}>
                    Заблюрити всі
                  </button>
                </div>
                {g.games.map((game) => (
                  <SwitchRow key={game.id} name={`${game.icon} ${game.name}`} on={shown.games[game.id] !== false} onChange={(on) => setGames([game.id], on)} />
                ))}
              </details>
            );
          })}
        </div>
      )}

      {changes.count > 0 && (
        <div className={own.bar} role="region" aria-label="Незбережені зміни">
          <span>Змінено: {changes.count}</span>
          <button type="button" className={styles.btn} disabled={saving} onClick={() => setDraft({})}>
            Скасувати
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving} onClick={() => void save()}>
            {saving && <Spinner />} Зберегти
          </button>
        </div>
      )}

      {tab === 'shown' && <ShowcasePage adminKey={adminKey} />}
    </div>
  );
}

function Stepper({ value, min, max, step, label, onChange }: { value: number; min: number; max: number; step: number; label: string; onChange: (value: number) => void }) {
  return (
    <span className={own.stepper} role="group" aria-label={label}>
      <button type="button" aria-label="Менше" disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
        −
      </button>
      <output>{value}</output>
      <button type="button" aria-label="Більше" disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
        +
      </button>
    </span>
  );
}
