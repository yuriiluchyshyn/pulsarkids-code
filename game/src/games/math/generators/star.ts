import type { LangCode } from '@/core/language';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Glyph, PathStar, StarPathPayload } from '@/core/game/templates/types';
import type { MazeRule } from '@/core/game/templates/validate';
import { pick, randInt, shuffle, uid } from '@/core/utils/random';
import { FIGURES } from '@/games/astronomy/content/data';
import { astronomyTexts } from '@/games/astronomy/grammar';
import { mathTexts } from '../grammar';
import { fitting, ruleWords, sampleOf, wall, type Plan, type Sum } from './maze';

/**
 * «Зоряна Стежка» (UI_STAR_PATH): from the star the child stands on, rays run out to two to six stars; the child taps
 * the one the rule leads to, and new rays light from it. 200 steps (`Docs/games/not_implemented/зоряна_стежка`):
 *
 *   A   1–20   each next star +1, +2, +5, +10                      2 → 3 rays
 *   B  21–40   down and up: −1, −2, +3, +4, −5, +10                 3 rays
 *   C  41–60   the times table in order; multiples of 2, 5, 10, 3, 4   3 → 4
 *   D  61–75   even, odd, between two numbers                       4
 *   E  76–95   ×2, ×3, ÷2, ×10; multiples of 6, 7, 8, 9            4 → 5
 *   F  96–115  problems on the stars that make N                    4 → 5
 *   G 116–135  two steps taking turns (+2 then ×2)                  5
 *   H 136–150  fractions equal to one; +0,5 and +1/4 steps         5
 *   I 151–165  below zero                                           5 → 6
 *   J 166–185  three steps going round                              4 → 6
 *   K 186–200  every rule, six rays, twelve stars
 *
 * Harder means more rays, a harder rule, traps more like the right star and a longer path. About one path in three
 * runs along the stars of a real constellation («Космічний Навігатор»'s seventeen) and is named at the end.
 */
export const STAR_STEPS = 200;
const BLOCKS = [1, 21, 41, 61, 76, 96, 116, 136, 151, 166, 186];

type Op = '+' | '-' | '*' | '/';
/** A path's rule: steps (one, or several taking turns), or a rule every star of the way fits. */
type Rule = { kind: 'steps'; ops: [Op, number][]; start: number; decimals?: boolean } | { kind: 'fits'; plan: Plan };

interface StarPlan {
  rule: Rule;
  rays: number;
  length: number;
  /** 0–1: how like the right star the traps are. */
  close: number;
  negative: boolean;
}

const along = (s: number, from: number, to: number): number => (to > from ? (s - from) / (to - from) : 0);
const fitsPlan = (rule: MazeRule, max: number, close: number, extra: Partial<Plan> = {}): Rule => ({
  kind: 'fits',
  plan: { rule, size: 6, dead: 0, inOrder: false, max, negative: false, close, ...extra },
});

