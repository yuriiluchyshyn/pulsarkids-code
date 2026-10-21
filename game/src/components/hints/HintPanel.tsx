import { motion } from 'framer-motion';
import type { HintScene } from '@/core/game/hints/types';
import { written } from '@/core/language/marks';
import { cn } from '@/core/utils/cn';
import { ClockFace } from '@/components/templates/ClockFace';
import { useHintStage } from './HintStage';
import { AlphabetScene } from './scenes/AlphabetScene';
import { ChainScene } from './scenes/ChainScene';
import { ColumnsScene } from './scenes/ColumnsScene';
import { DivisibleScene } from './scenes/DivisibleScene';
import { LiftScene } from './scenes/LiftScene';
import { RowsScene } from './scenes/RowsScene';
import { SignsScene } from './scenes/SignsScene';
import { StripsScene } from './scenes/StripsScene';
import styles from './HintPanel.module.css';

/** The picture a script names, drawn from its data. One case per kind of scene. */
function Scene({ scene, holes, show, round }: { scene: HintScene; holes?: Record<string, string | number>; show?: string; round: number }) {
  switch (scene.kind) {
    case 'clock':
      return <ClockFace time={scene.time} className={styles.clock} hints />;
    case 'strips':
      return <StripsScene scene={scene} show={show} round={round} />;
    case 'divisible':
      return <DivisibleScene scene={scene} holes={holes} />;
    case 'alphabet':
      return <AlphabetScene scene={scene} />;
    case 'lift':
      return <LiftScene scene={scene} show={show} round={round} />;
    case 'chain':
      return <ChainScene scene={scene} show={show} round={round} />;
    case 'signs':
      return <SignsScene scene={scene} show={show} round={round} />;
    case 'columns':
      return <ColumnsScene scene={scene} show={show} round={round} />;
    case 'rows':
      return <RowsScene scene={scene} show={show} round={round} />;
  }
}

/**
 * The help under the board, for whatever script is on the stage: its picture,
 * and its beats coming out one at a time as they are said — the one being
 * said stands out. It is said again by the speaker of the help's bar
 * (`HelpArea`); folding the help lets a waiting board go.
 */
export function HintPanel() {
  const stage = useHintStage();
  if (!stage?.play || stage.play.kind !== 'help') return null;
  const { play, at, playing, round } = stage;
  const beats = play.shown.beats;
  // While it plays the beats come out one by one; stopped or over, all of them stand.
  const upTo = playing ? at : beats.length - 1;
  const out = beats.slice(0, upTo + 1);
  const show = [...out].reverse().find((b) => b.show)?.show;

  return (
    <div className={styles.panel}>
      {play.shown.scene && (
        <div className={styles.scene}>
          <Scene scene={play.shown.scene} holes={play.holes} show={show} round={round} />
        </div>
      )}
      <ol className={styles.beats}>
        {out.map((b, i) => (
          <motion.li
            key={`${round}-${i}`}
            className={cn(styles.beat, playing && i === at && styles.now)}
            data-tone={b.tone}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {b.tone && <span className={styles.mark} aria-hidden />}
            <span>{written(b.text)}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
