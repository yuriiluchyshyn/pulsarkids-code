import { useCurrency, useGameLang, useVoiceLang } from '@/core/translator';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import { useDemo } from '@/core/app/demo';
import { contentLangs, inLanguages, type ContentLangs } from '@/core/game/kernel/languages';
import { DEFAULT_LANG } from '@/core/language';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import type { LearningModule, TaskInstance } from '@/core/game/kernel/types';
import { isFreePlay, tasksPerLevel } from '@/core/game/kernel/gameConfig';
import { checkpointSteps, composeLevel, isCheckpointStep, oneFromEach, recallSteps } from '@/core/game/engine/recall';
import { LevelEngine, taskKey } from '@/core/game/engine/LevelEngine';
import type { AnswerResult } from '@/core/game/engine/BaseGameEngine';
import { childCountryOf, useGameStore, type Arrival } from '@/core/child/store/useGameStore';
import { keysOf } from '@/core/child/world/games';
import { contentSteps, pathDone, reachedStep, subSteps, taskStepOf } from '@/core/child/progress/path';
import { added, countsOf } from '@/core/child/progress/quality';
import { randInt } from '@/core/utils/random';
import { useTaskQuality } from './useTaskQuality';
import type { CurrencyId } from '@/core/game/content/currency';
import { helpAfter, hintRung } from '@/core/game/hints/script';
import { cueKey, cuesHidden, hasCues, nextKnown } from '@/core/game/cues/cues';
import { nextStreak, streakKey, streaksOf } from '@/core/game/engine/streak';

/**
 * Mistakes on a task before the helper appears (PRD §5). The helper is ONLY
 * ever a response to mistakes — never to a pause, and never shown up-front.
 */
const HINT_THRESHOLD = 2;
/** On the repeat of a task the child already missed, one more slip is enough. */
const REPEAT_HINT_THRESHOLD = 1;
/** If a spoken fact never reports back (speech glitch), move on after this. */
const OUTRO_SAFETY_MS = 30_000;
/** Pause after a correct answer so the celebration animation can play. */
const ADVANCE_DELAY_MS = 850;
/** How many candidates to draw per needed task when a module has no `buildLevel`. */
const CANDIDATE_FACTOR = 5;
/** Answers on a board of generated numbers (`TaskConfig.choicesCount`). */
const ANSWERS_DEFAULT = 9;

export interface GameSessionConfig {
  moduleId: string;
  subCategoryId: string;
  /** Difficulty coefficient / path step (1-based) for this session. */
  step: number;
}

export interface GameSession {
  /** The languages this level is played in: what is shown, what is said. */
  langs: ContentLangs;
  module: LearningModule | undefined;
  task: TaskInstance | null;
  index: number;
  /** Tasks in this level right now: base + queued repeats + extensions (live). */
  total: number;
  /** Level length before any repeat/extension was added. */
  baseTotal: number;
  solvedCount: number;
  hintActive: boolean;
  /** The rung of the task's ladder of hints that is open (`payload.hints`); −1 — none. */
  hintRung: number;
  /**
   * The association pictures on the answers are hidden: the child knows this
   * task well enough. They come back after a mistake (`core/game/cues`).
   */
  cuesHidden: boolean;
  /** This showing is the one repeat of a task the child missed earlier. */
  isRepeat: boolean;
  /**
   * The whole path is walked and this is its last step: the level is the endless mode («Майстер»), tasks of
   * every step of the path shuffled (TRS 1.2).
   */
  endless: boolean;
  /** The level is a checkpoint (every fifth level of a path): nothing new, ten reminders of the levels before it. */
  checkpoint: boolean;
  /** True when the just-answered task was correct (brief, before advancing). */
  justSolved: boolean;
  finished: boolean;
  /** The resident the finished level brought to the child's world (null until then, and in a level that brought none). */
  arrived: Arrival | null;
  /**
   * Keys of knowledge the finished level brought (0 until then). Counted in the
   * very step that climbs the path — never from what a screen saw render before
   * and after: the store's update renders before the level's own state, so a
   * screen comparing the two saw the key already in «before» and showed none.
   */
  keysWon: number;
  earned: number;
  /**
   * The level replays a step passed before (or walked again after a parent moved the frontier back): it brings no
   * artifacts, no gift and no chest — a reward of a step is handed out once (PRD & Game Spec v2.5 §3.2). The endless
   * mode after a walked path is not a replay.
   */
  replay: boolean;
  hintUsedThisSession: boolean;
  registerSuccess: () => void;
  /** Reports a wrong attempt; the result says which sound/animation to play. */
  registerMistake: () => AnswerResult | null;
  /**
   * The companion drifted a whole step back while the child was away: one more
   * task joins the level. False when the level cannot grow any further.
   */
  extendForIdle: () => boolean;
  /** The child stayed silent on a task that explains itself: raise its help, counted as no mistake. */
  explainForIdle: () => void;
  /** How many of the level's tasks were added by idle roll-back. */
  idleExtras: number;
  /**
   * True while a solved task's `outro` fact is on screen and the level waits
   * for it. The shell calls `outroDone` once the fact has been read out.
   */
  awaitingOutro: boolean;
  outroDone: () => void;
}