/** The plan of a step. */
export function starPlan(step: number): StarPlan {
  const s = Math.max(1, Math.min(STAR_STEPS, Math.round(step)));
  const length = Math.min(12, 5 + Math.floor((s - 1) / 25));
  if (s <= 20) {
    const k = [1, 2, 5, 10][Math.floor((s - 1) / 5)];
    return { rule: { kind: 'steps', ops: [['+', k]], start: randInt(0, 10) }, rays: s <= 10 ? 2 : 3, length, close: along(s, 1, 20), negative: false };
  }
  if (s <= 40) {
    const [op, k] = ([['-', 1], ['-', 2], ['+', 3], ['+', 4], ['-', 5], ['+', 10]] as [Op, number][])[(s - 21) % 6];
    return { rule: { kind: 'steps', ops: [[op, k]], start: op === '-' ? randInt(k * length + 5, 100) : randInt(0, 40) }, rays: 3, length, close: along(s, 21, 40), negative: false };
  }
  if (s <= 60) {
    const close = along(s, 41, 60);
    if (s % 2) {
      const k = [2, 3, 4, 5, 6, 7, 8, 9][(s - 41) % 8];
      return { rule: { kind: 'steps', ops: [['+', k]], start: k }, rays: s <= 50 ? 3 : 4, length, close, negative: false };
    }
    const k = [2, 5, 10, 3, 4][(s - 42) % 5];
    return { rule: fitsPlan({ kind: 'multiple', k }, k * 12, close), rays: s <= 50 ? 3 : 4, length, close, negative: false };
  }
  if (s <= 75) {
    const close = along(s, 61, 75);
    if (s <= 70) return { rule: fitsPlan({ kind: s % 2 ? 'odd' : 'even' }, 100, close), rays: 4, length, close, negative: false };
    const from = randInt(10, 60);
    return { rule: fitsPlan({ kind: 'range', from, to: from + randInt(15, 30) }, 100, close), rays: 4, length, close, negative: false };
  }
  if (s <= 95) {
    const close = along(s, 76, 95);
    const short = Math.min(length, 6);
    if (s % 2) {
      const [op, k] = ([['*', 2], ['*', 3], ['/', 2], ['*', 10]] as [Op, number][])[Math.floor((s - 76) / 2) % 4];
      const start = op === '/' ? randInt(1, 3) * 2 ** (short - 1) : op === '*' && k === 10 ? randInt(1, 9) : randInt(1, 3);
      return { rule: { kind: 'steps', ops: [[op, k]], start }, rays: s <= 85 ? 4 : 5, length: k === 10 ? Math.min(short, 4) : k === 3 ? Math.min(short, 5) : short, close, negative: false };
    }
    const k = [6, 7, 8, 9][((s - 76) / 2) % 4];
    return { rule: fitsPlan({ kind: 'multiple', k }, k * 12, close), rays: s <= 85 ? 4 : 5, length, close, negative: false };
  }
  if (s <= 115) {
    const close = along(s, 96, 115);
    const sum: Sum = s <= 102 ? 'add20' : s <= 108 ? 'add100' : 'muldiv';
    const n = sum === 'add20' ? randInt(8, 20) : sum === 'add100' ? randInt(25, 95) : pick([12, 16, 18, 20, 24, 30, 36]);
    return { rule: fitsPlan({ kind: 'equals', n }, 100, close, { sum }), rays: s <= 105 ? 4 : 5, length, close, negative: false };
  }
  if (s <= 135) {
    const pairs: [Op, number][][] = [[['+', 2], ['*', 2]], [['-', 3], ['+', 5]], [['*', 3], ['-', 1]], [['+', 10], ['-', 4]], [['*', 2], ['-', 2]]];
    const ops = pairs[(s - 116) % pairs.length];
    return { rule: { kind: 'steps', ops, start: randInt(2, 6) }, rays: 5, length: Math.min(length, 8), close: along(s, 116, 135), negative: false };
  }
  if (s <= 150) {
    const close = along(s, 136, 150);
    if (s % 2) return { rule: { kind: 'steps', ops: [['+', pick([0.5, 0.25])]], start: randInt(0, 4), decimals: true }, rays: 5, length, close, negative: false };
    const [n, d] = pick([[1, 2], [1, 3], [1, 4], [3, 4]] as const);
    return { rule: fitsPlan({ kind: 'fraction', n, d }, 1, close), rays: 5, length, close, negative: false };
  }
  if (s <= 165) {
    const close = along(s, 151, 165);
    if (s % 2) {
      const k = pick([2, 3, 4, 5]);
      return { rule: { kind: 'steps', ops: [['-', k]], start: randInt(k, k * 3) }, rays: s <= 158 ? 5 : 6, length, close, negative: true };
    }
    return { rule: fitsPlan({ kind: 'multiple', k: pick([3, 4, 5, 6]) }, 60, close, { negative: true }), rays: s <= 158 ? 5 : 6, length, close, negative: true };
  }
  if (s <= 185) {
    const triples: [Op, number][][] = [[['+', 2], ['+', 3], ['-', 1]], [['*', 2], ['+', 1], ['-', 3]], [['+', 5], ['-', 2], ['+', 1]], [['+', 10], ['-', 5], ['*', 2]]];
    return { rule: { kind: 'steps', ops: triples[(s - 166) % triples.length], start: randInt(1, 5) }, rays: s <= 175 ? 4 : s <= 180 ? 5 : 6, length: Math.min(length, 9), close: along(s, 166, 185), negative: false };
  }
  // K: every block, six rays, the longest paths.
  const from = [20, 40, 59, 75, 95, 115, 135, 150, 165, 185][(s - 186) % 10];
  return { ...starPlan(from), rays: 6, length: 12, close: 1 };
}

