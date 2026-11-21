import { useEffect } from 'react';
import { voice } from '@/core/audio/voice';
import { saidOf } from '@/core/game/kernel/types';
import { helpOf, ladderOf, toldOf } from '@/core/game/hints/script';
import type { HintScript } from '@/core/game/hints/types';
import type { LangCode } from '@/core/language';
import { useT } from '@/core/translator';
import { prefetchScript, type HintStage } from '@/components/hints/HintStage';
import type { GameSession, Phase } from './types';
import { useSaidAloud } from './useSaidAloud';

/**
 * When help is due, it is given — in one of two ways:
 *
 *  - a task whose help is a script (`payload.help`, `core/game/hints`) has it
 *    played on the stage, beat by beat — unless the board plays it itself
 *    (`by: 'board'`: it depends on what only the board knows);
 *  - a task with a ladder of hints (`payload.hints`) has its open rungs shown
 *    there too, the newest said — one more with every further mistake;
 *  - any other has the module's spoken how-to read out (`getHintSpeech`).
 *
 * The stage is cleared with every new task and once a task is solved; and
 * whatever is read out over a solved board (`payload.told`) is fetched as soon
 * as the task appears, so it is said at once when the answer is right.
 */
export function useHelpFlow({
  phase,
  session,
  taskLang,
  stage,
  bringIntoSight,
  answersLeft,
}: {
  phase: Phase;
  session: GameSession;
  taskLang: LangCode;
  stage: HintStage;
  bringIntoSight: () => void;
  /** The game's `hintAnswersLeft`: the board keeps this many answers once the last rung is open. */
  answersLeft?: number;
}) {
  const { module, task } = session;
  // A hint's «how» is a piece of the task: the whole phrase is said in the language the task is read in.
  const t = useT(taskLang);
  const shownT = useT();
  const howTo = useSaidAloud('hint');
  const sayHint = (key: 'game.hint.with' | 'game.hint.plain', params?: { how: string }) => howTo.say(t(key, params), taskLang);

  useEffect(() => {
    if (phase !== 'play' || !task) return;
    const help = helpOf(task.payload);
    const ladder = ladderOf(task.payload);
    // What the child chose is named first (a lead phrase); the help it opened is said once that is over.
    if (session.hintActive && ladder && session.hintRung >= 0) {
      // A ladder of hints: the rungs opened so far stand, and only the newest is said.
      // When the last rung takes cards off the board (the game's `hintAnswersLeft`), the child is told so after it.
      const options = (task.payload as { options?: unknown[]; hintsTrim?: unknown } | null)?.options?.length ?? 0;
      const trimmed =
        Boolean(answersLeft) && session.hintRung >= ladder.beats.length - 1 && options > (answersLeft ?? 0) && !(task.payload as { hintsTrim?: unknown }).hintsTrim;
      const upTo = (script: HintScript | undefined, line: string) =>
        script && { ...script, beats: [...script.beats.slice(0, session.hintRung + 1), ...(trimmed ? [{ text: line }] : [])] };
      return voice.afterLead(() =>
        stage.start({
          shown: upTo(ladder, shownT('game.hint.trimmed'))!,
          said: upTo(ladderOf(saidOf(task).payload), t('game.hint.trimmed')),
          lang: taskLang,
          kind: 'help',
          from: session.hintRung,
        }),
      );
    } else if (session.hintActive && help && help.by !== 'board') {
      return voice.afterLead(() => stage.start({ shown: help, said: helpOf(saidOf(task).payload), lang: taskLang, kind: 'help' }));
    } else if (!session.hintActive && stage.play?.kind === 'help' && stage.play.shown.by !== 'board') {
      stage.clear();
    }
  }, [session.hintActive, session.hintRung, session.index, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Whatever was on the stage belonged to the task before; what this one will read out when solved is fetched now.
  useEffect(() => {
    stage.clear();
    if (task) prefetchScript(toldOf(saidOf(task).payload), 'taskPrompt', taskLang);
  }, [session.index]); // eslint-disable-line react-hooks/exhaustive-deps

  // A solved task: its help, if still up, has done its job.
  useEffect(() => {
    if (session.justSolved && stage.play?.kind === 'help') stage.clear();
  }, [session.justSolved]); // eslint-disable-line react-hooks/exhaustive-deps

  // The help has come up — the shell's or the board's: into sight, once it has opened out.
  useEffect(() => {
    if (stage.play?.kind !== 'help') return;
    const t = window.setTimeout(bringIntoSight, 350);
    return () => window.clearTimeout(t);
  }, [stage.round, stage.play?.kind]); // eslint-disable-line react-hooks/exhaustive-deps

  // Help without a script: the module's how-to, read out.
  const sayHowTo = () => {
    if (!task) return;
    const how = module?.getHintSpeech?.(saidOf(task));
    // A help told as a script keeps the floor: whatever we said here would cut it off.
    if (how === undefined) return;
    if (how) sayHint('game.hint.with', { how });
    else sayHint('game.hint.plain');
  };
  useEffect(() => {
    if (!session.hintActive || phase !== 'play' || !task) return;
    const t = window.setTimeout(() => {
      bringIntoSight();
      sayHowTo();
    }, 120);
    return () => window.clearTimeout(t);
  }, [session.hintActive, session.index, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Say the help again (the speaker of the help's bar): the script from its first open rung, or the how-to. */
  const sayAgain = () => {
    if (stage.play?.kind === 'help') stage.replay();
    else sayHowTo();
  };
  return { sayAgain, saying: howTo.saying };
}
