import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminApi, type AdminPlanRights, type AvailabilityRules, type Place, type PlanEdit, type PlansConfig, type SiteBuildState } from '@/core/account/api/client';
import type { PlanTier } from '@pulsar/plans';
import { GALAXIES, galaxyKey } from '@/core/game/galaxies';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { tApp } from '@/core/translator';
import { Spinner } from '@/components/ui/Spinner';
import { InfoTip, TitleWithInfo } from '@/components/ui/InfoTip';
import { AdminIcon } from './AdminIcon';
import { PageHead } from './PageHead';
import { SaveBar } from './SaveBar';
import { ShowcasePage } from './ShowcasePage';
import { ON, galaxyItem, gameItem, isOff, placesDone, placesText, rulesChanged, switched, unfinished, type Item } from './availabilityDraft';
import { ItemPlaces, ItemRule, Regions, SITE_BUILD_NOTE, ruleText } from './availabilityParts';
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

/** Every galaxy of the code with its games — a new one appears by itself; one not opened yet has no games. */
function galaxyGames() {
  return GALAXIES.map((galaxy) => {
    const module = galaxy.moduleId ? moduleRegistry.get(galaxy.moduleId, 'uk') : undefined;
    return {
      id: galaxy.id,
      name: module?.title ?? tApp('uk', galaxyKey(galaxy.id)),
      icon: galaxy.icon,
      games: (module?.subCategories ?? []).map((sub) => ({ id: `${module!.id}:${sub.id}`, name: sub.label, icon: sub.icon })),
    };
  });
}

/** One right or game of one plan: open or locked, the whole chip is the switch. */
function Chip({ label, on, yes = '✅ Доступно', no = '🔒 Заблюрено', disabled, onChange }: { label: string; on: boolean; yes?: string; no?: string; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" className={on ? own.on : own.off} role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}>
      {on ? yes : no}
    </button>
  );
}

/**
 * A row per right or game, a column per plan. On a phone only the chosen plan's column is shown, so nothing scrolls sideways.
 */
