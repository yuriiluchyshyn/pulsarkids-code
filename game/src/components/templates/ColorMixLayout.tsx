import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { blinkProps, useHintFocus } from '@/components/hints/HintStage';
import { useSound } from '@/core/audio/useSound';
import { directionTo, dropCount, isMixed, mixColor, MixSlips, type Drops, type GlitterId, type MixDirection } from '@/core/game/templates/colorMix';
import type { ColorMixPayload, MixGlitter, MixTube } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import type { LayoutProps } from './parts';
import styles from './ColorMix.module.css';

/** How long the bowl bubbles and the sample gets painted before the task is done. */
const STIR_MS = 900;

/** The picture of each way the compare hint can point. */
const DIRECTION_ICON: Record<MixDirection, string> = {
  lighter: '☀️',
  darker: '🌙',
  warmer: '🔥',
  cooler: '❄️',
  brighter: '🌈',
  calmer: '🌫️',
};

/** The sparkle of a glitter, laid over whatever it is on: the sample, the bowl, its button on the shelf. */
function GlitterLayer({ kind }: { kind: GlitterId | null | undefined }) {
  if (!kind) return null;
  return (
    <span className={cn(styles.glitter, styles[`glitter_${kind}`])} aria-hidden>
      <span className={cn(styles.twinkle, 'loop-breathe')}>{kind === 'crystal' ? '✦' : '✨'}</span>
      {kind === 'crystal' && <span className={cn(styles.twinkle, styles.twinkleSecond, 'loop-breathe')}>✧</span>}
    </span>
  );
}

/** The recipe's drops of a tube, drawn faintly over it (`ghost:answer`). */
function Ghost({ drops }: { drops: number }) {
  return (
    <span className={styles.ghost} aria-hidden>
      {'●'.repeat(drops)}
    </span>
  );
}

function TubeButton({ tube, onDrop, disabled, lit, faded, ghost }: { tube: MixTube; onDrop: () => void; disabled: boolean; lit: boolean; faded: boolean; ghost: number }) {
  const t = useT();
  const named = blinkProps(useHintFocus(`tube:${tube.id}`));
  return (
    <motion.button
      type="button"
      className={cn(styles.tube, lit && styles.lit, faded && styles.faded, named.className)}
      style={named.style}
      onClick={onDrop}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      aria-label={t('tpl.paint', { name: tube.name })}
    >
      {ghost > 0 && <Ghost drops={ghost} />}
      <span className={styles.blob} style={{ background: tube.color }} aria-hidden />
      <span className={styles.label}>{tube.name}</span>
    </motion.button>
  );
}

function GlitterButton({ glitter, chosen, onTap, disabled, lit, faded, ghost }: { glitter: MixGlitter; chosen: boolean; onTap: () => void; disabled: boolean; lit: boolean; faded: boolean; ghost: boolean }) {
  const t = useT();
  const named = blinkProps(useHintFocus(`glitter:${glitter.id}`));
  return (
    <motion.button
      type="button"
      className={cn(styles.glitterButton, chosen && styles.chosen, lit && styles.lit, faded && styles.faded, named.className)}
      style={named.style}
      onClick={onTap}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      aria-pressed={chosen}
      aria-label={t('tpl.mix.glitter', { name: glitter.name })}
    >
      {ghost && (
        <span className={styles.ghost} aria-hidden>
          ✨
        </span>
      )}
      <span className={styles.glitterDot} aria-hidden>
        <GlitterLayer kind={glitter.id} />
      </span>
      <span className={styles.label}>{glitter.name}</span>
    </motion.button>
  );
}

/**
 * Colour mixer — a sample, a bowl, the tubes. Every tap on a tube is one drop,
 * and the bowl at once takes the colour of all its drops mixed as paints mix
 * (`core/game/templates/colorMix`) — whether the child is on the right way or
 * not. Nothing is poured out by itself and nothing shakes: ↶ takes the last
 * drop back, 🥣 pours the bowl out. The task is solved only when the bowl is
 * the sample's colour with the sample's glitter: the bowl bubbles, the thing
 * of that colour appears on the sample, the colour's name shows.
 *
 * The ladder of hints is drawn on the board too, rung by rung (`boards`):
 * the mix beside the sample with which way to go, then the tubes needed
 * blinking, then the recipe's drops standing faintly over them. Slips are
 * counted for the ladder alone, without a sound (`MixSlips`).
 */
