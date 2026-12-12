import { ArtIcon } from '@/components/art/ArtIcon';
import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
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

/** One drop of paint, drawn as a drop: solid, or only its outline (a drop the recipe still wants). */
function Droplet({ color, ghost = false, className }: { color: string; ghost?: boolean; className?: string }) {
  return (
    <svg className={cn(styles.droplet, className)} viewBox="0 0 20 26" aria-hidden>
      <path
        d="M10 1.5C10 1.5 2.2 11.2 2.2 17.2a7.8 7.8 0 0 0 15.6 0C17.8 11.2 10 1.5 10 1.5z"
        fill={ghost ? 'none' : color}
        stroke={ghost ? color : 'rgba(0, 0, 0, 0.28)'}
        strokeWidth={ghost ? 2.2 : 1.2}
        strokeDasharray={ghost ? '3 2' : undefined}
      />
    </svg>
  );
}

/**
 * Over a tube: a drop for every drop of it in the bowl — and, once the last
 * hint is open (`ghost:answer`), the outlines of those the recipe still wants.
 */
function DropMarks({ color, poured, wanted }: { color: string; poured: number; wanted: number }) {
  const ghosts = Math.max(0, wanted - poured);
  if (poured + ghosts === 0) return null;
  return (
    <span className={styles.marks} aria-hidden>
      {Array.from({ length: poured }, (_, i) => (
        <Droplet key={`p${i}`} color={color} className={styles.mark} />
      ))}
      {Array.from({ length: ghosts }, (_, i) => (
        <Droplet key={`g${i}`} color={color} ghost className={styles.mark} />
      ))}
    </span>
  );
}

/** How long a finger stays on the drops before they grow and can be slid through. */
const HOLD_MS = 350;

/**
 * The drops in the bowl, in the order they fell, then the outlines of those the
 * colour still needs — as many as the recipe has, and no more go in. Where the
 * colour sparkles, its glitter has a place at the end too: an outline until a
 * glitter is chosen, then that glitter. A tap on
 * a drop takes it out. A finger held on the row makes the drops big; sliding
 * it left and right picks one, and lifting it takes that one out.
 */
function DropRow({ poured, colors, need, glitter, blinking, disabled, onRemove }: { poured: string[]; colors: Record<string, string>; need: number; glitter: { chosen: GlitterId | null } | null; blinking: (i: number) => boolean; disabled: boolean; onRemove: (i: number) => void }) {
  const t = useT();
  const [held, setHeld] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const dropRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hold = useRef<number>();
  useEffect(() => () => window.clearTimeout(hold.current), []);

  /** The drop nearest the finger. */
  const nearest = (x: number): number | null => {
    let best: number | null = null;
    let gap = Infinity;
    poured.forEach((_, i) => {
      const box = dropRefs.current[i]?.getBoundingClientRect();
      if (!box) return;
      const d = Math.abs(box.left + box.width / 2 - x);
      if (d < gap) [best, gap] = [i, d];
    });
    return best;
  };

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || poured.length === 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const x = e.clientX;
    hold.current = window.setTimeout(() => {
      setHeld(true);
      setPick(nearest(x));
    }, HOLD_MS);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (held) setPick(nearest(e.clientX));
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    window.clearTimeout(hold.current);
    const chosen = held ? pick : nearest(e.clientX);
    setHeld(false);
    setPick(null);
    if (!disabled && chosen !== null) onRemove(chosen);
  };
  const cancel = () => {
    window.clearTimeout(hold.current);
    setHeld(false);
    setPick(null);
  };

  return (
    <div
      className={cn(styles.drops, held && styles.dropsHeld)}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={cancel}
      role="group"
      aria-label={t('tpl.mix.drops', { n: poured.length, max: need })}
    >
      {poured.map((id, i) => (
        <span
          key={i}
          ref={(el) => {
            dropRefs.current[i] = el;
          }}
          className={cn(styles.dropSlot, held && pick === i && styles.dropPicked, !held && blinking(i) && 'hint-blink')}
        >
          <Droplet color={colors[id]} />
        </span>
      ))}
      {Array.from({ length: Math.max(0, need - poured.length) }, (_, i) => (
        <span key={`room${i}`} className={cn(styles.dropSlot, styles.dropRoom)}>
          <Droplet color="currentColor" ghost />
        </span>
      ))}
      {glitter && (
        <span className={cn(styles.dropSlot, styles.glitterSlot, !glitter.chosen && styles.glitterRoom)}>
          <GlitterLayer kind={glitter.chosen} />
        </span>
      )}
    </div>
  );
}