function Matrix({ caption, tier, availability, rows }: {
  caption: string;
  tier: PlanTier;
  /** Two columns between the name and the plans: «Країни» (`row.places`) and «Доступність» (`row.availability`). */
  availability?: { places: ReactNode; switch: ReactNode };
  rows: { id: string; name: ReactNode; strong?: boolean; places?: ReactNode; availability?: ReactNode; cell: (tier: PlanTier) => ReactNode }[];
}) {
  return (
    <table className={availability ? `${own.matrix} ${own.withAvailability}` : own.matrix} data-tier={tier} aria-label={caption}>
      <thead>
        <tr>
          <th scope="col">{caption}</th>
          {availability && (
            <>
              <th scope="col" className={own.placesCol}>
                {availability.places}
              </th>
              <th scope="col">{availability.switch}</th>
            </>
          )}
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
            {availability && (
              <>
                <td className={own.placesCol}>{row.places}</td>
                <td>
                  {row.availability}
                  {/* A phone has no room for the column: the places stand under the switch. */}
                  <span className={own.placesPhone}>{row.places}</span>
                </td>
              </>
            )}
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

/** The switch of one game or galaxy, saying its rule, and the button to its conditions. */
function AvailabilityCell({ name, item, off, onSwitch, onOpen }: { name: string; item: Item; /** Its galaxy is off. */ off?: boolean; onSwitch: (on: boolean) => void; onOpen: () => void }) {
  return (
    <span className={own.availability}>
      <Chip label={`Доступність: ${name}`} on={item.status !== 'hidden'} yes={ruleText(item)} no={ruleText(item)} disabled={off} onChange={onSwitch} />
      <button type="button" className={own.gear} aria-label={`Умови: ${name}`} title="Дата відкриття, «незабаром»" disabled={off} onClick={onOpen}>
        <AdminIcon id="gear" />
      </button>
    </span>
  );
}

/** Where one game or galaxy is seen; opens the choice of countries. */
function PlacesCell({ name, text, narrowed, off, onOpen }: { name: string; text: string; narrowed: boolean; off?: boolean; onOpen: () => void }) {
  return (
    <button type="button" className={narrowed ? own.some : own.places} aria-label={`Країни: ${name} — ${text}`} disabled={off} onClick={onOpen}>
      🌍 {text}
    </button>
  );
}

/** The conditions of one game or galaxy, in a window. */
function RuleWindow({ name, label, onClose, children }: { name: string; label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className={own.window} aria-label={`${label}: ${name}`} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={own.windowBody}>
        <h2>{name}</h2>
        {children}
        <button type="button" className={styles.btnPrimary} onClick={onClose}>
          Готово
        </button>
      </div>
    </dialog>
  );
}

/**
 * `/admin/settings/plans` — what each plan opens in the game and where it is shown (`/api/admin/plans-config`), all the
 * plans side by side; which games and galaxies there are at all and in which countries (the rules of availability,
 * saved whole); the showcase's look and offers. Nothing is saved until «Зберегти».
 */
export function PlansPage({ adminKey }: { adminKey: string }) {
  const [params] = useSearchParams();
  const [plans, setPlans] = useState<PlansConfig | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [tier, setTier] = useState<PlanTier>('free');
  const [tab, setTab] = useState<Tab>(() => TABS.find((one) => one.id === params.get('tab'))?.id ?? 'rights');
  const [query, setQuery] = useState('');
  const [galaxy, setGalaxy] = useState('');
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [showcaseChanged, setShowcaseChanged] = useState(false);
  // null — not read (yet): then nothing of it is shown to change, nor saved.
  const [kept, setKept] = useState<AvailabilityRules | null>(null);
  const [rules, setRules] = useState<AvailabilityRules | null>(null);
  const [rulesError, setRulesError] = useState<string | null>(null);
  const [siteBuild, setSiteBuild] = useState<SiteBuildState | null>(null);
  /** The game or galaxy whose state or places are open. */
  const [ruleOf, setRuleOf] = useState<{ key: string; name: string; part: 'state' | 'places' } | null>(null);
  const galaxies = useMemo(galaxyGames, []);

  useEffect(() => {
    adminApi.plansConfig(adminKey).then(
      (answer) => setPlans(answer.plans),
      (err) => setNote({ ok: false, text: errorText(err) }),
    );
    adminApi.getAvailability(adminKey).then(
      ({ availability }) => {
        setKept(availability);
        setRules(availability);
      },
      (err) => setRulesError(errorText(err)),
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
  const allGames = galaxies.flatMap((g) => g.games.map((game) => game.id));

  const items = rules?.items ?? {};
  const changeRules = (patch: Partial<AvailabilityRules>) => setRules((now) => now && { ...now, ...patch });
  const setItem = (key: string, item: Item) => setRules((now) => now && { ...now, items: { ...now.items, [key]: item } });
  const itemCell = (key: string, name: string, off?: boolean) =>
    rules ? (
      <AvailabilityCell name={name} item={items[key] ?? ON} off={off} onSwitch={(on) => setItem(key, switched(on, items[key] ?? ON, kept?.items[key]))} onOpen={() => setRuleOf({ key, name, part: 'state' })} />
    ) : (
      <span className={styles.meta}>—</span>
    );
  const placesCell = (key: string, name: string, off?: boolean) => {
    if (!rules) return <span className={styles.meta}>—</span>;
    const item = items[key] ?? ON;
    return <PlacesCell name={name} text={placesText(item, rules.regions)} narrowed={item.scope !== 'all'} off={off || item.status === 'hidden'} onOpen={() => setRuleOf({ key, name, part: 'places' })} />;
  };
  /** A window is closed: places left unchosen mean everywhere. */
  const closeRule = () => {
    if (ruleOf && items[ruleOf.key]) setItem(ruleOf.key, placesDone(items[ruleOf.key]));
    setRuleOf(null);
  };
  const galaxyOff = new Map(galaxies.flatMap((g) => g.games.map((game) => [game.id, isOff(items, galaxyItem(g.id))] as const)));
  /** The games switched on: the plans share only these out. */
  const live = (ids: string[]) => ids.filter((id) => !galaxyOff.get(id) && !isOff(items, gameItem(id)));
  const openOf = (id: PlanTier, ids: string[]) => ids.filter((game) => shown[id].games[game] !== false).length;
  const liveGames = live(allGames);

  const changedRules = kept && rules ? rulesChanged(kept, rules) : 0;
  const changed = changes.count + changedRules;

  const save = async () => {
    setSaving(true);
    setNote(null);
    setSiteBuild(null);
    try {
      if (rules && changedRules > 0) {
        const saved = await adminApi.saveAvailability(adminKey, rules);
        setKept(saved.availability);
        setRules(saved.availability);
        setSiteBuild(saved.siteBuild ?? null);
      }
      if (changes.count > 0) {
        setPlans((await adminApi.savePlansConfig(adminKey, changes.edits)).plans);
        setDraft({});
      }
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
    .filter((g) => g.games.length > 0 || !query.trim());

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
      {siteBuild && changed === 0 && <p className={siteBuild === 'failed' ? styles.warn : styles.gamesNote}>{SITE_BUILD_NOTE[siteBuild]}</p>}
      {rulesError && <p className={styles.noteErr}>Доступність не прочитано: {rulesError}</p>}
      {rules && changedRules > 0 && unfinished(rules) && (
        <p className={styles.warn}>
          Є незавершене правило: «З дати…» без дати. Під час збереження воно не зберігається.
        </p>
      )}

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
                  name: `🎮 Усі ігри (${liveGames.length}, галактик: ${galaxies.filter((g) => live(g.games.map((game) => game.id)).length > 0).length})`,
                  cell: (id) => {
                    const open = openOf(id, liveGames);
                    return (
                      <button
                        type="button"
                        className={open === liveGames.length ? own.on : own.some}
                        onClick={() => {
                          setTier(id);
                          setTab('games');
                        }}
                      >
                        {open === liveGames.length ? 'Усі · налаштувати' : `${open} з ${liveGames.length} · налаштувати`}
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
            const ids = live(g.games.map((game) => game.id));
            const off = isOff(items, galaxyItem(g.id));
            const narrowed = [galaxyItem(g.id), ...g.games.map((game) => gameItem(game.id))].filter((key) => (items[key] ?? ON).scope !== 'all').length;
            return (
              <details key={g.id} className={own.box} open={Boolean(query || galaxy) || undefined}>
                <summary>
                  <span className={own.galaxy}>
                    <span className="emoji" aria-hidden>
                      {g.icon}
                    </span>{' '}
                    {g.name}
                  </span>
                  <small className={narrowed > 0 ? own.countPlaces : own.countNone}>{narrowed > 0 ? `🌍 Обмежено: ${narrowed}` : ''}</small>
                  <small className={off || ids.length < g.games.length ? own.countOff : own.countAll}>
                    {off ? '🚫 Вимкнено' : g.games.length === 0 ? 'ще без ігор' : `Увімкнено: ${ids.length} з ${g.games.length}`}
                  </small>
                  {g.games.length > 0 && TIERS.map((one) => (
                    <small key={one.id} data-plan={one.id} className={tier === one.id ? own.countOn : own.count}>
                      {one.name}: {openOf(one.id, ids)} з {ids.length}
                    </small>
                  ))}
                </summary>
                <Matrix
                  caption={g.name}
                  tier={tier}
                  availability={{
                    places: (
                      <TitleWithInfo
                        label="Країни"
                        info="У яких країнах гру видно: усюди, лише в обраних або всюди, крім них. «Усі разом» — країни всього розділу: гру видно там, де дозволено і розділ, і саму гру. Країну визначає сервер за адресою відвідувача в мережі; коли визначити не вдалося, гри «лише в…» він не бачить. На сайті pulsarkids.com гра є, якщо її видно хоча б десь."
                      >
                        Країни
                      </TitleWithInfo>
                    ),
                    switch: (
                      <TitleWithInfo
                        label="Доступність"
                        info="Вимикач діє для всіх планів: вимкненої гри (чи всього розділу) немає ні в грі, ні на сайті pulsarkids.com, і решта стовпців для неї неактивна. Під шестернею — «незабаром» або відкриття з дати (о 00:00 за Києвом). Розділ, у якому не лишилося жодної гри, дітям не показується. Сайт перезбирається сам після «Зберегти» і щоночі о 00:05 за Києвом."
                      >
                        Доступність
                      </TitleWithInfo>
                    ),
                  }}
                  rows={[
                    {
                      id: 'all',
                      name: 'Усі разом',
                      strong: true,
                      places: placesCell(galaxyItem(g.id), g.name),
                      availability: itemCell(galaxyItem(g.id), g.name),
                      cell: (id) => {
                        if (g.games.length === 0) return <span className={styles.meta}>—</span>;
                        const all = ids.length > 0 && openOf(id, ids) === ids.length;
                        return (
                          <button type="button" className={styles.btn} disabled={ids.length === 0} aria-label={`${all ? 'Заблюрити' : 'Відкрити'} всі: ${g.name}, ${nameOf(id)}`} onClick={() => setGames(id, ids, !all)}>
                            {all ? 'Заблюрити всі' : 'Відкрити всі'}
                          </button>
                        );
                      },
                    },
                    ...g.games.map((game) => ({
                      id: game.id,
                      name: `${game.icon} ${game.name}`,
                      places: placesCell(gameItem(game.id), game.name, off),
                      availability: itemCell(gameItem(game.id), game.name, off),
                      cell: (id: PlanTier) => <Chip label={`${game.name}: ${nameOf(id)}`} disabled={!ids.includes(game.id)} on={shown[id].games[game.id] !== false} onChange={(on) => setGames(id, [game.id], on)} />,
                    })),
                  ]}
                />
              </details>
            );
          })}
          {found.length === 0 && <p className={styles.empty}>Такої гри немає.</p>}
        </>
      )}

      {rules && ruleOf && (
        <RuleWindow key={`${ruleOf.part}:${ruleOf.key}`} name={ruleOf.name} label={ruleOf.part === 'places' ? 'Країни' : 'Умови'} onClose={closeRule}>
          {ruleOf.part === 'state' ? (
            <ItemRule name={ruleOf.name} item={items[ruleOf.key] ?? ON} onChange={(item) => setItem(ruleOf.key, item)} />
          ) : (
            <>
              <ItemPlaces name={ruleOf.name} item={items[ruleOf.key] ?? ON} regions={rules.regions} onChange={(item) => setItem(ruleOf.key, item)} />
              <details className={own.regions}>
                <summary>Регіони — свої групи країн: {rules.regions.length}</summary>
                <Regions
                  regions={rules.regions}
                  onChange={(regions) => {
                    // A region that is gone is gone from every rule that named it.
                    const alive = new Set(regions.map((region) => `@${region.id}`));
                    const keep = (where: Place[]) => where.filter((place) => !place.startsWith('@') || alive.has(place));
                    changeRules({
                      regions,
                      langRules: rules.langRules.map((rule) => ({ ...rule, where: keep(rule.where) })),
                      items: Object.fromEntries(Object.entries(rules.items).map(([key, item]) => [key, { ...item, where: keep(item.where) }])),
                    });
                  }}
                />
              </details>
            </>
          )}
        </RuleWindow>
      )}

      {/* Kept mounted: what is being changed in the showcase outlives a look at the other tabs. */}
      <div hidden={tab !== 'showcase'}>
        <ShowcasePage adminKey={adminKey} onChanged={setShowcaseChanged} />
      </div>

      {tab !== 'showcase' && changed > 0 && (
        <SaveBar
          count={changed}
          busy={saving}
          onSave={() => void save()}
          onCancel={() => {
            setDraft({});
            setRules(kept);
          }}
        />
      )}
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