export function ColorMixLayout({ payload, callbacks, hintActive, hintRung }: LayoutProps<ColorMixPayload>) {
  const t = useT();
  const { target, tubes, glitters, recipe, maxDrops, boards } = payload;
  const { playCode } = useSound();
  // The drops in the order they fell, so ↶ takes the last one back.
  const [poured, setPoured] = useState<string[]>([]);
  const [glitter, setGlitter] = useState<GlitterId | null>(null);
  const [solved, setSolved] = useState(false);
  const slips = useRef(new MixSlips(recipe));
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tubeColors = useMemo(() => Object.fromEntries(tubes.map((tube) => [tube.id, tube.color])), [tubes]);
  const drops = useMemo(() => poured.reduce<Drops>((all, id) => ({ ...all, [id]: (all[id] ?? 0) + 1 }), {}), [poured]);
  const mix = useMemo(() => mixColor(drops, tubeColors), [drops, tubeColors]);
  const goal = { recipe, color: target.color, glitter: target.glitter ?? null };
  const full = poured.length >= maxDrops;

  // What the ladder has opened on the board so far (and keeps for the rest of the task).
  const rung = hintActive ? Math.max(0, hintRung ?? 0) : -1;
  const open = boards.slice(0, rung + 1);
  const comparing = open.includes('compare');
  const pulse = open.find((b) => b.startsWith('pulse:'))?.slice('pulse:'.length).split(',');
  const ghosts = open.some((b) => b.startsWith('ghost'));
  const needs = (id: string) => Boolean(pulse?.includes(id));
  const offRecipe = poured.some((id) => !(id in recipe)) || Object.entries(drops).some(([id, n]) => n > (recipe[id] ?? 0));

  const settle = (next: string[], nextGlitter: GlitterId | null) => {
    const counts = next.reduce<Drops>((all, id) => ({ ...all, [id]: (all[id] ?? 0) + 1 }), {});
    if (!isMixed({ drops: counts, glitter: nextGlitter }, goal, tubeColors)) return;
    setSolved(true);
    timer.current = window.setTimeout(() => callbacks.onSuccess(), STIR_MS);
  };

  const drop = (id: string) => {
    if (solved || full) return;
    playCode('SND_DROP_SLOT');
    const next = [...poured, id];
    setPoured(next);
    const counts = next.reduce<Drops>((all, x) => ({ ...all, [x]: (all[x] ?? 0) + 1 }), {});
    if (slips.current.dropped(id, counts)) callbacks.onMistake({ quiet: true });
    settle(next, glitter);
  };

  const undo = () => {
    if (solved || poured.length === 0) return;
    const next = poured.slice(0, -1);
    setPoured(next);
    settle(next, glitter);
  };

  const empty = () => {
    if (solved || (poured.length === 0 && !glitter)) return;
    if (slips.current.emptied(drops)) callbacks.onMistake({ quiet: true });
    setPoured([]);
    setGlitter(null);
  };

  const toggleGlitter = (id: GlitterId) => {
    if (solved) return;
    const next = glitter === id ? null : id;
    setGlitter(next);
    settle(poured, next);
  };

  // The way the mix still has to go — or, the colour reached, the glitter it still lacks.
  const direction = comparing && !solved ? directionTo(mix, target.color) : null;
  const glitterMissing = comparing && !solved && mix !== null && direction === null && glitter !== (target.glitter ?? null);
  const bowlColor = solved ? target.color : mix;

  return (
    <div className="stack">
      <div className={styles.scene}>
        <figure className={styles.sampleWrap}>
          <span className={styles.sample} style={{ background: target.color }} aria-label={t('tpl.mix.sample', { name: target.name })} role="img">
            <GlitterLayer kind={target.glitter} />
            {solved && (
              <motion.span className={cn(styles.painted, 'emoji')} initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.25, 1], opacity: 1 }} transition={{ duration: 0.6, delay: 0.25 }} aria-hidden>
                {target.emoji}
              </motion.span>
            )}
          </span>
          <figcaption className={styles.caption}>{target.name}</figcaption>
        </figure>

        <div className={styles.way} aria-live="polite">
          {direction && (
            <motion.span key={direction} className={styles.wayInner} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
              <span className="emoji" aria-hidden>
                {DIRECTION_ICON[direction]}
              </span>
              <span className={styles.wayWord}>{t(`tpl.mix.dir.${direction}`)}</span>
            </motion.span>
          )}
          {glitterMissing && (
            <span className={styles.wayInner}>
              <span className="emoji" aria-hidden>
                ✨
              </span>
            </span>
          )}
        </div>

        <div className={styles.bowlWrap}>
          <div className={cn(styles.bowl, solved && styles.bowlDone)} aria-label={t('tpl.cauldron')} role="img">
            <span className={cn(styles.paint, bowlColor && styles.paintOn)} style={{ background: bowlColor ?? undefined }} />
            {/* The compare hint: the right half of the bowl is the sample. */}
            {comparing && !solved && <span className={styles.half} style={{ background: target.color }} />}
            <GlitterLayer kind={solved ? target.glitter : glitter} />
            {solved && (
              <>
                <span className={styles.bubble} style={{ left: '24%' }} />
                <span className={styles.bubble} style={{ left: '52%', animationDelay: '0.18s' }} />
                <span className={styles.bubble} style={{ left: '76%', animationDelay: '0.34s' }} />
              </>
            )}
          </div>
          <span className={styles.dots} aria-label={t('tpl.mix.drops', { n: poured.length, max: maxDrops })} role="img">
            {Array.from({ length: maxDrops }, (_, i) => (
              <span key={i} className={cn(styles.dot, i < poured.length && styles.dotOn)} />
            ))}
          </span>
        </div>
      </div>

      {/* Five tubes stand in one row; six to eight in two. */}
      <div className={styles.tubes} style={{ gridTemplateColumns: `repeat(${tubes.length <= 5 ? tubes.length : Math.ceil(tubes.length / 2)}, 1fr)` }}>
        {tubes.map((tube) => (
          <TubeButton
            key={tube.id}
            tube={tube}
            onDrop={() => drop(tube.id)}
            disabled={solved}
            lit={!solved && needs(tube.id)}
            faded={!solved && (full || (pulse !== undefined && !needs(tube.id)))}
            ghost={ghosts && !solved ? (recipe[tube.id] ?? 0) : 0}
          />
        ))}
      </div>

      {glitters.length > 0 && (
        <div className={styles.shelf}>
          {glitters.map((g) => (
            <GlitterButton
              key={g.id}
              glitter={g}
              chosen={glitter === g.id}
              onTap={() => toggleGlitter(g.id)}
              disabled={solved}
              lit={!solved && needs(`glitter:${g.id}`)}
              faded={!solved && pulse !== undefined && !needs(`glitter:${g.id}`)}
              ghost={ghosts && !solved && target.glitter === g.id}
            />
          ))}
        </div>
      )}

      <div className={styles.actions}>
        <motion.button type="button" className={styles.action} onClick={undo} disabled={solved || poured.length === 0} whileTap={{ scale: 0.92 }} aria-label={t('tpl.mix.undo')}>
          <span aria-hidden>↶</span>
          <span className={styles.label}>{t('tpl.mix.undo')}</span>
        </motion.button>
        <motion.button
          type="button"
          className={cn(styles.action, !solved && (full || (ghosts && offRecipe && dropCount(drops) > 0)) && styles.lit)}
          onClick={empty}
          disabled={solved || (poured.length === 0 && !glitter)}
          whileTap={{ scale: 0.92 }}
          aria-label={t('tpl.mix.empty')}
        >
          <span className="emoji" aria-hidden>
            🥣
          </span>
          <span className={styles.label}>{t('tpl.mix.empty')}</span>
        </motion.button>
      </div>
    </div>
  );
}
