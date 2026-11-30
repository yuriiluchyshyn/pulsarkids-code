import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { adminApi, type AvailabilityRules, type Place, type SiteBuildState } from '@/core/account/api/client';
import { GALAXIES, galaxyKey } from '@/core/game/galaxies';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { setsOf } from '@/core/game/kernel/sets';
import { LANG_CODES, language } from '@/core/language';
import { tApp } from '@/core/translator';
import { errorText } from './shared';
import { countryName } from './links';
import { PageHead } from './PageHead';
import { SaveBar } from './SaveBar';
import { InfoTip, TitleWithInfo } from '@/components/ui/InfoTip';
import styles from './Admin.module.css';

type Item = AvailabilityRules['items'][string];
type Region = AvailabilityRules['regions'][number];
type LangRule = AvailabilityRules['langRules'][number];

const EMPTY: AvailabilityRules = { regions: [], langRules: [], items: {} };
const ON: Item = { status: 'on', scope: 'all', where: [] };

const STATUS_NAME: Record<Item['status'], string> = { on: '✅ Увімкнено', soon: '⏳ Незабаром', hidden: '🚫 Сховано' };
const SCOPE_NAME: Record<Item['scope'], string> = { all: 'Усюди', only: 'Тільки в…', except: 'Усюди, крім…' };

/** What the status list offers: the three states, or «from a day». */
type Mode = Item['status'] | 'dated';
const MODE_NAME: Record<Mode, string> = { ...STATUS_NAME, dated: '📅 З дати…' };
/** What a game waiting for its day is until then. */
const BEFORE_NAME: Record<NonNullable<Item['before']>, string> = {
  hidden: '🚫 Не показувати до цього дня',
  soon: '⏳ Показувати замкненою з написом «Відкриється …»',
  on: '✅ Показувати й відкрити вже зараз',
};

/** What the public site does after a save (`SiteBuild.java`). */
const SITE_BUILD_NOTE: Record<SiteBuildState, string> = {
  started: '🌐 Сайт pulsarkids.com перезбирається з новими правилами — сторінки ігор і всі числа оновляться за 3–5 хвилин.',
  unchanged: '🌐 На сайті pulsarkids.com нічого не змінилося: ті самі ігри, ті самі числа.',
  off: '🌐 Сайт pulsarkids.com оновиться сам сьогодні о 00:05 за Києвом (цей сервер не налаштовано запускати перезбірку одразу).',
  failed: '🌐 Не вдалося запустити перезбірку сайту pulsarkids.com — він оновиться сам о 00:05 за Києвом.',
};

const modeOf = (item: Item): Mode => (item.opens !== undefined ? 'dated' : item.status);
/** `YYYY-MM-DD` of a day from today, on this computer's calendar. */
function dayFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
const shortDay = (day: string) => day.split('-').reverse().join('.');
/** What a row's rule says, in a few words — for the folded galaxy's title. */
function ruleText(item: Item): string {
  const what = item.opens !== undefined ? `📅 з ${shortDay(item.opens)}` : STATUS_NAME[item.status];
  return item.scope !== 'all' && item.status !== 'hidden' ? `${what}, ${SCOPE_NAME[item.scope].toLowerCase()}` : what;
}
const isSet = (item: Item) => item.status !== 'on' || item.scope !== 'all' || item.opens !== undefined;

/** «us, ca; pl» → ['US', 'CA', 'PL'] — whatever is not two letters is dropped. */
const parseCountries = (text: string): string[] => [...new Set(text.toUpperCase().split(/[^A-Z]+/).filter((code) => code.length === 2))];

/** A region's id, made once from its name; it is what the rules refer to. */
function regionId(name: string, taken: string[]): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'region';
  let id = base.length >= 2 ? base : `${base}-1`;
  for (let n = 2; taken.includes(id); n += 1) id = `${base}-${n}`;
  return id;
}

// ---------------------------------------------------------------------------
// Where: regions to tick, countries to type
// ---------------------------------------------------------------------------

/**
 * A text field that keeps what is being typed and reports the parsed list:
 * re-writing the text from the list on every key would eat a half-typed code.
 */
