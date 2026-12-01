import { useT } from '@/core/translator';
import { written } from '@/core/language/marks';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSound } from '@/core/audio/useSound';
import { useVoiceStopsOnLeave, voice } from '@/core/audio/voice';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { offerQuickAccess } from '@/core/app/quickAccess';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import type { TemplatePayload } from '@/core/game/templates/types';
import { CoachTips } from '@/components/coach/CoachTips';
import { gameTips } from '@/components/coach/tips';
import { HintPanel } from '@/components/hints/HintPanel';
import { HintStageProvider, useHintStageState } from '@/components/hints/HintStage';
import { CuesHiddenProvider } from '@/components/templates/CueContext';
import { PauseProvider } from '@/components/templates/PauseContext';
import { Celebration } from '../Celebration';
import { Cutscene } from '../Cutscene';
import { TreasureReveal } from '../TreasureReveal';
import { useGameSession, type GameSessionConfig } from '../useGameSession';
import { BoardDock } from './BoardDock';
import { GameHeader } from './GameHeader';
import { HeldBoard } from './HeldBoard';
import { HelpArea } from './HelpArea';
import { IntroCard } from './IntroCard';
import { OutroLine } from './OutroLine';
import { WinSummary } from './WinSummary';
import type { Phase } from './types';
import { useCompanionPace } from './useCompanionPace';
import { useHelpAttention } from './useHelpAttention';
import { useHelpFlow } from './useHelpFlow';
import { useIdleExplain } from './useIdleExplain';
import { useLevelEnd } from './useLevelEnd';
import { useToldFacts } from '../useToldFacts';
import { useOutro } from './useOutro';
import { useRestAfterLevel, useScreenRest } from './useScreenRest';
import { useTaskCallbacks } from './useTaskCallbacks';
import { useTaskIntro } from './useTaskIntro';
import { useTaskVoice } from './useTaskVoice';
import styles from './GameScreen.module.css';

/** How long the win screen is left alone, once read out, before quick access may be offered. */
const QUICK_AFTER_WIN_MS = 1500;

interface GameScreenProps {
  config: GameSessionConfig;
  subLabel: string;
  onExit: () => void;
  onPlayAgain: () => void;
  /** Advance to the next step/level in place, without leaving to the hub. */
  onContinue: () => void;
}

/**
 * The game shell: an animated spoken intro, then it hosts a module's GameView,
 * drives the companion race (with idle roll-back), raises the Zero-Aggression
 * help (its script on the hint stage, or the module's helper and how-to),
 * keeps what is said about the task in sight, and shows the end-of-level
 * celebration. Each concern is a part of its own (`index.ts`); this only puts
 * them together.
 */
