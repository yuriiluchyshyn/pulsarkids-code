import { Mechanics } from '@/core/game/kernel/mechanics';
import type { ComponentType } from 'react';
import { saidOf, spokenPrompt, type GameViewProps } from '@/core/game/kernel/types';
import type { TemplatePayload } from '@/core/game/templates/types';
import { PhysicsScaleLayout } from './PhysicsScaleLayout';
import { CashTrayLayout } from './CashTrayLayout';
import { DragMatchLayout } from './DragMatchLayout';
import { GridAreaLayout } from './GridAreaLayout';
import { PiePaintLayout } from './PiePaintLayout';
import { GridChoiceLayout } from './GridChoiceLayout';
import { InteractiveMapLayout } from './InteractiveMapLayout';
import { NumberMazeLayout } from './NumberMazeLayout';
import { StarPathLayout } from './StarPathLayout';
import { SequenceLayout } from './SequenceLayout';
import { SorterBinsLayout } from './SorterBinsLayout';
import { TangramLayout } from './TangramLayout';
import { BubblePopLayout } from './BubblePopLayout';
import { DotToDotLayout } from './DotToDotLayout';
import { ColorMixLayout } from './ColorMixLayout';
import { MapOutlineLayout } from './MapOutlineLayout';
import { LetterGridLayout } from './LetterGridLayout';
import { WordSearchLayout } from './WordSearchLayout';
import { VoiceReadLayout } from './VoiceReadLayout';
import { GlobeExplorerLayout } from './GlobeExplorerLayout';
import { TilePuzzleLayout } from './TilePuzzleLayout';
import { MysteryCaseLayout } from './MysteryCaseLayout';
import styles from './Templates.module.css';

/* eslint-disable @typescript-eslint/no-explicit-any -- each layout narrows `payload` itself */
const LAYOUTS: Record<TemplatePayload['template'], ComponentType<any>> = {
  [Mechanics.GridChoice]: GridChoiceLayout,
  [Mechanics.DragMatch]: DragMatchLayout,
  [Mechanics.ChronoSequence]: SequenceLayout,
  [Mechanics.MapPuzzle]: InteractiveMapLayout,
  [Mechanics.BalanceScale]: PhysicsScaleLayout,
  [Mechanics.SorterBins]: SorterBinsLayout,
  [Mechanics.CashTray]: CashTrayLayout,
  [Mechanics.Tangram]: TangramLayout,
  [Mechanics.GridArea]: GridAreaLayout,
  [Mechanics.PiePaint]: PiePaintLayout,
  [Mechanics.NumberMaze]: NumberMazeLayout,
  [Mechanics.StarPath]: StarPathLayout,
  [Mechanics.BubblePop]: BubblePopLayout,
  [Mechanics.DotToDot]: DotToDotLayout,
  [Mechanics.ColorMix]: ColorMixLayout,
  [Mechanics.MapOutlinePuzzle]: MapOutlineLayout,
  [Mechanics.LetterGrid]: LetterGridLayout,
  [Mechanics.WordSearch]: WordSearchLayout,
  [Mechanics.VoiceRead]: VoiceReadLayout,
  [Mechanics.GlobeExplorer]: GlobeExplorerLayout,
  [Mechanics.TilePuzzle]: TilePuzzleLayout,
  [Mechanics.MysteryCase]: MysteryCaseLayout,
};

/**
 * Presentation Layer entry point (PRD v4.0 §3.2): renders whichever CORE UI
 * template a task's payload asks for. Any module whose tasks carry a
 * `TemplatePayload` uses this as its `GameView` — no per-game view code.
 * HOW to answer on each board (tap / drag / swap) is told once, as a first-run
 * tip (`components/coach/tips.ts`), not printed on every task.
 */
export function TemplateGameView(props: GameViewProps) {
  const payload = props.task.payload as TemplatePayload;
  const Layout = LAYOUTS[payload.template];

  return (
    <div className={styles.root}>
      {/* The written task. It is text, not a control: no 🔊 of its own (`docs/architecture/voice-ui.md`, state 1) — a tap
          on it reads it (Tap-to-Read), in the voice's words and language. */}
      <p className={styles.prompt} data-read={spokenPrompt(saidOf(props.task))} data-read-lang={saidOf(props.task).lang}>
        <span>{props.task.prompt}</span>
      </p>
      <Layout {...props} payload={payload} />
    </div>
  );
}