/**
 * One task of the endless mode: made at a step drawn at random from the whole path — by the game's own level
 * builder when it has one (a content pack knows its step's tasks only that way), else by its generator.
 */
function endlessTask(module: LearningModule, base: { subCategoryId: string; choicesCount: number; currency?: CurrencyId; lang: ContentLangs['shown'] }, steps: number, index: number): TaskInstance {
  return taskOfStep(module, base, randInt(1, steps), index);
}

/** One task a learning step teaches: the first of its own level (a level starts with a new task), else a generated one. */
function taskOfStep(module: LearningModule, base: { subCategoryId: string; choicesCount: number; currency?: CurrencyId; lang: ContentLangs['shown'] }, step: number, index: number): TaskInstance {
  return module.buildLevel?.({ ...base, step }, 2)?.[0] ?? module.generateTask({ ...base, step, index });
}

/**
 * A checkpoint level (`docs/architecture/checkpoint-review-levels.md`): nothing new, `count` tasks of the learning
 * steps before it, each from another step drawn at random (`checkpointSteps`), never one question twice. When the
 * steps behind are fewer than the level's places, the steps are walked again for more of their tasks.
 */
function checkpointLevel(module: LearningModule, base: { subCategoryId: string; choicesCount: number; currency?: CurrencyId; lang: ContentLangs['shown'] }, pathStep: number, count: number): TaskInstance[] {
  const seen = new Set<string>();
  const out: TaskInstance[] = [];
  const steps = checkpointSteps(pathStep, count * 2);
  for (let round = 0; round < CANDIDATE_FACTOR && out.length < count; round += 1) {
    for (const [i, step] of steps.entries()) {
      if (out.length >= count) break;
      const task = round === 0 ? taskOfStep(module, base, step, i) : module.generateTask({ ...base, step, index: round * steps.length + i });
      const key = taskKey(task);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(task);
    }
  }
  return out;
}

/**
 * Candidate tasks for one level: the module's own picker, or repeated draws.
 * A generated path game (the math ladders) gets the same shape as a content
 * one: half the level at the current step, half recalled from the steps just
 * behind it (`core/game/engine/recall`).
 */
export function drawCandidates(
  module: LearningModule,
  base: { subCategoryId: string; step: number; choicesCount: number; currency?: CurrencyId; streaks?: Readonly<Record<string, number>>; country?: string },
  count: number,
  recall = true,
  langs: ContentLangs = { shown: DEFAULT_LANG, said: DEFAULT_LANG },
  /** The learning steps of the game, when the level is its endless mode: every task from a step of the whole path. */
  endless?: number,
  /** The path level, when it is a checkpoint (`isCheckpointStep`): `base.step` is then the learning step before it. */
  checkpointAt?: number,
): TaskInstance[] {
  // Made in the language on the screen, and once more in the voice's when that is another.
  return inLanguages(langs, (lang) => {
    const inLang = { ...base, lang };
    if (endless) return Array.from({ length: count * 2 }, (_, index) => endlessTask(module, inLang, endless, index));
    if (checkpointAt) return checkpointLevel(module, inLang, checkpointAt, count);
    const own = module.buildLevel?.(inLang, count);
    if (own) return own;
    const draw = (step: number, length: number) => Array.from({ length }, (_, index) => module.generateTask({ ...inLang, step, index }));
    const fresh = draw(base.step, count * CANDIDATE_FACTOR);
    const earlier = recallSteps(base.step).reverse();
    if (!recall || earlier.length === 0) return fresh;
    // One reminder from each of the steps behind, the nearest first (ПРАВИЛА_ІГОР.md, rule 1).
    const slots = count - Math.ceil(count / 2);
    return composeLevel(fresh, oneFromEach(earlier.map((step) => draw(step, CANDIDATE_FACTOR)), taskKey, slots), count, taskKey);
  });
}

