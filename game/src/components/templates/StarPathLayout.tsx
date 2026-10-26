import { motion } from 'framer-motion';
import { useMemo, useState, type CSSProperties } from 'react';
import { useSound } from '@/core/audio/useSound';
import { saidOf } from '@/core/game/kernel/types';
import { beat } from '@/core/game/hints/script';
import type { PathStar, StarPathPayload } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { useHintStage } from '@/components/hints/HintStage';
import { Glyphs, Stimulus, type LayoutProps } from './parts';
import styles from './StarPath.module.css';

/** The sky's window, in the units the stars are placed in. */
const W = 360;
const H = 400;
/** Room kept round the stars when the whole path is shown at the end. */
const MARGIN = 48;

/**
 * «Зоряна Стежка» (UI_STAR_PATH). The sky moves so the star the child stands on is in the middle; its rays run out
 * to the stars to choose between. A right star turns gold and lights the next rays; a wrong one dims and stays (it
 * cannot be chosen again).
 *
 * The help climbs a ladder of the board's own, by wrong stars since the child last moved on (`ladderAfter` is the
 * first rung): the rule card with samples (and, for a path that steps, the strip of the stars walked with each hop
 * written on it), then a check beside every star to choose, then the right ray blinking. Any other wrong star is
 * explained: «8 + 2 = 10, а треба 8 + 3 = 11». At the end a constellation draws its lines and its stars twinkle one
 * after another, its name under it.
 */
export function StarPathLayout({ task, payload, callbacks }: LayoutProps<StarPathPayload>) {
  const { stars, rays, path, hops, card, ladder, ladderAfter, constellation } = payload;
  const stage = useHintStage();
  const { play, chime } = useSound();
  const byId = useMemo(() => new Map(stars.map((s) => [s.id, s])), [stars]);
  const [at, setAt] = useState(0);
  const [dimmed, setDimmed] = useState<ReadonlySet<string>>(new Set());
  const [slips, setSlips] = useState(0);
  const [carded, setCarded] = useState(false);
  const [checked, setChecked] = useState(false);

  const done = at === path.length - 1;
  const here = byId.get(path[at])!;
  const choices = done ? [] : rays.filter((r) => r.from === here.id).map((r) => byId.get(r.to)!);
  const right = path[at + 1];
  const lit = !done && slips >= ladderAfter + 2;

  const say = (shown?: string, heard?: string) => {
    if (!shown || !stage) return;
    const voiced = saidOf(task);
    stage.start({ shown: { beats: [beat(shown)] }, said: heard ? { beats: [beat(heard)] } : undefined, lang: voiced.lang, kind: 'help' });
  };
  const heard = saidOf(task).payload as StarPathPayload;

  const tap = (star: PathStar) => {
    if (done || dimmed.has(star.id) || !choices.some((c) => c.id === star.id)) return;
    if (star.id === right) {
      chime(at);
      setAt(at + 1);
      setSlips(0);
      stage?.clear();
      if (at + 1 === path.length - 1) callbacks.onSuccess();
      return;
    }
    play('tap');
    setDimmed((prev) => new Set(prev).add(star.id));
    const slip = slips + 1;
    setSlips(slip);
    if (slip === ladderAfter) {
      setCarded(true);
      say(card.text, heard.card?.text);
    } else if (slip === ladderAfter + 1) {
      setChecked(true);
      say(ladder.checks, heard.ladder?.checks);
    } else if (slip === ladderAfter + 2) {
      say(ladder.next, heard.ladder?.next);
    } else {
      say(star.why, heard.stars.find((s) => s.id === star.id)?.why);
    }
    callbacks.onMistake();
  };

  // The camera: on the star stood on — or, once the path is done, on the whole path.
  const walked = path.slice(0, at + 1).map((id) => byId.get(id)!);
  const view = useMemo(() => {
    if (!done) return { x: W / 2 - here.x, y: H / 2 - here.y, scale: 1 };
    const xs = walked.map((s) => s.x);
    const ys = walked.map((s) => s.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const scale = Math.min(1, (W - MARGIN * 2) / Math.max(1, x1 - x0), (H - MARGIN * 2) / Math.max(1, y1 - y0));
    return { x: W / 2 - ((x0 + x1) / 2) * scale, y: H / 2 - ((y0 + y1) / 2) * scale, scale };
  }, [done, here, walked]);

  const shown = [...walked, ...choices];
  const lines = [
    ...walked.slice(1).map((s, i) => ({ from: walked[i], to: s, gold: true })),
    ...choices.map((c) => ({ from: here, to: c, gold: false })),
  ];

  return (
    <div className="stack">
      <Stimulus payload={payload} onSpeak={callbacks.speakPrompt} />
      {carded && !done && (
        <motion.div className={styles.card} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
          <span>{card.text}</span>
          {hops ? (
            <span className={styles.strip}>
              {walked.map((s, i) => (
                <span key={s.id} className={styles.stripStep}>
                  {i > 0 && <small>{hops[i - 1]}</small>}
                  <b>
                    <Glyphs glyphs={s.label} />
                  </b>
                </span>
              ))}
              <span className={styles.stripStep}>
                <small>{hops[at]}</small>
                <b>?</b>
              </span>
            </span>
          ) : (
            <span className={styles.sample}>
              <Glyphs glyphs={card.sample} />
            </span>
          )}
        </motion.div>
      )}
      <div className={styles.sky} style={{ aspectRatio: `${W} / ${H}` } as CSSProperties}>
        <motion.div className={styles.world} animate={{ x: view.x, y: view.y, scale: view.scale }} transition={{ type: 'spring', stiffness: 70, damping: 16 }}>
          <svg className={styles.rays} width={1} height={1} aria-hidden>
            {lines.map((l, i) => (
              <line
                key={`${l.from.id}-${l.to.id}-${i}`}
                x1={l.from.x}
                y1={l.from.y}
                x2={l.to.x}
                y2={l.to.y}
                className={cn(styles.ray, l.gold && styles.rayGold, !l.gold && dimmed.has(l.to.id) && styles.rayDim, !l.gold && lit && l.to.id === right && 'hint-blink')}
              />
            ))}
          </svg>
          {shown.map((s) => {
            const chosen = walked.includes(s);
            const n = walked.indexOf(s);
            return (
              <button
                key={s.id}
                type="button"
                className={cn(styles.star, chosen && styles.starGold, s.id === here.id && !done && styles.starHere, dimmed.has(s.id) && styles.starDim, done && constellation && styles.twinkle)}
                style={{ left: s.x, top: s.y, '--twinkle-delay': `${Math.max(0, n) * 0.18}s` } as CSSProperties}
                onClick={() => tap(s)}
                aria-label={s.check}
                disabled={done || chosen || dimmed.has(s.id)}
              >
                <Glyphs glyphs={s.label} />
                {checked && !chosen && !done && (
                  <span className={cn(styles.check, s.id === right ? styles.checkYes : styles.checkNo)}>
                    {s.check} {s.id === right ? '✓' : '✗'}
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>
        {done && constellation && (
          <motion.div className={styles.found} initial={{ opacity: 0, y: 12, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} transition={{ delay: 0.6 }}>
            <span className="emoji" aria-hidden>
              {constellation.emoji}
            </span>
            {constellation.name}
          </motion.div>
        )}
      </div>
    </div>
  );
}