function CountriesInput({ value, onChange, label }: { value: string[]; onChange: (countries: string[]) => void; label: string }) {
  const [text, setText] = useState(value.join(', '));
  // Changed from outside (loaded, saved and cleaned): show what is kept.
  useEffect(() => {
    setText((now) => (parseCountries(now).join() === value.join() ? now : value.join(', ')));
  }, [value]);
  return (
    <label className={styles.field}>
      {label}
      <input
        value={text}
        placeholder="US, CA, GB"
        onChange={(e) => {
          setText(e.target.value);
          onChange(parseCountries(e.target.value));
        }}
      />
      {value.length > 0 && <span className={styles.meta}>{value.map(countryName).join(' · ')}</span>}
    </label>
  );
}

function WherePicker({ value, regions, onChange }: { value: Place[]; regions: Region[]; onChange: (where: Place[]) => void }) {
  const picked = value.filter((place) => place.startsWith('@'));
  const countries = value.filter((place) => !place.startsWith('@'));
  return (
    <div className={styles.where}>
      {regions.length > 0 && (
        <div className={styles.dims}>
          {regions.map((region) => {
            const place = `@${region.id}`;
            return (
              <label key={region.id} className={styles.dim}>
                <input type="checkbox" checked={picked.includes(place)} onChange={(e) => onChange(e.target.checked ? [...value, place] : value.filter((p) => p !== place))} />
                {region.name}
              </label>
            );
          })}
        </div>
      )}
      <CountriesInput label="Країни (двобуквені коди через кому)" value={countries} onChange={(next) => onChange([...picked, ...next])} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// The three parts of the page
// ---------------------------------------------------------------------------

function Regions({ regions, onChange }: { regions: Region[]; onChange: (regions: Region[]) => void }) {
  const [name, setName] = useState('');
  const set = (id: string, patch: Partial<Region>) => onChange(regions.map((region) => (region.id === id ? { ...region, ...patch } : region)));
  const add = () => {
    if (!name.trim()) return;
    onChange([...regions, { id: regionId(name, regions.map((r) => r.id)), name: name.trim(), countries: [] }]);
    setName('');
  };
  return (
    <section className={styles.gamesSection}>
      <div className={styles.editor}>
        <h2>
          <TitleWithInfo
            label="Регіони"
            info="Регіон — це названа група країн, щоб не перелічувати їх у кожному правилі. Країна пишеться двобуквеним кодом: UA, PL, US, GB, DE. Правила нижче можна задавати і для регіону, і для окремих країн."
          >
            🗺️ Регіони
          </TitleWithInfo>
        </h2>
        {regions.map((region) => (
          <div key={region.id} className={styles.ruleRow}>
            <div className={styles.fields}>
              <label className={styles.field}>
                Назва регіону
                <input value={region.name} maxLength={60} onChange={(e) => set(region.id, { name: e.target.value })} />
              </label>
              <CountriesInput label="Країни регіону" value={region.countries} onChange={(countries) => set(region.id, { countries })} />
            </div>
            <button type="button" className={styles.btnDanger} onClick={() => onChange(regions.filter((r) => r.id !== region.id))}>
              Видалити
            </button>
          </div>
        ))}
        <div className={styles.actions}>
          <input className={styles.inline} value={name} maxLength={60} placeholder="Назва нового регіону, напр. Європа" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
          <button type="button" className={styles.btn} onClick={add} disabled={!name.trim()}>
            + Додати регіон
          </button>
        </div>
      </div>
    </section>
  );
}

function LangBoxes({ label, value, onChange }: { label: string; value: string[]; onChange: (langs: string[]) => void }) {
  return (
    <div className={styles.field}>
      {label}
      <div className={styles.dims}>
        {LANG_CODES.map((code) => (
          <label key={code} className={styles.dim}>
            <input type="checkbox" checked={value.includes(code)} onChange={(e) => onChange(e.target.checked ? LANG_CODES.filter((c) => c === code || value.includes(c)) : value.filter((c) => c !== code))} />
            {language(code).flag} {language(code).name}
          </label>
        ))}
      </div>
      {value.length === 0 && <span className={styles.meta}>нічого не позначено — усі мови</span>}
    </div>
  );
}

function Languages({ rules, regions, onChange }: { rules: LangRule[]; regions: Region[]; onChange: (rules: LangRule[]) => void }) {
  const set = (index: number, patch: Partial<LangRule>) => onChange(rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)));
  return (
    <section className={styles.gamesSection}>
      <div className={`${styles.editor} ${styles.neonPink}`}>
        <h2>
          <TitleWithInfo
            label="Мови за країнами"
            info="Які мови пропонувати відвідувачам із певних місць — окремо на сайті й окремо в грі (кабінет батьків, мова гри та озвучки). Де правила немає — доступні всі мови. Якщо місце підходить під кілька правил, діє перше зі списку. Мова, яку родина вже вибрала раніше, у неї залишається."
          >
            🗣️ Мови за країнами
          </TitleWithInfo>
        </h2>
        {rules.map((rule, index) => (
          <div key={index} className={styles.ruleRow}>
            <div className={styles.ruleBody}>
              <WherePicker value={rule.where} regions={regions} onChange={(where) => set(index, { where })} />
              <div className={styles.fields}>
                <LangBoxes label="Мови сайту" value={rule.site} onChange={(site) => set(index, { site })} />
                <LangBoxes label="Мови гри" value={rule.game} onChange={(game) => set(index, { game })} />
              </div>
            </div>
            <button type="button" className={styles.btnDanger} onClick={() => onChange(rules.filter((_, i) => i !== index))}>
              Видалити
            </button>
          </div>
        ))}
        <div className={styles.actions}>
          <button type="button" className={styles.btn} onClick={() => onChange([...rules, { where: [], site: [], game: [] }])}>
            + Додати правило
          </button>
        </div>
      </div>
    </section>
  );
}