/**
 * React binding of the Engine Layer (PRD v4.0 §3): owns one level's
 * `LevelEngine` — the task queue, the "missed task returns once" rule and the
 * dynamic level length — and exposes it as state the shell can render. The
 * level is always dynamic: a task the child gets wrong comes back once more, so
 * it is solved twice in all and is never shown a third time. Also counts
 * mistakes to raise the Zero-Aggression hint and awards artifacts.
 */
export function useGameSession(config: GameSessionConfig): GameSession {
  const { moduleId, subCategoryId, step } = config;
  // The game is played in the language of the child's game, read in the voice's — where its content has them.
  const gameLang = useGameLang();
  const voiceLang = useVoiceLang();
  const offered = moduleRegistry.get(moduleId)?.subCategories.find((sc) => sc.id === subCategoryId);
  const { shown, said } = contentLangs(offered, gameLang, voiceLang);
  const langs = useMemo<ContentLangs>(() => ({ shown, said }), [shown, said]);
  const module = moduleRegistry.get(moduleId, shown);
  const sub = module?.subCategories.find((sc) => sc.id === subCategoryId);
  // The path's length is the child's country's where the game's content differs by country (`SubCategory.stepsFor`).
  const country = useGameStore(childCountryOf);
  const maxSteps = sub ? subSteps(sub, country) : 30;
  const levelSize = sub ? tasksPerLevel(sub) : 0;
  const free = sub ? isFreePlay(sub) : false;
  // `step` is a level of the path; the game's generators know learning steps (a checkpoint after every four).
  const learnSteps = sub ? contentSteps(sub, country) : 30;
  const checkpoint = !free && isCheckpointStep(step);
  const taskStep = sub ? taskStepOf(sub, step, country) : step;
  // How many answers a board has is each game's own (nine, or six for big cards), not a parent's setting.
  const gridSize = ANSWERS_DEFAULT;
  const currency = useCurrency();
  const awardArtifacts = useGameStore((s) => s.awardArtifacts);
  const recordTaskComplete = useGameStore((s) => s.recordTaskComplete);
  const advanceStep = useGameStore((s) => s.advanceStep);
  const recordLevelComplete = useGameStore((s) => s.recordLevelComplete);
  const setCueCount = useGameStore((s) => s.setCueCount);
  // The path walked to its end: its last step is the endless mode. Read once — finishing this level must not turn it into another.
  const [endless] = useState(() => !free && step >= maxSteps && pathDone(useGameStore.getState().progress, moduleId, subCategoryId));

  // One engine per level. Rebuilt only when the level itself changes.
  const engine = useMemo(() => {
    if (!module) return null;
    // How well each streak of the game is known — read once, when the level is made (`core/game/engine/streak.ts`).
    const streaks = streaksOf(useGameStore.getState().progress, moduleId, subCategoryId);
    const base = { subCategoryId, step: taskStep, choicesCount: gridSize, currency, streaks, country };
    return new LevelEngine<TaskInstance>({
      steps_count_default: levelSize,
      tasks: drawCandidates(module, base, levelSize, !free, langs, endless ? learnSteps : undefined, checkpoint && !endless ? step : undefined),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the streaks are read once per level
  }, [module, moduleId, subCategoryId, step, taskStep, checkpoint, gridSize, levelSize, free, langs, endless, learnSteps, country]);

  // Read when the level is made: has this step been passed already? (`reachedStep` — the furthest step ever reached.)
  const replay = useMemo(
    () => !free && !endless && step < reachedStep(useGameStore.getState().progress, moduleId, subCategoryId),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per level
    [engine],
  );
  const replayRef = useRef(replay);
  replayRef.current = replay;

  // The engine is mutable; `tick` re-renders after each transition.
  const [, setTick] = useState(0);
  const rerender = useCallback(() => setTick((t) => t + 1), []);

  const [mistakes, setMistakes] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [justSolved, setJustSolved] = useState(false);
  const [finished, setFinished] = useState(false);
  const [arrived, setArrived] = useState<Arrival | null>(null);
  const [keysWon, setKeysWon] = useState(0);
  const [earned, setEarned] = useState(0);
  const [hintUsedThisSession, setHintUsedThisSession] = useState(false);
  const [awaitingOutro, setAwaitingOutro] = useState(false);
  const [idleExtras, setIdleExtras] = useState(0);
  // The queue position whose task is explained because the child stayed silent on it.
  const [explainedAt, setExplainedAt] = useState(-1);
  // The pending "go to the next task" step, run exactly once.
  const advanceRef = useRef<(() => void) | null>(null);

  // Guards against double-advancing from rapid taps.
  const advancingRef = useRef(false);
  const mistakesRef = useRef(0);
  const qualityRef = useTaskQuality(`${moduleId}:${subCategoryId}`);

  useEffect(() => {
    setMistakes(0);
    mistakesRef.current = 0;
    setSolvedCount(0);
    setJustSolved(false);
    setFinished(false);
    setArrived(null);
    setKeysWon(0);
    setEarned(0);
    setHintUsedThisSession(false);
    setAwaitingOutro(false);
    setIdleExtras(0);
    setExplainedAt(-1);
    advanceRef.current = null;
    advancingRef.current = false;
  }, [engine]);

  const task = engine?.currentTask ?? null;
  const isRepeat = engine?.isRepeatShowing ?? false;
  // The engine is the truth about "the level is over". Finishing also writes
  // to the store (path step, plays), and React renders that store change
  // before this hook's own `finished` state lands — for one render the queue
  // had moved on while `finished` was still false, so the shell took the last
  // task for a new one and read its prompt out under the win screen.
  const over = finished || Boolean(engine && engine.total > 0 && engine.isFinished);

  // How well the task on screen is known — read once, when it comes up, so the
  // answer the child is giving now never changes how it is asked now.
  const position = engine?.position ?? 0;
  const cue = useMemo(() => {
    if (!task || !hasCues(task)) return null;
    const key = cueKey(moduleId, subCategoryId, taskKey(task));
    return { key, known: useGameStore.getState().progress[key] ?? 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per showing
  }, [engine, position, task?.id, moduleId, subCategoryId]);
  const cueRef = useRef(cue);
  cueRef.current = cue;

  /** Remember how this showing of a cue task went. */
  const recordCue = useCallback(
    (clean: boolean) => {
      const c = cueRef.current;
      if (!c) return;
      const wasHidden = cuesHidden({ known: c.known, mistakes: 0, solved: false });
      const next = nextKnown(c.known, { clean, wasHidden });
      if (next !== null && next !== (useGameStore.getState().progress[c.key] ?? 0)) setCueCount(c.key, next);
    },
    [setCueCount],
  );

  /**
   * Remember how this showing of a streak task went: right the first time on a new step grows its streak, a first
   * mistake puts it back. The repeat of a task missed earlier in the level counts for nothing.
   */
  const recordStreak = useCallback(
    (clean: boolean) => {
      const current = engine?.currentTask;
      if (!current?.streak || engine?.isRepeatShowing) return;
      const key = streakKey(moduleId, subCategoryId, current.streak);
      const next = nextStreak(useGameStore.getState().progress[key], { clean, step });
      if (next !== null) setCueCount(key, next);
    },
    [engine, moduleId, subCategoryId, step, setCueCount],
  );

  /** Append one question the level does not ask yet. False once capped. */
  const appendFresh = useCallback((): boolean => {
    if (!engine || !module) return false;
    const base = { subCategoryId, step: taskStep, choicesCount: gridSize, currency, country: childCountryOf(useGameStore.getState()) };
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const index = engine.total + attempt;
      // A checkpoint grows by reminders too: a task of a learning step behind it, never a new one.
      const make = (lang: ContentLangs['shown']) =>
        endless ? endlessTask(module, { ...base, lang }, learnSteps, index) : checkpoint ? endlessTask(module, { ...base, lang }, taskStep, index) : module.generateTask({ ...base, lang, index });
      const [extra] = inLanguages(langs, (lang) => [make(lang)]);
      if (engine.includesKey(taskKey(extra))) continue;
      return engine.extend(extra);
    }
    return false;
  }, [engine, module, subCategoryId, taskStep, checkpoint, gridSize, currency, langs, endless, learnSteps]);

  const extendForIdle = useCallback((): boolean => {
    if (!engine || engine.isFinished || advancingRef.current) return false;
    const added = appendFresh();
    if (added) setIdleExtras((n) => n + 1);
    return added;
  }, [engine, appendFresh]);

  const registerMistake = useCallback((): AnswerResult | null => {
    if (!engine || !module) return null;
    const current = engine.currentTask;
    if (!current || advancingRef.current) return null;

    // Only the first slip on a task touches its streak.
    if (mistakesRef.current === 0) recordStreak(false);
    const result = engine.submitAnswer(current.id, false);
    recordCue(false);
    const next = mistakesRef.current + 1;
    mistakesRef.current = next;
    setMistakes(next);
    if (next >= HINT_THRESHOLD) setHintUsedThisSession(true);

    // A wrong tap once the hint is already showing reads as blind guessing —
    // add a fresh task so brute-forcing the grid is never a shortcut (Tech
    // Spec v2.1 DoD §2). The engine caps how far a level can grow.
    if (next > HINT_THRESHOLD) appendFresh();
    rerender();
    return result;
  }, [engine, module, appendFresh, rerender, recordCue, recordStreak]);

  const registerSuccess = useCallback(() => {
    if (!engine) return;
    const current = engine.currentTask;
    if (advancingRef.current || !current) return;
    advancingRef.current = true;

    recordStreak(mistakesRef.current === 0);
    qualityRef.current = added(qualityRef.current, countsOf(mistakesRef.current));
    engine.submitAnswer(current.id, true);
    setJustSolved(true);
    setSolvedCount((c) => c + 1);
    // A step passed before is played for practice: its artifacts were handed out the first time.
    const reward = replayRef.current ? 0 : current.reward;
    setEarned((e) => e + reward);
    awardArtifacts(reward);
    const done = useGameStore.getState();
    if (!useDemo.getState().active && done.children.find((c) => c.id === done.activeChildId)?.tasksCompleted === 0) {
      track(AnalyticsEvent.FirstTask, { [AnalyticsParam.Game]: `${moduleId}:${subCategoryId}` });
    }
    recordTaskComplete({ hintUsed: mistakesRef.current >= HINT_THRESHOLD });
    recordCue(mistakesRef.current === 0);

    const advance = () => {
      if (advanceRef.current !== advance) return; // already ran, or level changed
      advanceRef.current = null;
      setAwaitingOutro(false);
      // Advance only now: a late mistake may still have queued a repeat or an
      // extension, so "is the level over?" is read from the live queue.
      engine.advance();
      if (engine.isFinished) {
        // Level complete → climb the learning path (frontier only).
        // First the resident (it tells a first pass by the frontier), then the climb.
        const keysBefore = keysOf(useGameStore.getState().progress, useGameStore.getState().treasures, country);
        setArrived(recordLevelComplete(moduleId, subCategoryId, step, maxSteps, free));
        advanceStep(moduleId, subCategoryId, step, maxSteps);
        const after = useGameStore.getState();
        setKeysWon(Math.max(0, keysOf(after.progress, after.treasures, country) - keysBefore));
        setFinished(true);
      } else {
        mistakesRef.current = 0;
        setMistakes(0);
        setJustSolved(false);
        advancingRef.current = false;
      }
      rerender();
    };
    advanceRef.current = advance;

    if (current.outro?.length) {
      // A fact follows: wait until the shell says it has been read to the end
      // (`outroDone`) — never cut a sentence off to start the next task.
      setAwaitingOutro(true);
      window.setTimeout(advance, OUTRO_SAFETY_MS);
    } else {
      window.setTimeout(advance, ADVANCE_DELAY_MS);
    }
  }, [engine, step, maxSteps, free, awardArtifacts, recordTaskComplete, recordCue, recordStreak, advanceStep, recordLevelComplete, moduleId, subCategoryId, rerender]);

  const outroDone = useCallback(() => advanceRef.current?.(), []);

  /**
   * The child has not answered for a long while on a task whose help says it
   * may come then (`payload.help.after.idle`): show the help as if they had
   * asked for it. It counts as no mistake.
   */
  const explainForIdle = useCallback(() => {
    if (!engine || engine.isFinished || advancingRef.current) return;
    setExplainedAt(engine.position);
  }, [engine]);

  // A task whose help is a script may ask for it sooner (`help.after.mistakes`) — never later than a repeat would.
  const threshold = Math.min(helpAfter(task?.payload, HINT_THRESHOLD), isRepeat ? REPEAT_HINT_THRESHOLD : HINT_THRESHOLD);
  const hintActive = !justSolved && (mistakes >= threshold || explainedAt === (engine?.position ?? -2));
  const rungs = (task?.payload as { hints?: unknown[] } | undefined)?.hints?.length ?? 0;

  return {
    module,
    langs,
    // Keep the last task on screen while the finish celebration plays.
    task: task ?? engine?.lastTask ?? null,
    index: engine?.position ?? 0,
    total: engine?.total ?? 0,
    baseTotal: engine?.baseTotal ?? 0,
    solvedCount,
    hintActive,
    // Help raised by a silence (no mistake yet) opens the first rung.
    hintRung: hintActive && rungs > 0 ? Math.max(0, hintRung(mistakes, threshold, rungs)) : -1,
    cuesHidden: cue !== null && cuesHidden({ known: cue.known, mistakes, solved: justSolved }),
    isRepeat,
    endless,
    checkpoint: checkpoint && !endless,
    justSolved,
    finished: over,
    arrived,
    keysWon,
    earned,
    replay,
    hintUsedThisSession,
    registerSuccess,
    registerMistake,
    extendForIdle,
    explainForIdle,
    idleExtras,
    awaitingOutro,
    outroDone,
  };
}