/** The intro of the block a step is in. */
export function starIntro(step: number, lang?: LangCode): string | undefined {
  const block = [...BLOCKS].reverse().find((b) => b <= step) ?? 1;
  return mathTexts(lang).star.introAt(block);
}

// ------------------------------------------------------------------ numbers —

const SIGN: Record<Op, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const apply = (v: number, [op, k]: [Op, number]): number => Math.round((op === '+' ? v + k : op === '-' ? v - k : op === '*' ? v * k : v / k) * 1000) / 1000;
const num = (v: number, point: string): string => (v < 0 ? `−${-v}` : String(v)).replace('.', point);
const opText = ([op, k]: [Op, number], point: string): string => `${SIGN[op]}${num(k, point)}`;
const line = (v: number, [op, k]: [Op, number], point: string): string => `${num(v, point)} ${SIGN[op]} ${num(k, point)} = ${num(apply(v, [op, k]), point)}`;

/** The traps beside the right star of a stepping rule: other steps from the same star, the nearer the further along. */
function trapsFor(from: number, step: [Op, number], others: [Op, number][], count: number, plan: StarPlan, point: string): { v: number; check: string }[] {
  const right = apply(from, step);
  const [op, k] = step;
  const alike: [Op, number][] = [[op, k + 1], [op, Math.max(1, k - 1)], [op === '+' ? '-' : op === '-' ? '+' : op === '*' ? '+' : '-', k], ...others];
  const far: [Op, number][] = [['+', 10], ['-', 10], ['+', 7], ['*', 2], ['-', 3], ['+', 20]];
  const out: { v: number; check: string }[] = [];
  for (const s of shuffle([...(Math.random() < 0.3 + 0.6 * plan.close ? alike : []), ...shuffle(alike), ...shuffle(far)])) {
    if (out.length >= count) break;
    const v = apply(from, s);
    // A share that does not come out whole is no star of a whole-number path.
    if (v === right || out.some((o) => o.v === v) || (!plan.negative && v < 0) || !Number.isFinite(v) || (s[0] === '/' && !Number.isInteger(v))) continue;
    out.push({ v, check: line(from, s, point) });
  }
  // Too few traps from other steps: the numbers just above and below the right one — never below zero where none are met.
  for (let d = 1; out.length < count && d < 1000; d += 1) {
    for (const v of [right + d, right - d]) {
      if (out.length < count && !out.some((o) => o.v === v) && (plan.negative || v >= 0)) out.push({ v, check: `${num(v, point)} ≠ ${num(right, point)}` });
    }
  }
  return out;
}

// ------------------------------------------------------------------ the sky —

const RAY = 130;
/** Stars closer than this to each other would be hard to tell apart by touch. */
const GAP = 78;

interface Spot {
  x: number;
  y: number;
}
const dist = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);
const deg = (r: number): number => (r * 180) / Math.PI;

