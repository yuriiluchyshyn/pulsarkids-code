// Content sanity check: loads every registered learning module through Vite
// (so `@/` aliases, TSX and CSS modules resolve) and plays the generators at
// every path step, asserting each task is well-formed and solvable.
//
//   npm run check:content
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** The drawings of «Склади Карту», a stage at a time (`core/game/templates/mapArt`). */
const mapStages = new Map();
const mapStage = (stage) => {
  if (!mapStages.has(stage)) mapStages.set(stage, JSON.parse(readFileSync(new URL(`../src/core/game/templates/mapArt/s${stage}.json`, import.meta.url), 'utf8')));
  return mapStages.get(stage);
};
import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
  plugins: [],
});

/** The waters drawn on the globe of «Водойми». */
const GLOBE_WATERS = JSON.parse(readFileSync(new URL('../src/core/game/templates/globeArt/water.json', import.meta.url), 'utf8'));

/** Streaks as a child who has reached them all has them: any id, far past the unlock. */
const EVERY_STREAK = new Proxy({}, { get: () => 9 });

let tasksChecked = 0;
const problems = [];

function unique(ids, what) {
  assert.equal(new Set(ids).size, ids.length, `${what}: duplicate ids ${ids.join(',')}`);
}

const digitSum = (n) => String(Math.abs(n)).split('').reduce((sum, d) => sum + Number(d), 0);
/** Divisors whose rule has already been checked against the numbers themselves. */
const rulesChecked = new Set();

/** The holes a board fills its script with, by the kind of picture it is drawn on — and nothing else. */
const BOARD_HOLES = {
  divisible: ['n', 'times', 'left', 'mark', 'off', 'parted', 'small', 'whole'],
  alphabet: ['next', 'N', 'prev', 'P', 'nextId', 'started'],
};
/** What a help may make blink, by the start of its id. */
const FOCUS_KINDS = ['hand', 'slice', 'glyph', 'piece', 'bubble', 'abc', 'div', 'choice', 'tube', 'glitter', 'pan'];
const STRIP_STAGES = ['first', 'second', 'cut', 'move', 'total', 'reduced'];
const TONES = ['hour', 'minute', 'day', 'sum'];

/** Every id a part of this task's board answers to, by kind — what a beat may name. */
function partsOf(p, scene) {
  const pieces = [...(p.pieces ?? []), ...(p.stimulus?.pieces ?? [])].map((x) => x.id);
  const bubbles = [...(p.bubbles ?? []), ...(p.extras ?? [])].map((x) => x.id);
  return {
    // a pie on the board, or the one the hint panel draws
    slice: p.stimulus?.pie ? p.stimulus.pie.denom : scene?.kind === 'pie' ? scene.denom : 0,
    glyph: p.stimulus?.glyphs ? p.stimulus.glyphs.length : 0,
    piece: new Set(pieces),
    bubble: new Set(bubbles),
    choice: new Set((p.options ?? []).map((o) => o.id)),
    tube: new Set((p.tubes ?? []).map((t) => t.id)),
    glitter: new Set((p.glitters ?? []).map((g) => g.id)),
  };
}

