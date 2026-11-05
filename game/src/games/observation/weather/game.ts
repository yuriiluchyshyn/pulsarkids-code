import type { LangCode } from '@/core/language';
import { fill } from '@/core/language/fill';
import type { ClockAnswer, Journal, JournalAnswer, JournalGame, JournalOutcome, JournalStep } from '@/core/game/journal/types';
import { observationTexts } from '../grammar';
import { adviseFor, bandOf, ITEM_ICONS, NOTE_ICONS, SLOT_OF, SLOTS } from './advice';
import { devicePlace } from './place';
import { sunDay } from './sun';
import {
  FALL_ICONS,
  FALLS,
  minutesOf,
  morningPhases,
  NOTHING,
  phaseAt,
  SKIES,
  skyIcon,
  STEP,
  TEMP,
  tempColor,
  weatherOf,
  type Phase,
} from './weather';

/** Observations are made in the morning: before 11:00. */
const OPENS_UNTIL = 11;
/** Artifacts for a day's first observation — about what a level of a game brings. */
const REWARD = 5;
/** Bars of the chart: the last two weeks noted. */
const CHART_DAYS = 14;

/** A temperature as the language writes it: «−5,5°», «+12°», «0°». */
export function formatTemp(t: number, lang: LangCode): string {
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(Math.abs(t));
  return `${t > 0 ? '+' : t < 0 ? '−' : ''}${number}°`;
}

/** A time as the language writes it: «07:40», «7:40 AM». */
export function formatTime(t: ClockAnswer, lang: LangCode): string {
  return new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, t.h, t.m));
}

/** The Sun of a day where the device is. */
const sunOf = (day: Date) => {
  const place = devicePlace(day);
  return sunDay(day, place.lat, place.lon);
};

const isClock = (a: JournalAnswer | undefined): a is ClockAnswer => Boolean(a) && typeof a === 'object' && !Array.isArray(a);