/** Places for the traps around a star: fanned out ahead, away from every star already on the sky. */
function fanOut(at: Spot, heading: number, taken: Spot[], count: number, avoid: number[]): Spot[] {
  const out: Spot[] = [];
  for (let guard = 0; guard < 800 && out.length < count; guard += 1) {
    // Ahead first; a crowded sky (a constellation) lets the traps go any way that is free, a little further out.
    const wide = guard >= 300;
    const a = wide ? (randInt(0, 359) * Math.PI) / 180 : heading + (randInt(-100, 100) * Math.PI) / 180;
    if (avoid.some((b) => Math.abs(deg(Math.atan2(Math.sin(a - b), Math.cos(a - b)))) < (wide ? 22 : 28))) continue;
    const r = RAY * (0.75 + Math.random() * (wide ? 0.6 : 0.35));
    const spot = { x: at.x + r * Math.cos(a), y: at.y + r * Math.sin(a) };
    if ([...taken, ...out].some((t) => dist(t, spot) < (wide ? GAP - 12 : GAP))) continue;
    out.push(spot);
    avoid.push(a);
  }
  return out;
}

/** The way across the sky: each hop turned a little from the last, never square to it, never back onto a star. */
function wander(length: number): Spot[] {
  for (let tries = 0; tries < 50; tries += 1) {
    const spots: Spot[] = [{ x: 0, y: 0 }];
    let heading = (randInt(0, 359) * Math.PI) / 180;
    let ok = true;
    for (let i = 1; i < length && ok; i += 1) {
      let placed = false;
      for (let g = 0; g < 60 && !placed; g += 1) {
        const turn = randInt(-65, 65);
        if (Math.abs(Math.abs(turn) - 90) < 10) continue;
        const a = heading + (turn * Math.PI) / 180;
        const r = RAY * (0.85 + Math.random() * 0.3);
        const prev = spots[i - 1];
        const spot = { x: prev.x + r * Math.cos(a), y: prev.y + r * Math.sin(a) };
        if (spots.some((s) => dist(s, spot) < GAP * 1.3)) continue;
        spots.push(spot);
        heading = a;
        placed = true;
      }
      ok = placed;
    }
    if (ok) return spots;
  }
  return Array.from({ length }, (_, i) => ({ x: i * RAY, y: (i % 2) * 40 }));
}

/** The stars of a constellation as a path: its own shape, scaled so a hop is about one ray long. */
function constellationSpots(stars: [number, number][]): Spot[] {
  const hops = stars.slice(1).map((s, i) => Math.hypot(s[0] - stars[i][0], s[1] - stars[i][1]));
  const scale = RAY / (hops.reduce((a, b) => a + b, 0) / hops.length);
  return stars.map(([x, y]) => ({ x: x * scale, y: y * scale }));
}

/**
 * «Зоряна Стежка»: one path of the step's plan. The path's numbers come first (by its rule), then the sky: the way
 * across it, the traps fanned out from every star of the way.
 */