function ItemRow({ name, hint, item, regions, onChange, strong }: { name: string; hint?: string; item: Item; regions: Region[]; onChange: (item: Item) => void; strong?: boolean }) {
  return (
    <div className={strong ? `${styles.itemRow} ${styles.itemRowHead}` : styles.itemRow}>
      <div className={styles.itemName}>
        {strong ? <strong>{name}</strong> : name}
        {hint && <span className={styles.gamesId}>{hint}</span>}
      </div>
      <select
        className={styles.select}
        value={modeOf(item)}
        aria-label={`Статус: ${name}`}
        onChange={(e) => {
          const mode = e.target.value as Mode;
          const { opens, before, ...plain } = item;
          onChange(mode === 'dated' ? { ...plain, status: 'on', opens: opens ?? dayFromToday(7), before: before ?? 'soon' } : { ...plain, status: mode });
        }}
      >
        {(Object.keys(MODE_NAME) as Mode[]).map((mode) => (
          <option key={mode} value={mode}>
            {MODE_NAME[mode]}
          </option>
        ))}
      </select>
      <select
        className={styles.select}
        value={item.scope}
        aria-label={`Де доступно: ${name}`}
        disabled={item.status === 'hidden'}
        onChange={(e) => onChange({ ...item, scope: e.target.value as Item['scope'], where: e.target.value === 'all' ? [] : item.where })}
      >
        {(Object.keys(SCOPE_NAME) as Item['scope'][]).map((scope) => (
          <option key={scope} value={scope}>
            {SCOPE_NAME[scope]}
          </option>
        ))}
      </select>
      {item.opens !== undefined && (
        <div className={`${styles.itemWhere} ${styles.fields}`}>
          <label className={styles.field}>
            Відкрити з дня (за київським часом)
            <input type="date" value={item.opens} min={dayFromToday(0)} onChange={(e) => onChange({ ...item, opens: e.target.value })} />
          </label>
          <label className={styles.field}>
            До цього дня
            <select className={styles.select} value={item.before ?? 'soon'} onChange={(e) => onChange({ ...item, before: e.target.value as Item['before'] })}>
              {(Object.keys(BEFORE_NAME) as NonNullable<Item['before']>[]).map((before) => (
                <option key={before} value={before}>
                  {BEFORE_NAME[before]}
                </option>
              ))}
            </select>
          </label>
          {item.opens && item.opens < dayFromToday(0) && <span className={styles.meta}>Цей день уже минув — зараз відкрито.</span>}
        </div>
      )}
      {item.scope !== 'all' && item.status !== 'hidden' && (
        <div className={styles.itemWhere}>
          <WherePicker value={item.where} regions={regions} onChange={(where) => onChange({ ...item, where })} />
        </div>
      )}
    </div>
  );
}

