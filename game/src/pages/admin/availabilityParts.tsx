import { useEffect, useState } from 'react';
import type { AvailabilityRules, Place, SiteBuildState } from '@/core/account/api/client';
import { LANG_CODES, language } from '@/core/language';
import { type Item } from './availabilityDraft';
import { countryName } from './links';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import styles from './Admin.module.css';

type Region = AvailabilityRules['regions'][number];
type LangRule = AvailabilityRules['langRules'][number];

const STATUS_NAME: Record<Item['status'], string> = { on: '✅ Увімкнено', soon: '⏳ Незабаром', hidden: '🚫 Вимкнено' };
const SCOPE_NAME: Record<Item['scope'], string> = { all: 'Усюди', only: 'Лише в…', except: 'Усюди, крім…' };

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
export const SITE_BUILD_NOTE: Record<SiteBuildState, string> = {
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
/** What a rule says, in a few words — on its switch; a rule that is not special is simply on or off. */
export function ruleText(item: Item): string {
  return item.opens !== undefined ? `📅 з ${shortDay(item.opens)}` : STATUS_NAME[item.status];
}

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

/** The markets worth a tick of their own; any other country is typed. */
const MARKETS = ['UA', 'PL', 'US', 'CA'];

function WherePicker({ value, regions, onChange }: { value: Place[]; regions: Region[]; onChange: (where: Place[]) => void }) {
  const picked = value.filter((place) => place.startsWith('@'));
  const countries = value.filter((place) => !place.startsWith('@'));
  return (
    <div className={styles.where}>
      <div className={styles.dims}>
        {[...MARKETS.map((code) => ({ place: code, name: countryName(code) })), ...regions.map(({ id, name }) => ({ place: `@${id}`, name: `🗺️ ${name}` }))].map(({ place, name }) => (
          <label key={place} className={styles.dim}>
            <input type="checkbox" checked={value.includes(place)} onChange={(e) => onChange(e.target.checked ? [...value, place] : value.filter((p) => p !== place))} />
            {name}
          </label>
        ))}
      </div>
      <CountriesInput label="Усі обрані країни (двобуквені коди через кому)" value={countries} onChange={(next) => onChange([...picked, ...next])} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// The regions, the languages, the rule of one game or galaxy
// ---------------------------------------------------------------------------

export function Regions({ regions, onChange }: { regions: Region[]; onChange: (regions: Region[]) => void }) {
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

export function Languages({ rules, regions, onChange }: { rules: LangRule[]; regions: Region[]; onChange: (rules: LangRule[]) => void }) {
  const set = (index: number, patch: Partial<LangRule>) => onChange(rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)));
  return (
    <section className={styles.gamesSection}>
      <div className={styles.editor}>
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

/** The state of one game or galaxy, with the day it opens on. */
export function ItemRule({ name, item, onChange }: { name: string; item: Item; onChange: (item: Item) => void }) {
  return (
    <div className={styles.itemRow}>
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
    </div>
  );
}

/** Where one game or galaxy is seen: everywhere, only in the places chosen, or everywhere but them. */
export function ItemPlaces({ name, item, regions, onChange }: { name: string; item: Item; regions: Region[]; onChange: (item: Item) => void }) {
  return (
    <div className={styles.where}>
      <select
        className={styles.select}
        value={item.scope}
        aria-label={`Де видно: ${name}`}
        onChange={(e) => onChange({ ...item, scope: e.target.value as Item['scope'], where: e.target.value === 'all' ? [] : item.where })}
      >
        {(Object.keys(SCOPE_NAME) as Item['scope'][]).map((scope) => (
          <option key={scope} value={scope}>
            {SCOPE_NAME[scope]}
          </option>
        ))}
      </select>
      {item.scope !== 'all' && <WherePicker value={item.where} regions={regions} onChange={(where) => onChange({ ...item, where })} />}
    </div>
  );
}