export function generateStarPath(config: TaskConfig): TaskInstance<StarPathPayload> {
  const T = mathTexts(config.lang);
  const plan = starPlan(config.step);
  const point = T.maze.point;
  // Roughly one path in three is a constellation (`index` is the task's place in the level being made).
  const figureAt = (config.index ?? randInt(0, 2)) % 3 === 1 ? FIGURES.findIndex((f) => f.stars.length >= 4 && f.stars.length <= Math.max(5, plan.length + 3) && Math.random() < 0.5) : -1;
  const figure = figureAt >= 0 ? FIGURES[figureAt] : null;
  const length = figure ? figure.stars.length : plan.length;

  // The way's numbers, and the traps from each of its stars.
  const way: { label: Glyph[]; check: string; v: number }[] = [];
  const traps: { label: Glyph[]; check: string; v: number; why: string }[][] = [];
  const rule = plan.rule;
  let hops: string[] | undefined;
  let card: StarPathPayload['card'];
  let prompt: string;
  if (rule.kind === 'steps') {
    let v = rule.start;
    way.push({ v, label: [num(v, point)], check: num(v, point) });
    hops = [];
    for (let i = 1; i < length; i += 1) {
      const step = rule.ops[(i - 1) % rule.ops.length];
      const next = apply(v, step);
      way.push({ v: next, label: [num(next, point)], check: line(v, step, point) });
      hops.push(opText(step, point));
      const right = line(v, step, point);
      traps.push(
        trapsFor(v, step, rule.ops.filter((o) => o !== step), plan.rays - 1, plan, point).map((t) => ({ v: t.v, label: [num(t.v, point)], check: t.check, why: T.star.why(t.check, right) })),
      );
      v = next;
    }
    const sample = way.slice(0, 4).map((w) => num(w.v, point)).join(', ');
    const ops = rule.ops.map((o) => opText(o, point)).join(', ');
    card = rule.ops.length === 1 ? { text: T.star.card('step', { op: ops, sample }), sample: [sample, ' …'] } : { text: T.star.card('pattern', { ops, sample }), sample: [sample, ' …'] };
    prompt = rule.ops.length === 1 ? T.star.step(rule.ops[0][0], rule.ops[0][1], num(rule.ops[0][1], point)) : T.star.pattern(ops);
  } else {
    const cells = fitting(rule.plan, length, point);
    cells.forEach((c) => way.push({ v: c.v, label: c.label ?? [num(c.v, point)], check: c.check }));
    for (let i = 1; i < length; i += 1) {
      const list: { label: Glyph[]; check: string; v: number; why: string }[] = [];
      for (let g = 0; g < 40 && list.length < plan.rays - 1; g += 1) {
        const w = wall(rule.plan, point);
        const label = w.label ?? [num(w.v, point)];
        // Two choices from one star never look the same.
        if (list.some((l) => JSON.stringify(l.label) === JSON.stringify(label))) continue;
        list.push({ v: w.v, label, check: w.check, why: T.star.why(w.check, way[i].check) });
      }
      traps.push(list);
    }
    const sample = sampleOf(rule.plan);
    const words = ruleWords(rule.plan, T.maze, sample.text);
    card = { text: words.card, sample: sample.glyphs };
    prompt = words.prompt;
  }

  // The sky: the way's stars, then the traps fanned out from each.
  const spots = figure ? constellationSpots(figure.stars) : wander(length);
  const stars: PathStar[] = way.map((w, i) => ({ id: `s${i}`, ...spots[i], label: w.label, check: w.check }));
  const rays: StarPathPayload['rays'] = [];
  const taken: Spot[] = [...spots];
  for (let i = 0; i < length - 1; i += 1) {
    const at = spots[i];
    const next = spots[i + 1];
    const heading = Math.atan2(next.y - at.y, next.x - at.x);
    const back = i > 0 ? [Math.atan2(spots[i - 1].y - at.y, spots[i - 1].x - at.x)] : [];
    const places = fanOut(at, heading, taken, traps[i].length, [heading, ...back]);
    places.forEach((p, j) => {
      const t = traps[i][j];
      const id = `t${i}_${j}`;
      stars.push({ id, x: p.x, y: p.y, label: t.label, check: t.check, why: t.why });
      rays.push({ from: `s${i}`, to: id });
      taken.push(p);
    });
    rays.push({ from: `s${i}`, to: `s${i + 1}` });
  }

  const names = figure ? astronomyTexts(config.lang).figure(figureAt) : null;
  return {
    id: uid('sp'),
    key: `star:${JSON.stringify(rule.kind === 'steps' ? rule.ops : rule.plan.rule)}:${way.map((w) => w.check).join('|')}`,
    prompt,
    reward: 2 + Math.floor(config.step / 50),
    ...(names ? { outro: [`${T.star.found(names.name)} ${names.fact}`] } : {}),
    payload: {
      template: Mechanics.StarPath,
      stars: shuffle(stars),
      rays: shuffle(rays),
      path: way.map((_, i) => `s${i}`),
      ...(hops ? { hops } : {}),
      card,
      ladder: { checks: T.star.checks, next: T.star.next },
      // Few rays: help after the first wrong star, or the traps run out before the ladder's top.
      ladderAfter: plan.rays <= 4 ? 1 : 2,
      hint: card.text,
      ...(figure && names ? { constellation: { name: names.name, emoji: figure.emoji } } : {}),
    },
  };
}