/** The same reason for the same thing on the same day; another day may tell another. */
function pickFor(day: string, id: string, pool: readonly string[]): string {
  let h = 0;
  for (const c of `${day}:${id}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length] ?? '';
}

/** «дощ і сніг», «rain and snow». */
function joined(words: string[], and: string): string {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} ${and} ${words[words.length - 1]}`;
}

export const weatherJournal: JournalGame = {
  opensUntil: OPENS_UNTIL,
  reward: REWARD,

  steps(lang, draft, day): JournalStep[] {
    const w = observationTexts(lang).weather;
    const sun = sunOf(day);
    const time = draft[STEP.time];
    // The sky is drawn as the clock says: the Moon while it is still night.
    const phase: Phase = isClock(time) ? phaseAt(minutesOf(time), sun) : 'day';
    const night = phase === 'night';
    return [
      {
        kind: 'clock',
        id: STEP.time,
        ask: w.steps.time.ask,
        note: w.steps.time.note,
        minuteStep: 5,
        initial: { h: 0, m: 0 },
        morning: true,
        phases: morningPhases(sun, w.phase, w.polar),
      },
      {
        kind: 'choice',
        id: STEP.sky,
        ask: w.steps.sky.ask,
        note: w.steps.sky.note,
        options: SKIES.map((id) => ({ id, icon: skyIcon(id, phase), label: night ? w.sky[id].night : w.sky[id].label })),
      },
      {
        kind: 'choice',
        id: STEP.fall,
        ask: w.steps.fall.ask,
        note: w.steps.fall.note,
        multiple: true,
        none: NOTHING,
        options: ([...FALLS, NOTHING] as const).map((id) => ({ id, icon: FALL_ICONS[id], label: w.fall[id].label })),
      },
      {
        kind: 'number',
        id: STEP.temp,
        ask: w.steps.temp.ask,
        note: w.steps.temp.note,
        min: TEMP.min,
        max: TEMP.max,
        step: TEMP.step,
        initial: TEMP.initial,
        unit: '°C',
        color: tempColor,
        gauge: 'thermometer',
      },
    ];
  },

  complete(answers, day): Record<string, JournalAnswer> {
    const time = answers[STEP.time];
    if (!isClock(time)) return {};
    return { [STEP.phase]: phaseAt(minutesOf(time), sunOf(day)) };
  },

  outcome(entry, lang, day): JournalOutcome {
    const w = observationTexts(lang).weather;
    const weather = weatherOf(entry);
    if (!weather) return { title: w.title, pastTitle: w.pastTitle, headline: '', lines: [], notes: [] };
    const advice = adviseFor(weather);
    const night = weather.phase === 'night';
    const sky = night ? w.sky[weather.sky].sayNight : w.sky[weather.sky].say;
    const falls = weather.falls.map((f) => w.fall[f].say);
    // The headline tells the thermometer's day («+3° — холодно»); the clothes are for how it feels (wet is colder).
    const band = w.band[bandOf(weather.temp)];
    const headline = falls.length ? fill(w.headlineFalls, { band, sky, falls: joined(falls, w.and) }) : fill(w.headline, { band, sky });
    // Said aloud as sentences, a slot each: «Вдягни футболку і шорти. На голову — кепку. На ноги — легке взуття.»
    const said = SLOTS.flatMap((slot) => {
      const things = advice.items.filter((item) => SLOT_OF[item] === slot).map((item) => w.items[item].say);
      return things.length ? [fill(w.speech[slot], { list: joined(things, w.and) })] : [];
    });
    const speech = [headline, ...said, ...advice.notes.map((note) => w.notes[note])].join(' ');
    return {
      title: w.title,
      pastTitle: w.pastTitle,
      speech,
      headline,
      lines: advice.items.map((item) => ({ icon: ITEM_ICONS[item], text: w.items[item].label, why: pickFor(day, item, w.items[item].why) })),
      notes: advice.notes.map((note) => ({ icon: NOTE_ICONS[note], text: w.notes[note] })),
    };
  },

  summary(entry, lang) {
    const weather = weatherOf(entry);
    if (!weather) return { icons: [] };
    return {
      icons: [skyIcon(weather.sky, weather.phase), ...weather.falls.map((f) => FALL_ICONS[f])],
      value: { text: formatTemp(weather.temp, lang), color: tempColor(weather.temp) },
      time: formatTime(weather.time, lang),
    };
  },

  stats(journal: Journal, lang) {
    const w = observationTexts(lang).weather;
    const days = Object.values(journal).map(weatherOf).filter((d) => d !== null);
    if (days.length === 0) return [];
    const temps = days.map((d) => d.temp);
    const coldest = Math.min(...temps);
    const warmest = Math.max(...temps);
    const stats = [
      { icon: '🥶', value: formatTemp(coldest, lang), label: w.stats.coldest, color: tempColor(coldest) },
      // One day, or days all alike: the coldest is also the warmest — said once.
      ...(warmest !== coldest ? [{ icon: '🥵', value: formatTemp(warmest, lang), label: w.stats.warmest, color: tempColor(warmest) }] : []),
      ...SKIES.map((sky) => ({ icon: skyIcon(sky, 'day'), value: String(days.filter((d) => d.sky === sky).length), label: w.stats[sky] })),
      ...FALLS.map((fall) => ({ icon: FALL_ICONS[fall], value: String(days.filter((d) => d.falls.includes(fall)).length), label: w.stats[fall] })),
    ];
    // A count of nothing says nothing: «0 with hail» is left out.
    return stats.filter((s) => s.value !== '0');
  },

  chart(journal: Journal) {
    return Object.keys(journal)
      .sort()
      .slice(-CHART_DAYS)
      .flatMap((day) => {
        const w = weatherOf(journal[day]);
        return w ? [{ day, value: w.temp, color: tempColor(w.temp) }] : [];
      });
  },
};