/** A folding group that opens by itself only once — when it has something set — and then obeys the hand. */
function Group({ title, startOpen, children }: { title: ReactNode; startOpen: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <details className={styles.itemGroup} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      {open && children}
    </details>
  );
}

function Games({ items, regions, onChange }: { items: AvailabilityRules['items']; regions: Region[]; onChange: (items: AvailabilityRules['items']) => void }) {
  // The catalogue as it is in the code: every galaxy with the games of its module.
  const galaxies = useMemo(
    () =>
      GALAXIES.map((galaxy) => ({
        galaxy,
        name: `${galaxy.icon} ${tApp('uk', galaxyKey(galaxy.id))}`,
        // In their sets (the Language galaxy: one per language) so each language's games sit together.
        sets: setsOf(galaxy.moduleId ? (moduleRegistry.get(galaxy.moduleId)?.subCategories ?? []) : []).map(({ group, subs }) => ({
          group,
          games: subs.map((sub) => ({ key: `game:${galaxy.moduleId}:${sub.id}`, name: `${sub.icon ?? ''} ${sub.label}`.trim(), id: sub.id })),
        })),
      })).map((g) => ({ ...g, games: g.sets.flatMap((set) => set.games) })),
    [],
  );
  const set = (key: string, item: Item) => onChange({ ...items, [key]: item });
  const changed = Object.values(items).filter(isSet).length;

  return (
    <section className={`${styles.gamesSection} ${styles.editor} ${styles.neonTeal}`}>
      <h2>
        <TitleWithInfo
          label="Ігри й розділи"
          info={
            <>
              Статус діє всюди: «Незабаром» — картка видна, але замкнена; «Сховано» — гри чи розділу немає зовсім. Другий список — де це
              взагалі доступно: всюди, тільки в певних країнах чи регіонах, або всюди, крім них. Сховати чи притримати розділ — означає
              сховати всі його ігри. «📅 З дати…» — гра (чи розділ) відкривається сама в обраний день о 00:00 за Києвом, а до того дня —
              як ти обереш: не показується, показується замкненою з написом «Відкриється 1 грудня» або вже відкрита. Розділ, у якому не
              лишилося жодної видимої гри, дітям не показується зовсім.
            </>
          }
        >
          🎮 Ігри й розділи
        </TitleWithInfo>
        <span className={styles.pillOff}>змінено: {changed}</span>
      </h2>
      {galaxies.map(({ galaxy, name, games, sets }) => {
        const own = items[`galaxy:${galaxy.id}`] ?? ON;
        return (
          <Group
            key={galaxy.id}
            startOpen={isSet(own) || games.some((game) => items[game.key] && isSet(items[game.key]))}
            title={
              <>
                {name}
                <span className={galaxy.comingSoon ? styles.pillOff : styles.pillOn}>{galaxy.comingSoon ? 'ще не відкрито в коді' : `ігор: ${games.length}`}</span>
                {isSet(own) && <span className={own.status === 'hidden' ? styles.pillBad : styles.pillOff}>{ruleText(own)}</span>}
                {!galaxy.comingSoon && games.length > 0 && !isSet(own) && games.every((game) => (items[game.key] ?? ON).status === 'hidden') && (
                  <span className={styles.pillBad}>🚫 усі ігри сховано — розділ не видно</span>
                )}
              </>
            }
          >
            <ItemRow strong name="Увесь розділ" item={own} regions={regions} onChange={(item) => set(`galaxy:${galaxy.id}`, item)} />
            {sets.map(({ group, games: setGames }) => (
              <div key={group?.id ?? 'all'} className={group ? styles.itemSet : undefined}>
                {group && (
                  <div className={styles.itemSetHead}>
                    {group.icon} {group.label}
                    <span className={styles.gamesCount}>ігор: {setGames.length}</span>
                  </div>
                )}
                {setGames.map((game) => (
                  <ItemRow key={game.key} name={game.name} hint={game.id} item={items[game.key] ?? ON} regions={regions} onChange={(item) => set(game.key, item)} />
                ))}
              </div>
            ))}
          </Group>
        );
      })}
    </section>
  );
}

// ---------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------