/** Checks one script: well-formed, every hole filled (or filled by its board), every blinking part real. */
function checkScript(script, p, what, fillScript) {
  assert.ok(Array.isArray(script.beats) && script.beats.length >= 1, `${what}: no beats`);
  const board = script.by === 'board';
  const scene = script.scene;
  const allowed = board ? BOARD_HOLES[scene?.kind] : [];
  assert.ok(!board || allowed, `${what}: a board's script must be drawn on a picture the board knows how to fill`);
  const parts = partsOf(p, scene);
  const letters = scene?.kind === 'alphabet' ? new Set(scene.letters) : null;

  for (const b of script.beats) {
    assert.ok(typeof b.text === 'string' && b.text.trim(), `${what}: an empty beat`);
    assert.ok(!/undefined|null|NaN|\[object/.test(b.text), `${what}: a broken beat «${b.text}»`);
    for (const hole of b.text.match(/\{(\w+)\}/g) ?? []) assert.ok(allowed.includes(hole.slice(1, -1)), `${what}: «${b.text}» has ${hole}, which nothing fills`);
    for (const cond of [b.if, b.unless].filter((c) => c !== undefined)) assert.ok(board && allowed.includes(cond), `${what}: a condition on «${cond}», which nothing fills`);
    if (b.tone !== undefined) assert.ok(TONES.includes(b.tone), `${what}: unknown tone ${b.tone}`);
    if (b.show !== undefined && scene?.kind === 'strips') assert.ok(STRIP_STAGES.includes(b.show), `${what}: the strips have no stage «${b.show}»`);
    for (const id of b.focus ?? []) {
      const [kind, ...rest] = id.split(':');
      const name = rest.join(':');
      assert.ok(FOCUS_KINDS.includes(kind) && name, `${what}: «${id}» names nothing a hint can light`);
      const templated = /\{\w+\}/.test(name);
      if (templated) {
        for (const hole of name.match(/\{(\w+)\}/g)) assert.ok(allowed.includes(hole.slice(1, -1)), `${what}: «${id}» has a hole nothing fills`);
        continue;
      }
      if (kind === 'slice') assert.ok(Number(name) >= 0 && Number(name) < parts.slice, `${what}: «${id}» — the pie has ${parts.slice} slices`);
      if (kind === 'glyph') assert.ok(Number(name) >= 0 && Number(name) < parts.glyph, `${what}: «${id}» — the line has ${parts.glyph} pieces`);
      if (kind === 'piece') assert.ok(parts.piece.has(name), `${what}: «${id}» is not a piece of the figure`);
      if (kind === 'bubble') assert.ok(parts.bubble.has(name), `${what}: «${id}» is not a bubble`);
      if (kind === 'choice') assert.ok(parts.choice.has(name), `${what}: «${id}» is not an answer on the board`);
      if (kind === 'tube') assert.ok(parts.tube.has(name), `${what}: «${id}» is not a tube on the table`);
      if (kind === 'glitter') assert.ok(parts.glitter.has(name), `${what}: «${id}» is not a glitter on the shelf`);
      if (kind === 'pan') assert.ok(p.template === 'UI_BALANCE_SCALE' && (name === 'left' || (name === 'right' && p.right)), `${what}: «${id}» is not a pan of the scales`);
      if (kind === 'abc') assert.ok(letters?.has(name), `${what}: «${id}» is not in the alphabet strip`);
      if (kind === 'hand') assert.ok(scene?.kind === 'clock' || p.stimulus?.clock, `${what}: «${id}», and there is no clock to blink`);
      if (kind === 'div') assert.ok(scene?.kind === 'divisible', `${what}: «${id}» without the groups picture`);
    }
  }
  if (script.after?.mistakes !== undefined) assert.ok(Number.isInteger(script.after.mistakes) && script.after.mistakes >= 1, `${what}: help after ${script.after.mistakes} mistakes`);

  // A board's script, once filled in, says everything and keeps no condition.
  if (board) {
    const flags = ['off', 'parted', 'whole', 'started'];
    const sample = Object.fromEntries(allowed.map((h) => [h, flags.includes(h) ? 1 : h === 'N' || h === 'P' ? [...(letters ?? ['A'])][0] : '7']));
    const filled = fillScript(script, sample);
    assert.ok(filled.beats.length >= 1, `${what}: nothing left to say once filled`);
    for (const b of filled.beats) {
      assert.ok(!/\{\w+\}/.test(b.text + (b.focus ?? []).join(' ')), `${what}: «${b.text}» still has a hole once filled`);
      assert.ok(b.if === undefined && b.unless === undefined, `${what}: a filled script keeps its conditions`);
    }
  }
}

/** The number an answer card stands for: `-3`, `0.75`, `3/4`, `-1:1/2`. */
function valueOfCard(id) {
  const m = /^(-?)(?:(\d+):)?(\d+)(?:\/(\d+))?$|^(-?\d*\.\d+)$/.exec(id);
  assert.ok(m, `${id} is not a number of a card`);
  if (m[5] !== undefined) return Number(m[5]);
  const sign = m[1] ? -1 : 1;
  const whole = m[2] ? Number(m[2]) : 0;
  return Math.round(sign * (whole + (m[4] ? Number(m[3]) / Number(m[4]) : Number(m[3]))) * 1e6) / 1e6;
}

/**
 * The pictures a help is drawn on are read by a child as the truth, so each is
 * measured against the task's own answer and against arithmetic.
 */
function checkScene(scene, p, what, beats = p.help?.beats ?? p.hints ?? []) {
  // A ladder folds the beats in between into one rung: its stages are those of the beats, in order, from the first to the last.
  const inOrder = (stages, msg) => {
    // A rung that only says where to look brings out no stage of its own.
    const shows = beats.map((b) => b.show).filter(Boolean);
    if (shows.length === stages.length) return assert.deepEqual(shows, stages, msg);
    const at = shows.map((x) => stages.indexOf(x));
    // A first rung with no stage of its own leaves the scene on its first stage.
    assert.ok((at[0] === 0 || !beats[0]?.show) && at[at.length - 1] === stages.length - 1 && at.every((i, k) => i >= 0 && (k === 0 || i > at[k - 1])), msg);
  };
  switch (scene.kind) {
    case 'strips': {
      const [one, two] = scene.same ? [scene.same.a, scene.same.b] : [scene.a, scene.b];
      assert.equal(one.d, scene.total.d, `${what}: the first fraction is not on the common bottom`);
      assert.equal(two.d, scene.total.d, `${what}: the second fraction is not on the common bottom`);
      assert.equal(scene.op === '+' ? one.n + two.n : one.n - two.n, scene.total.n, `${what}: the coloured parts do not add up`);
      // More than a whole is drawn on a second strip, so only a total of nothing is wrong.
      assert.ok(scene.total.n >= 1, `${what}: ${scene.total.n}/${scene.total.d} colours nothing in`);
      // Re-cutting only cuts the same strip finer — the fraction it stands for does not change.
      if (scene.same) {
        assert.equal(scene.same.a.n * scene.a.d, scene.a.n * scene.same.a.d, `${what}: the first strip changed value when it was re-cut`);
        assert.equal(scene.same.b.n * scene.b.d, scene.b.n * scene.same.b.d, `${what}: the second strip changed value when it was re-cut`);
      }
      // The strips end on the answer the board asks for, and on no simpler one of their own.
      const end = scene.reduced ?? scene.total;
      assert.ok(Math.abs(end.n / end.d - valueOfCard(p.correctId)) < 1e-6, `${what}: the strips end on ${end.n}/${end.d}, and the board wants ${p.correctId}`);
      inOrder(STRIP_STAGES.filter((s) => (s !== 'cut' || scene.same) && (s !== 'reduced' || scene.reduced)), `${what}: a beat to every stage of the strips, in order`);
      break;
    }
    case 'divisible': {
      assert.equal(scene.by, p.divisor, `${what}: the help is about a different number than the maze`);
      if (rulesChecked.has(scene.by)) break;
      rulesChecked.add(scene.by);
      // The rule itself must be true of every number, not only of the maze's.
      const upTo = 300;
      switch (scene.how) {
        case 'ending':
          assert.ok(scene.marks.length >= 1 && scene.marks.every((m) => m >= 0 && m <= 9), `÷${scene.by}: ${scene.marks} are not digits`);
          for (let n = 1; n <= upTo; n += 1) assert.equal(n % scene.by === 0, scene.marks.includes(n % 10), `÷${scene.by}: «ends in ${scene.marks}» is wrong about ${n}`);
          break;
        case 'digits':
          for (let n = 1; n <= upTo; n += 1) assert.equal(n % scene.by === 0, digitSum(n) % scene.by === 0, `÷${scene.by}: the sum-of-digits rule is wrong about ${n}`);
          break;
        case 'pair':
          assert.equal(scene.marks.length, 2, `÷${scene.by}: a pair rule needs two numbers`);
          for (let n = 1; n <= upTo; n += 1) assert.equal(n % scene.by === 0, scene.marks.every((m) => n % m === 0), `÷${scene.by}: «divides by ${scene.marks}» is wrong about ${n}`);
          break;
        case 'twice':
          assert.equal(2 ** scene.marks.length, scene.by, `÷${scene.by}: ${scene.marks.length} halvings make ÷${2 ** scene.marks.length}`);
          break;
        case 'count':
          assert.equal(scene.marks.length, 0, `÷${scene.by}: a number counted out has nothing to mark`);
          break;
        default:
          assert.fail(`÷${scene.by}: unknown rule ${scene.how}`);
      }
      break;
    }
    case 'alphabet': {
      assert.equal(new Set(scene.letters).size, scene.letters.length, `${what}: a letter twice in the alphabet strip`);
      if (scene.names) assert.equal(scene.names.length, scene.letters.length, `${what}: a name for every letter`);
      for (const b of p.bubbles ?? []) assert.ok(scene.letters.includes(b.label), `${what}: the bubble «${b.label}» is not in the alphabet strip`);
      break;
    }
    case 'day':
      assert.ok(Number.isInteger(scene.hour24) && scene.hour24 >= 0 && scene.hour24 <= 23, `${what}: an hour of the day at ${scene.hour24}`);
      break;
    case 'clock': {
      const { h, m } = scene.time;
      assert.ok(h >= 1 && h <= 12 && m >= 0 && m < 60 && m % 5 === 0, `${what}: a clock at ${h}:${m}`);
      assert.equal(`${h}:${String(m).padStart(2, '0')}`, p.correctId, `${what}: the help's clock is not the answer's`);
      break;
    }
    case 'lift': {
      // The rides end on the answer of the board, and a beat to every stage of the lift, in order.
      const end = Math.round((scene.start + scene.moves.reduce((a, b) => a + b, 0)) * 1e6) / 1e6;
      assert.equal(end, valueOfCard(p.correctId), `${what}: the lift ends on ${end}, and the board wants ${p.correctId}`);
      assert.ok(scene.moves.length >= 1 && scene.moves.every((m) => m !== 0), `${what}: a ride of no floors`);
      assert.ok(Number.isInteger(scene.den) && scene.den >= 1, `${what}: floors cut into ${scene.den}`);
      inOrder(['start', ...scene.moves.map((_, i) => `move${i + 1}`), 'end'], `${what}: a beat to every stage of the lift, in order`);
      break;
    }
    case 'line': {
      // One hop, ending on the answer of the board — at or above zero (below zero is the elevator's).
      const end = Math.round((scene.start + scene.moves.reduce((a, b) => a + b, 0)) * 1e6) / 1e6;
      assert.equal(end, valueOfCard(p.correctId), `${what}: the hop lands on ${end}, and the board wants ${p.correctId}`);
      assert.ok(end >= 0, `${what}: a number line for an answer below zero — that is the elevator's`);
      assert.ok(scene.moves.length === 1 && scene.moves[0] !== 0, `${what}: a number line takes one hop`);
      inOrder(['start', 'move1', 'end'], `${what}: a beat to every stage of the line, in order`);
      break;
    }
    case 'chain': {
      assert.ok(scene.steps.length >= 2, `${what}: stepping stones for fewer than three numbers`);
      assert.deepEqual(scene.steps.map((s) => s.to === '?'), scene.steps.map((_, i) => i === scene.steps.length - 1), `${what}: only the last stone is a question`);
      inOrder(['start', ...scene.steps.map((_, i) => `step${i + 1}`)], `${what}: a beat to every stone, in order`);
      break;
    }
    case 'columns': {
      // The digits in the columns work out to the answer of the board, place by place, with the carries where they belong.
      const n = scene.a.length;
      assert.ok(n === scene.b.length && n === scene.r.length && n === scene.carry.length, `${what}: the columns are not of one width`);
      const digits = (cells) => Number(cells.join('') || '0');
      const [a, b, r] = [digits(scene.a), digits(scene.b), digits(scene.r)];
      assert.equal(scene.sign === '+' ? a + b : a - b, r, `${what}: the columns do not work out`);
      assert.equal(Math.round(valueOfCard(p.correctId) * 10 ** scene.point), r, `${what}: the columns end on ${r / 10 ** scene.point}, and the board wants ${p.correctId}`);
      let pass = 0;
      for (let k = 0; k < n; k += 1) {
        const i = n - 1 - k;
        const here = scene.sign === '+' ? Number(scene.a[i] || 0) + Number(scene.b[i] || 0) + pass : Number(scene.a[i] || 0) - Number(scene.b[i] || 0) - pass;
        const next = scene.sign === '+' ? Number(here >= 10) : Number(here < 0);
        assert.equal(scene.carry[i], next === 1, `${what}: a carry in the wrong place (column ${k})`);
        pass = next;
      }
      assert.equal(pass, 0, `${what}: a carry out of the last column`);
      inOrder(['numbers', 'place', 'all'], `${what}: a beat to every stage of the columns, in order`);
      break;
    }
    case 'rows': {
      assert.ok(scene.rows.length >= 2 && scene.rows.length >= beats.filter((b) => b.show).length, `${what}: a line to every beat`);
      inOrder(scene.rows.map((_, i) => `row${i + 1}`), `${what}: a beat to every line, in order`);
      assert.ok(scene.rows.every((row) => row.length > 0 && row.every((piece) => piece.text !== '')), `${what}: an empty line or piece`);
      break;
    }
    case 'signs': {
      // The sign the badges end on is the sign of the answer on the board.
      assert.equal(scene.aNegative !== scene.bNegative, p.correctId.startsWith('-'), `${what}: the badges make a sign other than the answer's ${p.correctId}`);
      inOrder(['numbers', 'rule', 'sign'], `${what}: a beat to every stage of the signs, in order`);
      break;
    }
    default:
      assert.fail(`${what}: unknown scene ${scene.kind}`);
  }
}

/** A task's help and what is read out once it is solved, as scripts. */
function checkHelp(task, fillScript, written) {
  const p = task.payload ?? {};
  for (const old of ['explain', 'bars', 'divisible']) assert.ok(!(old in p), `the payload still carries «${old}» — a help is a script now (payload.help)`);
  if (p.help) {
    checkScript(p.help, p, 'help', fillScript);
    if (p.help.scene) checkScene(p.help.scene, p, `help/${p.help.scene.kind}`);
  }
  if (p.hints) {
    // A ladder of hints: every rung its own sentence, the earlier ones never giving the answer away by blinking it.
    checkScript({ beats: p.hints, ...(p.hintsScene ? { scene: p.hintsScene } : {}) }, p, 'hints', fillScript);
    if (p.hintsScene && ['clock', 'day', 'strips', 'lift', 'line', 'chain', 'columns', 'rows', 'signs'].includes(p.hintsScene.kind)) checkScene(p.hintsScene, p, `hints/${p.hintsScene.kind}`, p.hints);
    // The elevator is for an answer below zero only (the owner, 2026-11-21).
    if (p.hintsScene?.kind === 'lift') assert.ok(valueOfCard(p.correctId) < 0, `hints/lift: the answer ${p.correctId} is at or above zero`);
    if (p.hintsTrim) {
      assert.equal(p.hintsTrim.length, p.hints.length, 'hints: a trim to every rung');
      assert.ok(p.template === 'UI_GRID_CHOICE', 'hints: only a tap-the-answer board takes answers off');
    }
    assert.equal(new Set(p.hints.map((b) => written(b.text))).size, p.hints.length, 'hints: two rungs say the same');
    assert.ok(p.hints.slice(0, -1).every((b) => !(b.focus ?? []).includes(`choice:${p.correctId}`)), 'hints: only the last rung may light the answer');
    assert.ok(!p.help, 'hints: a task has a ladder or a help script, not both');
  }
  if (p.told) {
    assert.ok(p.told.by === undefined && !p.told.scene, 'told: read out over the board, it needs no picture and no board');
    checkScript(p.told, p, 'told', fillScript);
    // It is the outro, part by part — word for word.
    if (typeof task.outro === 'string') assert.equal(p.told.beats.map((b) => written(b.text)).join(' '), written(task.outro), 'told: the parts do not make up the outro');
  }
}

function checkPayload(p, validate) {
  switch (p.template) {
    case 'UI_TILE_PUZZLE': {
      // A picture cut 2×2, 3×2 or 3×3, laid in a tray or mixed on the field; a picture or an emoji, and its name.
      const pieces = { '2x2': 4, '3x2': 6, '3x3': 9 }[p.grid];
      assert.ok(pieces, `bad grid ${p.grid}`);
      assert.ok(['tray', 'board_shuffle'].includes(p.mode), `bad mode ${p.mode}`);
      assert.equal(typeof p.showOutlines, 'boolean', 'showOutlines is not a boolean');
      assert.ok(p.picture?.image || p.picture?.emoji, 'the puzzle has no picture and no emoji');
      assert.ok(p.picture?.label, 'the puzzle has no name');
      if (p.initialOrder.length) {
        assert.equal(p.initialOrder.length, pieces, `initialOrder of ${p.initialOrder.length} for ${pieces} pieces`);
        assert.ok(p.initialOrder.some((n, i) => n !== i), 'the puzzle starts solved');
      }
      assert.ok(Number.isInteger(p.seed), 'no seed');
      assert.equal(p.boards.length, (p.hints ?? []).length, 'a hint has no picture on the board');
      break;
    }
    case 'UI_MYSTERY_CASE': {
      assert.equal(p.clues.length, 3, `${p.clues.length} clues, needs 3`);
      for (const c of p.clues) assert.ok((c.emoji || c.image) && c.label, `clue ${c.id} has no picture or name`);
      const ids = p.options.map((o) => o.id);
      unique(ids, 'options');
      assert.ok(ids.includes(p.correctId), `correctId ${p.correctId} not among options`);
      assert.ok(p.options.length >= 4 && p.options.length <= 9, `bad option count ${p.options.length}`);
      for (const o of p.options) assert.ok(o.label, `option ${o.id} has no name`);
      assert.ok(['suitcase', 'lab'].includes(p.caseTheme), `bad case ${p.caseTheme}`);
      break;
    }
    case 'UI_GRID_CHOICE': {
      const ids = p.options.map((o) => o.id);
      unique(ids, 'options');
      assert.ok(ids.includes(p.correctId), `correctId ${p.correctId} not among options`);
      assert.ok(p.options.length >= 2 && p.options.length <= 9, `bad option count ${p.options.length}`);
      for (const o of p.options) assert.ok(o.emoji || o.label || o.glyphs || o.shape || o.clock || o.swatch || o.pie || o.geo, 'option has no face');
      // The dots to count come to the answer on the board: all the numbers added, or what is left once some are crossed out.
      if (p.counting?.kind === 'towers' && /^\d+$/.test(p.correctId)) {
        const { count, parts, crossed = 0 } = p.counting;
        if (parts) assert.equal(parts.reduce((a, b) => a + b, 0), Number(p.correctId), `counting: the dots of ${parts.join(' + ')} are not the answer ${p.correctId}`);
        else if (crossed) assert.equal(count - crossed, Number(p.correctId), `counting: ${count} dots with ${crossed} crossed out are not the answer ${p.correctId}`);
      }
      // Blocks: a product is all the rows; a share is one row, or the number of rows.
      if (p.counting?.kind === 'blocks') {
        const { rows, each, caption } = p.counting;
        const r = Number(p.correctId);
        assert.ok(rows >= 2 && rows <= 10 && each >= 1 && each <= 999, `counting: ${rows} rows of ${each} blocks will not fit`);
        assert.ok(caption ? rows * each === r : each === r || rows === r, `counting: ${rows} rows of ${each} blocks are not the answer ${p.correctId}`);
      }
      break;
    }
    case 'UI_DRAG_MATCH': {
      const slots = p.slots.map((s) => s.id);
      unique(slots, 'slots');
      unique(p.items.map((i) => i.id), 'items');
      for (const item of p.items) assert.ok(slots.includes(p.pairs[item.id]), `item ${item.id} has no slot`);
      assert.equal(new Set(Object.values(p.pairs)).size, p.items.length, 'two items share a slot');
      break;
    }
    case 'UI_CHRONO_SEQUENCE': {
      const ids = p.cards.map((c) => c.id);
      unique(ids, 'cards');
      assert.deepEqual([...p.initial].sort(), [...ids].sort(), 'initial is not a permutation');
      assert.notDeepEqual(p.initial, ids, 'sequence starts already solved');
      break;
    }
    case 'UI_MAP_PUZZLE':
      assert.ok(validate.regions(p.layer).some((r) => r.id === p.targetId), `unknown region ${p.targetId}`);
      break;
    case 'UI_BALANCE_SCALE': {
      assert.ok(Number.isFinite(p.left.value), 'the left pan weighs nothing');
      if (p.tilt !== undefined) {
        // «Which way?»: the beam the child is to name is the one the two pans make.
        assert.equal(p.weights.length, 0, 'a «which way» board has no weights');
        assert.ok(Number.isFinite(p.right?.value), 'the right pan of «which way» weighs nothing');
        assert.equal(validate.scaleTilt(p.left.value, p.right.value), p.tilt, `the beam goes ${p.tilt}, the pans say otherwise`);
        break;
      }
      unique(p.weights.map((w) => w.id), 'weights');
      if (p.right) assert.equal(p.right.glyphs.filter((g) => g === '?').length, p.right.slot ? 1 : 0, 'the right pan needs one gap for its weight');
      const balancing = p.weights.filter((w) => Math.abs(validate.panValue(p.right?.slot, w.value) - p.left.value) < 1e-9);
      assert.equal(balancing.length, 1, `expected exactly one balancing weight, got ${balancing.length}`);
      break;
    }
    case 'UI_SORTER_BINS':
      assert.ok(p.bins.some((b) => b.id === p.correctBinId), `unknown bin ${p.correctBinId}`);
      break;
    case 'UI_CASH_TRAY': {
      // Subset-sum: the wallet must be able to pay the exact price.
      const reachable = new Set([0]);
      for (const coin of p.wallet) for (const s of [...reachable]) reachable.add(s + coin);
      assert.ok(reachable.has(p.price), `wallet ${p.wallet} cannot make ${p.price}`);
      // Five slots must be five different coins, not a 2 and four 5s.
      // Every coin of a purse is a different one — except the coins of a whole price gathered in small change
      // (PRD v4.1 §2.3: «16 грн» = notes 10 + 5 and coins 50 + 50), where two alike are the point. Notes stay unique.
      unique(p.minor && p.price % 100 === 0 ? p.wallet.filter((v) => v >= 100) : p.wallet, 'wallet');
      assert.ok(p.wallet.length >= 4, `wallet has only ${p.wallet.length} coins`);
      break;
    }
    case 'UI_TANGRAM':
      assert.ok(p.pieces.length >= 2, 'tangram needs pieces');
      for (const piece of p.pieces) {
        const half = piece.size / 2;
        // How far a piece reaches from its middle, by its shape (`PieceShape`): a rect, a trapezoid and a semicircle
        // are half as tall as wide, an oval 0.62, a rhombus 0.7 as wide as tall; turned a quarter, the two swap,
        // turned any other way it may reach as far as its longer half.
        const [w, h] = { rect: [half, half / 2], trapezoid: [half, half / 2], semicircle: [half, half / 2], oval: [half, half * 0.62], rhombus: [half * 0.7, half] }[piece.shape] ?? [half, half];
        const turn = ((piece.rotate ?? 0) % 180 + 180) % 180;
        const [halfX, halfY] = turn === 0 ? [w, h] : turn === 90 ? [h, w] : [Math.max(w, h), Math.max(w, h)];
        assert.ok(piece.x - halfX >= -0.5 && piece.x + halfX <= 100.5, `piece off canvas (x) in ${p.figure}`);
        assert.ok(piece.y - halfY >= -0.5 && piece.y + halfY <= 100.5, `piece off canvas (y) in ${p.figure}`);
      }
      break;
    case 'UI_GRID_AREA':
      assert.ok(p.targetArea >= 1 && p.targetArea <= p.cols * p.rows, `impossible area ${p.targetArea}`);
      break;
    case 'UI_PIE_PAINT':
      assert.ok(p.denom >= 2 && p.denom <= 12, `a pie of ${p.denom} slices`);
      assert.ok(p.target >= 1 && p.target < p.denom, `${p.target} of ${p.denom} slices to colour`);
      assert.ok((p.hints ?? []).length === 3, 'the pie has a ladder of three hints');
      break;
    case 'UI_NUMBER_MAZE': {
      assert.equal(p.cells.length, p.cols * p.rows);
      for (let i = 1; i < p.path.length; i += 1) {
        assert.ok(validate.isAdjacent(p.path[i - 1], p.path[i], p.cols), 'maze route is not contiguous');
      }
      const open = p.open ?? [];
      const walkable = new Set([...p.path, ...open]);
      assert.equal(walkable.size, p.path.length + open.length, 'maze corridor overlaps the route');
      // A corridor is a dead end: each of its cells touches the cell it grew
      // from and at most one more, and it never opens a second way through.
      for (const cell of open) {
        const around = [...walkable].filter((c) => validate.isAdjacent(cell, c, p.cols)).length;
        assert.ok(around >= 1 && around <= 2, `maze corridor cell ${cell} has ${around} walkable neighbours`);
      }
      if (p.rule) {
        // Every cell of the way fits the rule, every wall does not (`validate.fitsRule`).
        p.cells.forEach((value, cell) => {
          assert.equal(validate.fitsRule(p.rule, value), walkable.has(cell), `maze cell ${cell} (${value}) breaks the rule ${JSON.stringify(p.rule)}`);
        });
        if (p.labels) assert.equal(p.labels.length, p.cells.length, 'every maze cell needs its face');
        if (p.checks) p.checks.forEach((c, cell) => assert.ok(c, `maze cell ${cell} has no check`));
        assert.ok(p.card?.text && p.card.sample?.length, 'the maze has no rule card');
        if (!p.help) p.cells.forEach((_, cell) => !walkable.has(cell) && assert.ok(p.cellHelp?.[cell], `maze wall ${cell} has no explanation`));
      } else if (p.divisor) {
        p.cells.forEach((value, cell) => {
          assert.equal(value % p.divisor === 0, walkable.has(cell), `maze cell ${cell} (${value}) breaks the rule ÷${p.divisor}`);
        });
      }
      break;
    }
    case 'UI_STAR_PATH': {
      const byId = new Map(p.stars.map((s) => [s.id, s]));
      assert.equal(byId.size, p.stars.length, 'two stars share an id');
      // a path is a constellation's shape — the smallest (Sagitta, Triangulum Australe…) have three stars
      assert.ok(p.path.length >= 3, `a star path of ${p.path.length} stars`);
      for (let i = 0; i + 1 < p.path.length; i += 1) {
        const from = p.path[i];
        const out = p.rays.filter((r) => r.from === from).map((r) => r.to);
        assert.ok(out.includes(p.path[i + 1]), `no ray from ${from} to the next star of the path`);
        assert.ok(out.length >= 2 && out.length <= 6, `${out.length} rays from ${from}`);
        assert.equal(out.filter((id) => p.path.includes(id)).length, 1, `more than one way on from ${from}`);
        // What is on the sky at once — the way walked and the choices — must be told apart and touched apart.
        const faces = out.map((id) => JSON.stringify(byId.get(id).label));
        assert.equal(new Set(faces).size, faces.length, `two choices from ${from} look the same`);
        const seen = [...p.path.slice(0, i + 1), ...out].map((id) => byId.get(id));
        for (let a = 0; a < seen.length; a += 1) for (let b = a + 1; b < seen.length; b += 1) {
          assert.ok(Math.hypot(seen[a].x - seen[b].x, seen[a].y - seen[b].y) >= 56, `stars ${seen[a].id} and ${seen[b].id} are too close to tap apart`);
        }
        for (const id of out) if (id !== p.path[i + 1]) assert.ok(byId.get(id).why, `star ${id} has no explanation`);
      }
      assert.ok(p.card?.text, 'the star path has no rule card');
      break;
    }
    case 'UI_BUBBLE_POP': {
      assert.ok(p.bubbles.length >= 2 && p.bubbles.length <= 6, `bad bubble count ${p.bubbles.length}`);
      const all = [...p.bubbles, ...(p.extras ?? [])];
      unique(all.map((b) => b.id), 'bubbles');
      for (const b of all) assert.ok(b.label || b.emoji, 'bubble has no face');
      // A decoy must never look like a bubble that has to be popped.
      const faces = new Set(p.bubbles.map((b) => b.label ?? b.emoji));
      for (const x of p.extras ?? []) assert.ok(!faces.has(x.label ?? x.emoji), `decoy ${x.label} repeats a real bubble`);
      break;
    }
    case 'UI_DOT_TO_DOT': {
      assert.ok(p.stars.length >= 4 && p.stars.length <= 15, `bad star count ${p.stars.length}`);
      unique(p.stars.map((s) => s.label), 'star labels');
      for (const s of p.stars) assert.ok(s.label && s.x >= 8 && s.x <= 92 && s.y >= 8 && s.y <= 92, `star ${s.label} off the sky in ${p.figure.name}`);
      assert.ok(validate.minGap(p.stars) >= 12, `stars too close in ${p.figure.name}`);
      if (p.find) {
        assert.ok(p.find.ratio > 1.2, `the stars of ${p.figure.name} are no bigger than the rest`);
        assert.ok(p.find.decoys.length >= 6, `too few other stars around ${p.figure.name}`);
        // No other star so close to one of the figure that a finger could not tell them apart.
        for (const d of p.find.decoys) assert.ok(validate.minGap([d, ...p.stars]) >= 9, `a star of the sky sits on ${p.figure.name}`);
      }
      break;
    }
    case 'UI_COLOR_MIX': {
      const ids = p.tubes.map((x) => x.id);
      unique(ids, 'tubes');
      assert.ok(p.tubes.length >= 5 && p.tubes.length <= 8, `bad tube count ${p.tubes.length}`);
      for (const tube of p.tubes) assert.ok(/^#[0-9A-F]{6}$/i.test(tube.color) && tube.name, `tube ${tube.id} has no colour or name`);
      for (const id of Object.keys(p.recipe)) assert.ok(ids.includes(id), `paint ${id} is not on the table`);
      const drops = Object.values(p.recipe).reduce((a, b) => a + b, 0);
      assert.ok(drops >= 1 && drops <= p.maxDrops, `the recipe has ${drops} drops`);
      if (p.target.glitter) assert.ok(p.glitters.some((g) => g.id === p.target.glitter), `glitter ${p.target.glitter} is not on the shelf`);
      unique(p.glitters.map((g) => g.id), 'glitters');
      // The recipe mixes to the sample, as the board will mix it.
      const tubes = Object.fromEntries(p.tubes.map((x) => [x.id, x.color]));
      assert.ok(validate.isMixed({ drops: p.recipe, glitter: p.target.glitter ?? null }, { recipe: p.recipe, color: p.target.color, glitter: p.target.glitter ?? null }, tubes), 'the recipe does not make the sample');
      assert.equal(p.boards.length, (p.hints ?? []).length, 'a hint has no picture on the board');
      assert.ok(p.target.name && p.target.emoji, 'the sample has no name or picture');
      break;
    }
    case 'UI_MAP_OUTLINE_PUZZLE': {
      const ids = p.pieces.map((x) => x.id);
      unique(ids, 'pieces');
      assert.ok(ids.length >= 2 && ids.length <= 8, `bad piece count ${ids.length}`);
      for (const piece of p.pieces) assert.ok(piece.label && /^#[0-9a-f]{6}$/i.test(piece.paint.fill), `piece ${piece.id} has no name or colour`);
      // Its drawing is in the stage's file, with an outline for every piece.
      const drawing = mapStage(p.stage)[p.outline];
      assert.ok(drawing, `no drawing ${p.outline} in mapArt/s${p.stage}.json`);
      for (const id of ids) assert.ok(drawing.pieces[id], `${p.outline} has no outline for ${id}`);
      assert.equal(p.boards.length, (p.hints ?? []).length, 'a hint has no picture on the board');
      break;
    }
    case 'UI_GLOBE_EXPLORER': {
      // «Водойми»: a target that is drawn on the globe, a place to turn to, a layer, names for all it shows, three rungs.
      assert.ok(GLOBE_WATERS[p.targetId], `no water ${p.targetId} on the globe`);
      for (const id of [...p.near, ...p.labels]) assert.ok(GLOBE_WATERS[id], `no water ${id} on the globe`);
      assert.ok(Math.abs(p.focus[0]) <= 180 && Math.abs(p.focus[1]) <= 90, `bad focus ${p.focus}`);
      assert.ok(p.zoom >= 1 && p.zoom <= 12, `bad zoom ${p.zoom}`);
      assert.ok(['oceans', 'seas', 'rivers', 'lakes'].includes(p.layer), `bad layer ${p.layer}`);
      if (p.start) assert.ok(p.start.zoom >= 1 && p.start.zoom <= 12, `bad start ${JSON.stringify(p.start)}`);
      for (const id of [p.targetId, ...p.near, ...p.labels]) assert.ok(p.names[id], `no name for ${id}`);
      assert.equal(p.hints?.length, 3, 'globe: a ladder of three hints');
      break;
    }
    case 'UI_VOICE_READ': {
      // «Читайко»: something to read, what it is checked against, the start the help lights, and the board's words.
      assert.ok(['letter', 'sound', 'syllable', 'word_2', 'word_3', 'word_4', 'sentence'].includes(p.stage), `bad reading stage ${p.stage}`);
      assert.ok(p.display && p.expected, 'nothing to read');
      assert.ok(p.hintPrefix && p.display.replace(/-/g, '').toLowerCase().startsWith(p.hintPrefix.replace(/-/g, '').toLowerCase()), `the help lights «${p.hintPrefix}», not the start of «${p.display}»`);
      if (p.stage.startsWith('word')) {
        assert.equal(p.syllables.length, Number(p.stage.slice(-1)), `${p.display}: ${p.syllables.length} syllables for ${p.stage}`);
        assert.equal(p.syllables.join('').toLowerCase(), p.expected, `${p.display}: the syllables do not make the word`);
      }
      if (p.stage === 'letter' || p.stage === 'sound') assert.ok(p.accepted?.length, `${p.display}: no spoken forms`);
      assert.equal(p.hints?.length, 1, 'reading: one hint, the start');
      for (const key of ['correct', 'word', 'wordShort', 'sentence', 'again', 'failed']) assert.ok(p.said?.[key], `reading: no «${key}» to say`);
      break;
    }
    case 'UI_WORD_SEARCH': {
      const cells = p.cols * p.cols;
      assert.equal(p.letters.length, cells, 'the table is not square');
      assert.ok(p.cols >= 4 && p.cols <= 8, `bad table size ${p.cols}`);
      assert.ok(p.words.length >= 1, 'no words to find');
      unique(p.words.map((w) => w.id), 'words');
      for (const w of p.words) {
        assert.ok(w.emoji, `${w.word} has no picture`);
        assert.equal(w.cells.length, w.word.length, `${w.word} lies on a wrong number of cells`);
        assert.equal(w.cells.map((c) => p.letters[c]).join(''), w.word, `${w.word} is not where it is said to be`);
        // A straight line, one cell at a time.
        const at = (c) => [Math.floor(c / p.cols), c % p.cols];
        const [r0, c0] = at(w.cells[0]);
        const [r1, c1] = at(w.cells[1]);
        const [dr, dc] = [r1 - r0, c1 - c0];
        assert.ok(Math.abs(dr) <= 1 && Math.abs(dc) <= 1 && (dr || dc), `${w.word} does not run in a line`);
        w.cells.forEach((c, i) => assert.deepEqual(at(c), [r0 + dr * i, c0 + dc * i], `${w.word} bends`));
      }
      break;
    }
    case 'UI_LETTER_GRID': {
      unique(p.cells.map((c) => c.id), 'letters');
      unique(p.cells.map((c) => c.label), 'letter faces');
      for (const c of p.cells) assert.ok(c.label, 'letter has no face');
      assert.ok(p.cols >= 2 && p.cols <= 7 && p.cells.length >= p.cols, `bad letter table ${p.cells.length} in ${p.cols} columns`);
      unique(p.gaps, 'gaps');
      for (const i of p.gaps) assert.ok(Number.isInteger(i) && i >= 0 && i < p.cells.length, `gap ${i} outside the table`);
      if (p.swapped) {
        const [a, b] = p.swapped;
        assert.ok(a !== b && [a, b].every((i) => Number.isInteger(i) && i >= 0 && i < p.cells.length), `bad swap ${p.swapped}`);
        assert.equal(p.gaps.length, 0, 'a table with swapped letters has no gaps');
      } else {
        assert.ok(p.gaps.length >= 1, 'letter table has nothing to do');
      }
      break;
    }
    default:
      assert.fail(`unknown template ${p.template}`);
  }
}

try {
  await server.ssrLoadModule('/src/games/index.ts');
  const { moduleRegistry } = await server.ssrLoadModule('/src/core/game/kernel/ModuleRegistry.ts');
  const { toGameConfig, tasksPerLevel } = await server.ssrLoadModule('/src/core/game/kernel/gameConfig.ts');
  const { LevelEngine, taskKey } = await server.ssrLoadModule('/src/core/game/engine/LevelEngine.ts');
  const { CHECKPOINT_EVERY, contentStepFor, pathLengthFor } = await server.ssrLoadModule('/src/core/game/engine/recall.ts');
  // The same level builder the game uses (new + recalled tasks).
  const { drawCandidates } = await server.ssrLoadModule('/src/components/game/useGameSession.ts');
  const { regionsOf } = await server.ssrLoadModule('/src/core/game/templates/worldMap.ts');
  const { isAdjacent, minGap, panValue, scaleTilt, fitsRule } = await server.ssrLoadModule('/src/core/game/templates/validate.ts');
  const { isMixed } = await server.ssrLoadModule('/src/core/game/templates/colorMix.ts');
  const validate = { regions: regionsOf, isAdjacent, minGap, isMixed, panValue, scaleTilt, fitsRule };
  // Facts are paired with the voice's by place among those both languages tell (`tellFact`).
  const { common, written } = await server.ssrLoadModule('/src/core/language/marks.ts');
  const { fillScript } = await server.ssrLoadModule('/src/core/game/hints/script.ts');
  const told = (outro) => [outro ?? []].flat().map(common).filter(Boolean);

  const gameIds = new Set();
  const rows = [];
  for (const module of moduleRegistry.getAll()) {
    for (const sub of module.subCategories) {
      const config = toGameConfig(module, sub);
      assert.ok(!gameIds.has(config.game_id), `duplicate game_id ${config.game_id}`);
      gameIds.add(config.game_id);
      // A journal game (`sub.journal`, the Observation galaxy) asks no tasks: nothing to play here.
      if (sub.journal) continue;
      const size = tasksPerLevel(sub);
      // Each game sets its own level length: 5–10 on a path, 5–8 in free play.
      const [minSize, maxSize] = config.progression === 'free' ? [5, 8] : [5, 10];
      assert.ok(size >= minSize && size <= maxSize, `${config.game_id}: steps_count_default ${size} outside ${minSize}–${maxSize}`);

      const steps = config.progression === 'free' ? 1 : (sub.steps ?? 30);
      // A game whose content differs by country has a path of its own for each (`SubCategory.stepsFor`).
      const stepsOf = (country) => (config.progression === 'free' ? 1 : (sub.stepsFor?.(country) ?? steps));
      if (sub.stepsFor) {
        const longest = Math.max(...[undefined, 'ua', 'pl', 'us', 'ca'].map(stepsOf));
        if (longest !== steps) problems.push(`${config.game_id}: steps ${steps} — the longest path of its countries is ${longest}`);
      }
      // The path ends where the content ends (`docs/architecture/path-length.md`): its last learning step brings new
      // tasks (bar the review steps a game declares, `reviewSteps`), and — where the length is worked out per country —
      // the step after it brings none. A length typed in by hand that drifted from the content fails here.
      if (config.progression !== 'free' && !sub.journal && module.taskKeysAt) {
        for (const country of sub.countries ?? (sub.stepsFor ? ['ua', 'pl', 'us', 'ca', undefined] : [undefined])) {
          const learn = stepsOf(country);
          const seen = new Set();
          let lastNew = 0;
          for (let s = 1; s <= learn + 1; s += 1) {
            const fresh = module.taskKeysAt(sub.id, s, country).filter((k) => !seen.has(k));
            for (const k of fresh) seen.add(k);
            if (fresh.length && s <= learn) lastNew = s;
            if (fresh.length && s === learn + 1 && sub.stepsFor) problems.push(`${config.game_id} [${country ?? 'no country'}]: the path ends at step ${learn}, but step ${learn + 1} still brings new tasks`);
          }
          if (lastNew < learn - (sub.reviewSteps ?? 0)) problems.push(`${config.game_id} [${country ?? 'no country'}]: the path has ${learn} learning steps, but the last new tasks come at step ${lastNew}`);
        }
      }
      let minLevel = Infinity;
      // Every language the game is written in is played; the voice speaks the next one of them,
      // so each task is also made a second time — and must come out the same task (its twin).
      const langs = sub.langs ?? ['uk'];
      for (const [at, shown] of langs.entries()) {
      const said = langs[(at + 1) % langs.length];
      const game = `${config.game_id}${langs.length > 1 ? ` [${shown}]` : ''}`;
      let twinless = 0;
      for (let step = 1; step <= steps; step += 1) {
        // Three independent draws per step to shake out random edge cases; the last as for a child who has reached
        // every streak (`core/game/engine/streak.ts`), so the tasks a streak opens are checked too; the second and the third as
        // a child of Ukraine and of Poland, whose own waters open sooner (`TaskConfig.country`).
        for (let round = 0; round < 3; round += 1) {
          const base = { subCategoryId: sub.id, step, choicesCount: 9, streaks: round === 2 ? EVERY_STREAK : undefined, country: round === 1 ? 'ua' : round === 2 ? 'pl' : [undefined, 'us', 'ca'][step % 3] };
          // Past the end of this country's path there is nothing to play.
          if (step > stepsOf(base.country)) continue;
          const candidates = drawCandidates(module, base, size, config.progression !== 'free', { shown, said });
          const engine = new LevelEngine({ steps_count_default: size, tasks: candidates });
          minLevel = Math.min(minLevel, engine.total);
          if (engine.total < 3) problems.push(`${game} step ${step}: only ${engine.total} unique tasks`);
          for (const task of candidates) {
            tasksChecked += 1;
            try {
              assert.ok(task.id && task.prompt, 'task needs id and prompt');
              // A task of its language's own (`task.own`) has no twin by design.
              if (said !== shown && !task.voice && !task.own) twinless += 1;
              // The facts both languages tell must pair one to one; a story of one language alone is marked `own`.
              if (task.voice) {
                const ours = told(task.outro);
                const theirs = told(task.voice.outro);
                assert.equal(theirs.length, ours.length, `facts do not pair with «${said}» (${ours.length} vs ${theirs.length}; mark a story of one language \`own\`): ${String(ours[0] ?? theirs[0]).slice(0, 70)}`);
              }
              // A game in another language has no Ukrainian left in what it says.
              if (shown !== 'uk' && !sub.group) {
                const words = [task.prompt, task.speak, module.getHintSpeech?.(task), ...[task.outro ?? []].flat(), ...(task.payload?.hints ?? []).map((b) => b.text)].filter(Boolean).join(' ');
                assert.ok(!/[А-Яа-яІіЇїЄєҐґ]/.test(words), `Ukrainian left in a ${shown} task: ${words.slice(0, 90)}`);
              }
              assert.ok(Number.isInteger(task.reward) && task.reward >= 1, `bad reward ${task.reward}`);
              if (task.payload?.template) checkPayload(task.payload, validate);
              checkHelp(task, fillScript, written);
              // A spoken how-to — or nothing at all, because the help is a script the stage says beat by beat.
              if (module.getHintSpeech) {
                const how = module.getHintSpeech(task);
                assert.ok(how === undefined || typeof how === 'string', `bad hint speech ${typeof how}`);
                const scripted = Boolean(task.payload?.help || task.payload?.hints?.length);
                assert.equal(how === undefined, scripted, scripted ? 'a help told as a script must leave the shell quiet' : 'the shell has nothing to say about this task');
              }
              if (Array.isArray(task.outro)) {
                assert.ok(task.outro.length >= 1, 'outro pool is empty');
                assert.equal(new Set(task.outro).size, task.outro.length, 'outro pool repeats a text');
                for (const text of task.outro) assert.ok(!/undefined|null|NaN/.test(text), `broken fact text: ${text}`);
              }
            } catch (err) {
              problems.push(`${game} step ${step}: ${err.message}`);
            }
          }
        }
      }
      if (twinless > 0) problems.push(`${game}: ${twinless} task(s) came out differently in «${said}» — the voice cannot follow them`);
      // Every fifth level of the path is a checkpoint (`docs/architecture/checkpoint-review-levels.md`): reminders of the
      // learning steps before it, never one question twice — for a child of Ukraine, of Poland and of neither.
      if (config.progression !== 'free' && at === 0) {
        for (let level = CHECKPOINT_EVERY; level <= pathLengthFor(steps); level += CHECKPOINT_EVERY) {
          const country = ['ua', 'pl', 'us', 'ca', undefined][(level / CHECKPOINT_EVERY) % 5];
          if (level > pathLengthFor(stepsOf(country))) continue;
          const learn = Math.min(stepsOf(country), contentStepFor(level));
          const tasks = drawCandidates(module, { subCategoryId: sub.id, step: learn, choicesCount: 9, country }, size, true, { shown, said }, undefined, level);
          const keys = tasks.map(taskKey);
          if (new Set(keys).size !== keys.length) problems.push(`${game} checkpoint ${level}: a question twice`);
          if (tasks.length < Math.min(3, size)) problems.push(`${game} checkpoint ${level}: only ${tasks.length} tasks`);
          tasksChecked += tasks.length;
        }
      }
      }
      rows.push({ game: config.game_id, langs: langs.join(' '), stars: `${config.difficulty}–${config.difficulty_max}`, levels: config.progression === 'free' ? '∞ free' : steps, tasks: size, minLevel, template: config.mechanics_type });
    }
  }
  console.table(rows);
} finally {
  await server.close();
}

const distinct = [...new Set(problems)];
console.log(`\n${tasksChecked} tasks checked, ${distinct.length} problem(s)`);
for (const p of distinct.slice(0, Number(process.env.SHOW_PROBLEMS ?? 40))) console.log(' ✖', p);
process.exit(distinct.length ? 1 : 0);