function TubeButton({ tube, onDrop, disabled, lit, faded, poured, wanted }: { tube: MixTube; onDrop: () => void; disabled: boolean; lit: boolean; faded: boolean; poured: number; wanted: number }) {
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
      <DropMarks color={tube.color} poured={poured} wanted={wanted} />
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
          <ArtIcon id="sparkles" />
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
 * not. Nothing is poured out by itself and nothing shakes. The drops stand in
 * a row under the bowl, and over each tube as many as went in of it: a tap on
 * the bowl takes the last drop out, a tap on a drop of the row takes that one
 * (or hold the row, slide to a drop, let go). The task is solved only when the bowl is
 * the sample's colour with the sample's glitter: the bowl bubbles, the thing
 * of that colour appears on the sample, the colour's name shows.
 *
 * The ladder of hints is drawn on the board too, rung by rung (`boards`):
 * the mix beside the sample with which way to go, then the tubes needed
 * blinking, then the outlines of the recipe's drops over them (and the drops
 * of the row that do not belong blinking). Slips are
 * counted for the ladder alone, without a sound (`MixSlips`).
 */
export function ColorMixLayout({ payload, callbacks, hintActive, hintRung }: LayoutProps<ColorMixPayload>) {
  const t = useT();
  const { target, tubes, glitters, recipe, boards } = payload;
  const { play, playCode } = useSound();
  // The drops in the order they fell: the row under the bowl shows them so.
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
  // The bowl takes as many drops as the colour needs, and no more.
  const need = dropCount(recipe);
  const full = poured.length >= need;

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
    if (solved) return;
    if (full) {
      // No room: the drop is not taken, and a closed door says so.
      play('blocked');
      if (slips.current.overflow()) callbacks.onMistake({ quiet: true });
      return;
    }
    playCode('SND_DROP_SLOT');
    const next = [...poured, id];
    setPoured(next);
    if (slips.current.dropped(id)) callbacks.onMistake({ quiet: true });
    settle(next, glitter);
  };

  /** Take one drop out of the bowl — the last one, or the one the child picked in the row. */
  const remove = (at = poured.length - 1) => {
    if (solved || at < 0 || at >= poured.length) return;
    playCode('SND_DROP_SLOT');
    const next = poured.filter((_, i) => i !== at);
    setPoured(next);
    settle(next, glitter);
  };

  /** With the last hint open: is this drop of the row one the recipe has no room for? */
  const extra = (at: number): boolean => {
    const id = poured[at];
    if (!(id in recipe)) return true;
    return poured.slice(0, at + 1).filter((x) => x === id).length > recipe[id];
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
                <ArtIcon id="sparkles" />
              </span>
            </span>
          )}
        </div>

        <div className={styles.bowlWrap}>
          <motion.button
            type="button"
            className={cn(styles.bowl, solved && styles.bowlDone, !solved && (full || (ghosts && offRecipe)) && styles.lit)}
            onClick={() => remove()}
            disabled={solved}
            whileTap={poured.length > 0 ? { scale: 0.95 } : undefined}
            aria-label={t('tpl.mix.bowl')}
          >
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
          </motion.button>
        </div>
      </div>

      <DropRow poured={poured} colors={tubeColors} need={need} glitter={target.glitter ? { chosen: glitter } : null} blinking={(i) => ghosts && extra(i)} disabled={solved} onRemove={remove} />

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
            poured={drops[tube.id] ?? 0}
            wanted={ghosts && !solved ? (recipe[tube.id] ?? 0) : 0}
          />
        ))}
      </div>

      {/* The shelf only where the colour sparkles: a plain colour needs no glitter in sight. */}
      {target.glitter && glitters.length > 0 && (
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
    </div>
  );
}