/**
 * `/admin/settings/availability` — what is offered where: the languages of the site and
 * of the game by country, and every game and galaxy — on, «soon» or put away,
 * everywhere or in some places only. One set of rules, saved whole
 * (`api/_lib/availability.js`); the server tells each visitor what applies in
 * their country.
 */
export function AvailabilityPage({ adminKey }: { adminKey: string }) {
  const [rules, setRules] = useState<AvailabilityRules>(EMPTY);
  const [kept, setKept] = useState<AvailabilityRules>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [siteBuild, setSiteBuild] = useState<SiteBuildState | null>(null);
  const [busy, setBusy] = useState(true);

  const run = useCallback(async (call: () => Promise<{ availability: AvailabilityRules; siteBuild?: SiteBuildState }>) => {
    setBusy(true);
    setError(null);
    try {
      const { availability, siteBuild: built } = await call();
      setRules(availability);
      setKept(availability);
      setSiteBuild(built ?? null);
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void run(() => adminApi.getAvailability(adminKey));
  }, [run, adminKey]);

  const change = (patch: Partial<AvailabilityRules>) => {
    setRules((now) => ({ ...now, ...patch }));
    setSaved(false);
  };
  const dirty = JSON.stringify(rules) !== JSON.stringify(kept);
  // A rule that is not finished would be dropped on saving — say so before it is.
  const unfinished = rules.langRules.some((rule) => rule.where.length === 0 || (rule.site.length === 0 && rule.game.length === 0)) || Object.values(rules.items).some((item) => (item.status !== 'hidden' && item.scope !== 'all' && item.where.length === 0) || item.opens === '');

  const save = async () => {
    if (await run(() => adminApi.saveAvailability(adminKey, rules))) setSaved(true);
  };

  return (
    <div className={styles.page}>
      <PageHead
        icon="globe"
        title={
          <>
            Доступність{' '}
            <InfoTip
              label="Доступність"
              text="Публічний сайт pulsarkids.com показує лише ігри, відкриті хоча б десь: сховані чи ще не відкриті (з датою в майбутньому) не мають сторінки, не потрапляють у списки й не рахуються в жодному числі на сайті; розділ без ігор зникає разом із карткою на головній. Сайт перезбирається сам після «Зберегти» і щоночі о 00:05 за Києвом. Країну відвідувача визначає сервер за його адресою в мережі. Якщо країну визначити не вдалося, мовні правила до нього не застосовуються, а те, що доступне «тільки в…», йому не показується."
            />
          </>
        }
        totals={
          <>
            <span>🗺️ Регіонів: {rules.regions.length}</span>
            <span>🌐 Правил мов: {rules.langRules.length}</span>
          </>
        }
      />

      {error && <p className={styles.noteErr}>{error}</p>}
      {saved && !dirty && <p className={styles.noteOk}>✓ Збережено. У грі відвідувачі побачать зміни протягом хвилини.</p>}
      {saved && !dirty && siteBuild && <p className={siteBuild === 'failed' ? styles.warn : styles.gamesNote}>{SITE_BUILD_NOTE[siteBuild]}</p>}
      {dirty && unfinished && (
        <p className={styles.warn}>
          Є незавершені правила: без місця або без жодної мови; гра «тільки в…» чи «крім…» без країн; «З дати…» без дати.
          Під час збереження такі правила не зберігаються.
        </p>
      )}

      <Regions
        regions={rules.regions}
        onChange={(regions) => {
          // A region that is gone is gone from every rule that named it.
          const alive = new Set(regions.map((r) => `@${r.id}`));
          const keep = (where: Place[]) => where.filter((place) => !place.startsWith('@') || alive.has(place));
          change({
            regions,
            langRules: rules.langRules.map((rule) => ({ ...rule, where: keep(rule.where) })),
            items: Object.fromEntries(Object.entries(rules.items).map(([key, item]) => [key, { ...item, where: keep(item.where) }])),
          });
        }}
      />
      <Languages rules={rules.langRules} regions={rules.regions} onChange={(langRules) => change({ langRules })} />
      <Games items={rules.items} regions={rules.regions} onChange={(items) => change({ items })} />

      {dirty && <SaveBar busy={busy} onSave={() => void save()} onCancel={() => setRules(kept)} />}
    </div>
  );
}
