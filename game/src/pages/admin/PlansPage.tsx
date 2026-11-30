import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { adminApi, type AdminPlanRights, type PlanEdit, type PlansConfig } from '@/core/account/api/client';
import type { PlanTier } from '@pulsar/plans';
import { GALAXIES } from '@/core/game/galaxies';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { Spinner } from '@/components/ui/Spinner';
import { InfoTip, TitleWithInfo } from '@/components/ui/InfoTip';
import { PageHead } from './PageHead';
import { SaveBar } from './SaveBar';
import { ShowcasePage } from './ShowcasePage';
import { draftOf, changesOf, type Draft, type FlagKey } from './plansDraft';
import { errorText } from './shared';
import styles from './Admin.module.css';
import own from './PlansPage.module.css';

const TIERS: { id: PlanTier; name: string; icon: string; info?: string }[] = [
  { id: 'free', name: 'Безкоштовний', icon: '🌱', info: 'Безкоштовний родина отримує сама при реєстрації та після скасування платного плану.' },
  { id: 'basic', name: 'Базовий', icon: '⭐' },
  { id: 'family', name: 'Сімейний', icon: '👨‍👩‍👧' },
  { id: 'max', name: 'Максимальний', icon: '👑', info: 'Максимальний дає лише власник: на сайті й у вікні планів його немає.' },
];
type Tab = 'rights' | 'games' | 'showcase';
const TABS: { id: Tab; name: string }[] = [
  { id: 'rights', name: '🧩 Плани й фічі' },
  { id: 'games', name: '🎮 Ігри в планах' },
  { id: 'showcase', name: '🏷️ Вітрина й акції' },
];
const FEATURES: { key: FlagKey; name: string; off: string }[] = [
  { key: 'timeControl', name: '⏱️ Час гри задають батьки', off: 'Замість налаштувань — замок; на день діє ліміт плану.' },
  { key: 'familyGoals', name: '🎯 Сімейні цілі', off: 'Замість цілей — замок і кнопка планів.' },
  { key: 'progress', name: '📈 Прогрес і помилки', off: 'Листа щотижня немає, картка якості завдань — із замком.' },
  { key: 'customThemes', name: '🎨 Усі теми', off: 'Дитині відкрита перша тема й та, у якій вона вже є.' },
  { key: 'startLevel', name: '🪜 Початковий рівень ігор', off: 'Сходинки в кабінеті — із замком.' },
];
const SHOWN: { key: FlagKey; name: string }[] = [
  { key: 'onSite', name: 'Показувати на сайті' },
  { key: 'onPaywall', name: 'Показувати у грі' },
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

/** One right or game of one plan: open or locked, the whole chip is the switch. */
function Chip({ label, on, yes = '✅ Доступно', no = '🔒 Заблюрено', onChange }: { label: string; on: boolean; yes?: string; no?: string; onChange: (on: boolean) => void }) {
  return (
    <button type="button" className={on ? own.on : own.off} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}>
      {on ? yes : no}
    </button>
  );
}

/**
 * A row per right or game, a column per plan. On a phone only the chosen plan's column is shown, so nothing scrolls sideways.
 */