export function GameScreen({ config, subLabel, onExit, onPlayAgain, onContinue }: GameScreenProps) {
  const t = useT();
  const session = useGameSession(config);
  const theme = useActiveTheme();
  const showText = useShowText();
  const { play } = useSound();
  const { module, task } = session;
  // What is said about a task is said in the voice's language — unless the task has no twin
  // there (a question of the screen's language alone, `task.own`): then in the one it is shown in.
  const taskLang = task?.voice ? session.langs.said : (task?.lang ?? session.langs.shown);

  const { sub, introText, introSpeech } = useTaskIntro(config, session);
  const [phase, setPhase] = useState<Phase>(introText ? 'intro' : 'play');
  // An onboarding tip is on screen, or the board opened a lesson: the child is reading, not idling.
  const [coachingTip, setCoaching] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  // The help the child folded down or put away — by task and rung, so the next rung (another mistake) opens it again.
  const [helpSet, setHelpSet] = useState<{ key: string; how: 'folded' | 'closed' } | null>(null);
  // The one player of hint scripts (`components/hints`): the help, and what is read out over a solved board.
  const stage = useHintStageState();

  // A help said to its end folds itself to the bar: the board is the child's again.
  const helpSaid = useRef(false);
  useEffect(() => {
    const saying = stage.playing && stage.play?.kind === 'help';
    if (saying) helpSaid.current = true;
    else if (helpSaid.current && stage.play?.kind === 'help') {
      helpSaid.current = false;
      const key = `${session.index}:${session.hintRung}`;
      // Put away with its cross, it stays away.
      setHelpSet((set) => (set?.key === key && set.how === 'closed' ? set : { key, how: 'folded' }));
    } else helpSaid.current = false;
  }, [stage.playing, stage.play]); // eslint-disable-line react-hooks/exhaustive-deps

  const rest = useScreenRest({ phase, session, onPlayAgain, gameId: `${config.moduleId}:${config.subCategoryId}` });
  const { blocked } = rest;
  const { sayTask, reading } = useTaskVoice({ phase, session, taskLang, introSpeech, blocked });
  const attention = useHelpAttention();
  const help = useHelpFlow({ phase, session, taskLang, stage, bringIntoSight: attention.bringIntoSight, answersLeft: sub?.hintAnswersLeft });
  // While the task or a help is being read, nothing can be answered: the child hears the question first.
  const helpHeld = stage.locked || help.saying;
  const held = helpHeld || reading;
  const coaching = coachingTip || lessonOpen || held;
  const { progress, markActivity } = useCompanionPace(session, phase !== 'play' || blocked || coaching);
  useIdleExplain(session, phase !== 'play' || blocked || coaching);
  const onTold = useToldFacts(`${config.moduleId}:${config.subCategoryId}`);
  const outro = useOutro({ session, taskLang, stage, onTold });
  const end = useLevelEnd({ config, sub, session, blocked });
  useRestAfterLevel(rest, end.seen);
  // Quick access is offered (if it is due) only between levels: once the reward has been seen and
  // heard, never in the trial, and not when a rest is about to take over the screen.
  useEffect(() => {
    if (!end.seen || end.trial || blocked || rest.armed) return;
    const id = window.setTimeout(() => offerQuickAccess('kid'), QUICK_AFTER_WIN_MS);
    return () => window.clearTimeout(id);
  }, [end.seen, end.trial, blocked, rest.armed]);
  // A wrong pick is named in the task's spoken language before any help: «Це Тихий океан. Шукаймо далі!»
  const tSaid = useT(taskLang);
  const sayChosen = (name: string) => {
    if (voice.allowed('selections')) voice.speak(tSaid('game.chosen', { name }), undefined, taskLang, { firm: true, lead: true });
  };
  const callbacks = useTaskCallbacks({ session, markActivity, sayTask, sayChosen });
  // Leaving the game takes its voice along.
  useVoiceStopsOnLeave();

  // First-run tips: how to answer on this kind of board, then what each control does.
  const template = (task?.payload as Partial<TemplatePayload> | null | undefined)?.template;
  const hasText = Boolean(sub?.hasText);
  const tips = useMemo(() => gameTips({ template, hasText }), [template, hasText]);
  const boardRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  // Every new task starts in sight (CR v5.6 §6): when the board is not whole on the screen — the page was left
  // scrolled down by the task before, or a phone is small — the screen glides back so the prompt, the board and its
  // answers are seen together, as far as they fit above the toast pinned at the bottom.
  useEffect(() => {
    if (phase !== 'play') return;
    const screen = screenRef.current;
    const board = boardRef.current;
    if (!screen || !board) return;
    const frame = window.requestAnimationFrame(() => {
      const dock = parseFloat(getComputedStyle(screen).paddingBottom) || 0;
      const top = screen.getBoundingClientRect().top;
      const { bottom } = board.getBoundingClientRect();
      if (top < 0 || bottom > window.innerHeight - dock) screen.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [session.index, phase]);

  if (!module || !task) {
    return (
      <div className="center" style={{ padding: 40 }}>
        <p>{t('game.moduleNotFound')}</p>
      </div>
    );
  }

  // The rest screen: when the tank just ran dry, or the child arrived during a cooldown.
  const restOverlay = blocked ? <Cutscene playScene={rest.open} ready={rest.screen.ready} onResume={rest.resume} onExit={onExit} /> : null;
  const header = <GameHeader phase={phase} galaxy={module.id} icon={module.icon} label={subLabel} session={session} progress={progress} onExit={onExit} />;

  if (phase === 'intro') {
    const startGame = () => {
      // No lingering talking in the game.
      voice.stop();
      play('tap');
      markActivity();
      setPhase('play');
    };
    return (
      <div className={styles.screen} ref={screenRef}>
        {header}
        <IntroCard demo={sub?.demo} text={introText} onStart={startGame} />
        {restOverlay}
      </div>
    );
  }

  const GameView = module.GameView;
  const VisualHelper = module.VisualHelper && (module.showsHelper?.(task) ?? true) ? module.VisualHelper : undefined;
  // A help told as a script stands in the panel while it is on the stage; any other help while it is due.
  const scripted = stage.play?.kind === 'help';
  const helpKey = `${session.index}:${session.hintRung}`;
  const set = helpSet?.key === helpKey ? helpSet.how : null;
  const helping = (scripted || (session.hintActive && Boolean(VisualHelper))) && set !== 'closed';
  const folded = set === 'folded';
  // Folding only makes it small: what is being said is said to its end.
  const foldHelp = () => {
    play('tap');
    setHelpSet({ key: helpKey, how: 'folded' });
  };
  const unfoldHelp = () => {
    play('tap');
    setHelpSet(null);
  };
  // The cross: the child put the help away — the voice stops and the board is let go.
  const closeHelp = () => {
    play('tap');
    if (stage.playing) stage.stop();
    setHelpSet({ key: helpKey, how: 'closed' });
  };
  const said = stage.play?.kind === 'help' ? stage.play.shown.beats.at(stage.play.from ?? -1) ?? stage.play.shown.beats.at(-1) : undefined;
  const tipsEnabled = !session.finished && !session.justSolved && !session.hintActive && !blocked && !lessonOpen && !stage.playing;

  return (
    <HintStageProvider stage={stage}>
      <div className={styles.screen}>
        {header}

        <div className={styles.board} ref={boardRef} data-tip="board">
          <AnimatePresence>
            {session.justSolved && !session.replay && (
              <motion.div
                className={`${styles.floatReward} emoji`}
                initial={{ opacity: 0, y: 10, scale: 0.6 }}
                animate={{ opacity: 1, y: -24, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                +{task.reward} {theme.artifact.emoji}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Keyed by queue position: the repeat of a missed task is a fresh view. A well-known
              task is asked without its association pictures (`core/game/cues`). */}
          <CuesHiddenProvider value={session.cuesHidden}>
            <PauseProvider value={setLessonOpen}>
              <HeldBoard held={held} onHeldTap={helpHeld ? attention.nudge : attention.listen}>
                <GameView key={session.index} task={task} callbacks={callbacks} hintActive={session.hintActive} hintRung={session.hintRung} answersLeft={sub?.hintAnswersLeft} />
              </HeldBoard>
            </PauseProvider>
          </CuesHiddenProvider>

          <BoardDock>
            <OutroLine text={outro} open={session.justSolved && showText} stage={stage} />
            <HelpArea
              open={helping}
              folded={folded}
              summary={said && written(said.text)}
              helperRef={attention.helperRef}
              attentionRef={attention.attentionRef}
              onFold={foldHelp}
              onUnfold={unfoldHelp}
              onClose={closeHelp}
              onSay={
                scripted
                  ? undefined
                  : () => {
                      play('tap');
                      help.sayAgain();
                    }
              }
            >
              {scripted ? <HintPanel /> : VisualHelper && <VisualHelper task={task} callbacks={callbacks} hintActive />}
            </HelpArea>
          </BoardDock>
        </div>

        <TreasureReveal active={end.reveal !== null && !end.revealDone} treasure={end.reveal?.treasure ?? null} isNew={end.reveal?.isNew ?? false} onDone={() => end.setRevealDone(true)} />
        <Celebration active={end.winShown} />
        <WinSummary
          open={end.winShown}
          title={t(end.winTitle)}
          gift={end.gift}
          earned={session.earned}
          keysWon={end.keysWon}
          replay={session.replay}
          arrived={session.arrived}
          reveal={end.reveal}
          tasks={session.total}
          trial={end.trial}
          // The last step of a walked path goes on as the endless mode.
          hasNext={end.maxSteps > 1}
          onContinue={onContinue}
          onPlayAgain={onPlayAgain}
          onExit={onExit}
        />

        {/* Waits until the first task has been read out. */}
        <CoachTips tips={tips} enabled={tipsEnabled} startDelayMs={2600} onOpenChange={setCoaching} />
        {restOverlay}
      </div>
    </HintStageProvider>
  );
}