function Matrix({ caption, tier, rows }: { caption: string; tier: PlanTier; rows: { id: string; name: ReactNode; strong?: boolean; cell: (tier: PlanTier) => ReactNode }[] }) {
  return (
    <table className={own.matrix} data-tier={tier} aria-label={caption}>
      <thead>
        <tr>
          <th scope="col">{caption}</th>
          {TIERS.map((one) => (
            <th key={one.id} scope="col" data-plan={one.id}>
              {one.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className={row.strong ? own.strongRow : undefined}>
            <th scope="row">{row.name}</th>
            {TIERS.map((one) => (
              <td key={one.id} data-plan={one.id}>
                {row.cell(one.id)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * `/admin/settings/plans` — what each plan opens in the game and where it is shown (`/api/admin/plans-config`), all the
 * plans side by side, with the showcase's look and offers; nothing is saved until «Зберегти».
 */
export function PlansPage({ adminKey }: { adminKey: string }) {
  const [plans, setPlans] = useState<PlansConfig | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [tier, setTier] = useState<PlanTier>('free');
  const [tab, setTab] = useState<Tab>('rights');
  const [query, setQuery] = useState('');
  const [galaxy, setGalaxy] = useState('');
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [showcaseChanged, setShowcaseChanged] = useState(false);
  const galaxies = useMemo(galaxyGames, []);

  useEffect(() => {
    adminApi.plansConfig(adminKey).then(
      (answer) => setPlans(answer.plans),
      (err) => setNote({ ok: false, text: errorText(err) }),
    );
  }, [adminKey]);

  if (!plans)
    return (
      <div className={styles.page}>
        <PageHead icon="plans" title="Плани та вітрина" />
        {note ? <p className={styles.noteErr}>{note.text}</p> : <Spinner />}
      </div>
    );
  const shown = Object.fromEntries(TIERS.map(({ id }) => [id, draftOf(plans[id], draft[id])])) as Record<PlanTier, AdminPlanRights>;
  const changes = changesOf(plans, draft);
  const edit = (id: PlanTier, change: PlanEdit) => setDraft((was) => ({ ...was, [id]: { ...was[id], ...change, games: { ...was[id]?.games, ...change.games } } }));
  const setGames = (id: PlanTier, ids: string[], open: boolean) => edit(id, { games: Object.fromEntries(ids.map((game) => [game, open])) });
  const nameOf = (id: PlanTier) => TIERS.find((one) => one.id === id)!.name;
  const openOf = (id: PlanTier, ids: string[]) => ids.filter((game) => shown[id].games[game] !== false).length;
  const allGames = galaxies.flatMap((g) => g.games.map((game) => game.id));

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

  const tierPills = (
    <div className={own.tierPills} role="tablist" aria-label="План">
      {TIERS.map((one) => (
        <button key={one.id} type="button" role="tab" aria-selected={tier === one.id} data-plan={one.id} onClick={() => setTier(one.id)}>
          {one.name}
        </button>
      ))}
    </div>
  );

  return (
    <div className={`${styles.page} ${own.page}`}>
      <PageHead icon="plans" title="Плани та вітрина" />
      <div className={styles.tabs} role="tablist" aria-label="Розділ">
        {TABS.map((one) => (
          <button key={one.id} type="button" role="tab" className={tab === one.id ? `${styles.tab} ${styles.tabOn}` : styles.tab} aria-selected={tab === one.id} onClick={() => setTab(one.id)}>
            {one.name}
            {one.id === 'showcase' && showcaseChanged && <span className={own.dot} title="Є незбережені зміни" />}
          </button>
        ))}
      </div>
      {note && <p className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</p>}

      {tab === 'rights' && (
        <>
          <h2 className={own.blockTitle}>Видимість планів на вітринах</h2>
          <div className={own.cards}>
            {TIERS.map((one) => (
              <section key={one.id} className={own.card} data-plan={one.id} aria-label={one.name}>
                <h3>
                  {one.icon} {one.name} {one.info && <InfoTip label={one.name} text={one.info} />}
                </h3>
                {one.id === 'max' ? (
                  <p className={styles.meta}>Дає лише власник: «Акаунти» → «Змінити план».</p>
                ) : (
                  SHOWN.map(({ key, name }) => (
                    <div key={key} className={own.cardRow}>
                      <span>{name}</span>
                      <Chip label={`${name}: ${one.name}`} on={shown[one.id][key]} yes="✅ Видимий" no="🙈 Приховано" onChange={(on) => edit(one.id, { [key]: on })} />
                    </div>
                  ))
                )}
              </section>
            ))}
          </div>

          <h2 className={own.blockTitle}>Що входить у плани</h2>
          {tierPills}
          <div className={own.box}>
            <Matrix
              caption="Фічі та ігри"
              tier={tier}
              rows={[
                {
                  id: 'children',
                  name: '👧 Дітей у пакеті',
                  cell: (id) => {
                    const value = shown[id].childrenIncluded;
                    return value === null ? (
                      <b>без обмежень</b>
                    ) : (
                      <Stepper value={value} min={1} max={MAX_CHILDREN} step={1} label={`Дітей у пакеті: ${nameOf(id)}`} onChange={(childrenIncluded) => edit(id, { childrenIncluded })} />
                    );
                  },
                },
                ...FEATURES.map(({ key, name, off }) => ({
                  id: key,
                  name: <TitleWithInfo label={name} info={`Коли заблюрено: ${off}`}>{name}</TitleWithInfo>,
                  cell: (id: PlanTier) => (
                    <Chip
                      label={`${name}: ${nameOf(id)}`}
                      on={shown[id][key]}
                      // Where the parents do not set the time the plan has to: a limit comes with the lock.
                      onChange={(on) => edit(id, key === 'timeControl' && !on && shown[id].dailyMinutes === null ? { timeControl: false, dailyMinutes: 15 } : { [key]: on })}
                    />
                  ),
                })),
                {
                  id: 'minutes',
                  name: '⏳ Хвилин гри на день',
                  cell: (id) =>
                    shown[id].timeControl ? (
                      <span className={styles.meta}>задають батьки</span>
                    ) : (
                      <Stepper value={shown[id].dailyMinutes ?? 15} min={5} max={240} step={5} label={`Хвилин гри на день: ${nameOf(id)}`} onChange={(dailyMinutes) => edit(id, { dailyMinutes })} />
                    ),
                },
                {
                  id: 'games',
                  name: `🎮 Усі ігри (${allGames.length}, галактик: ${galaxies.length})`,
                  cell: (id) => {
                    const open = openOf(id, allGames);
                    return (
                      <button
                        type="button"
                        className={open === allGames.length ? own.on : own.some}
                        onClick={() => {
                          setTier(id);
                          setTab('games');
                        }}
                      >
                        {open === allGames.length ? 'Усі · налаштувати' : `${open} з ${allGames.length} · налаштувати`}
                      </button>
                    );
                  },
                },
              ]}
            />
          </div>
        </>
      )}

      {tab === 'games' && (
        <>
          <div className={own.filters}>
            <input type="search" placeholder="Назва гри" aria-label="Назва гри" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select aria-label="Галактика" value={galaxy} onChange={(e) => setGalaxy(e.target.value)}>
              <option value="">Усі галактики</option>
              {galaxies.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          {tierPills}
          {found.map((g) => {
            const ids = g.games.map((game) => game.id);
            return (
              <details key={g.id} className={own.box} open={Boolean(query || galaxy) || undefined}>
                <summary>
                  <span className={own.galaxy}>
                    <span className="emoji" aria-hidden>
                      {g.icon}
                    </span>{' '}
                    {g.name}
                  </span>
                  {TIERS.map((one) => (
                    <small key={one.id} data-plan={one.id} className={tier === one.id ? own.countOn : own.count}>
                      {one.name}: {openOf(one.id, ids)} з {ids.length}
                    </small>
                  ))}
                </summary>
                <Matrix
                  caption={g.name}
                  tier={tier}
                  rows={[
                    {
                      id: 'all',
                      name: 'Усі разом',
                      strong: true,
                      cell: (id) => {
                        const all = openOf(id, ids) === ids.length;
                        return (
                          <button type="button" className={styles.btn} aria-label={`${all ? 'Заблюрити' : 'Відкрити'} всі: ${g.name}, ${nameOf(id)}`} onClick={() => setGames(id, ids, !all)}>
                            {all ? 'Заблюрити всі' : 'Відкрити всі'}
                          </button>
                        );
                      },
                    },
                    ...g.games.map((game) => ({
                      id: game.id,
                      name: `${game.icon} ${game.name}`,
                      cell: (id: PlanTier) => <Chip label={`${game.name}: ${nameOf(id)}`} on={shown[id].games[game.id] !== false} onChange={(on) => setGames(id, [game.id], on)} />,
                    })),
                  ]}
                />
              </details>
            );
          })}
          {found.length === 0 && <p className={styles.empty}>Такої гри немає.</p>}
        </>
      )}

      {/* Kept mounted: what is being changed in the showcase outlives a look at the other tabs. */}
      <div hidden={tab !== 'showcase'}>
        <ShowcasePage adminKey={adminKey} onChanged={setShowcaseChanged} />
      </div>

      {tab !== 'showcase' && changes.count > 0 && <SaveBar count={changes.count} busy={saving} onSave={() => void save()} onCancel={() => setDraft({})} />}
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
