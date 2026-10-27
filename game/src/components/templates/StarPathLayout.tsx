import { motion } from 'framer-motion';
import { useMemo, useState, type CSSProperties } from 'react';
import { useSound } from '@/core/audio/useSound';
import { saidOf } from '@/core/game/kernel/types';
import { beat } from '@/core/game/hints/script';
import type { PathStar, StarPathPayload } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { useHintStage } from '@/components/hints/HintStage';
import type { HintScene } from '@/core/game/hints/types';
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
 * written on it) — said and drawn in the panel under the board, never above it —, then a check beside every star
 * to choose, then the right ray blinking. Any other wrong star is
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
  const [checked, setChecked] = useState(false);

  const done = at === path.length - 1;
  const here = byId.get(path[at])!;
  const choices = done ? [] : rays.filter((r) => r.from === here.id).map((r) => byId.get(r.to)!);
  const right = path[at + 1];
  const lit = !done && slips >= ladderAfter + 2;

  // Every help is said and shown in the panel under the board (TRS 1.1) — the rule card with its picture too.
  const say = (shown?: string, heard?: string, scene?: HintScene) => {
    if (!shown || !stage) return;
    const voiced = saidOf(task);
    stage.start({ shown: { beats: [beat(shown)], ...(scene ? { scene } : {}) }, said: heard ? { beats: [beat(heard)] } : undefined, lang: voiced.lang, kind: 'help' });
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
      // The rule with samples — and, for a path that steps, the stars walked with every hop written between them.
      const rule: HintScene = hops
        ? { kind: 'ruleCard', strip: { stars: path.slice(0, at + 1).map((id) => byId.get(id)!.label), hops: hops.slice(0, at + 1) } }
        : { kind: 'ruleCard', sample: card.sample };
      say(card.text, heard.card?.text, rule);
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

  // The camera (TRS 2.1): centred half-way between the star stood on and the middle of the stars to choose from,
  // zoomed out just enough for all of them to fit — or, once the path is done, on the whole constellation.
  const walked = path.slice(0, at + 1).map((id) => byId.get(id)!);
  const view = useMemo(() => {
    const fit = (spots: { x: number; y: number }[], cx: number, cy: number) => {
      const reach = (key: 'x' | 'y', c: number) => Math.max(1, ...spots.map((p) => Math.abs(p[key] - c)) ) * 2;
      const scale = Math.min(1, (W - MARGIN * 2) / reach('x', cx), (H - MARGIN * 2) / reach('y', cy));
      return { x: W / 2 - cx * scale, y: H / 2 - cy * scale, scale };
    };
    if (done) {
      const xs = walked.map((s) => s.x);
      const ys = walked.map((s) => s.y);
      return fit(walked, (Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2);
    }
    const mid = choices.length ? { x: choices.reduce((a, c) => a + c.x, 0) / choices.length, y: choices.reduce((a, c) => a + c.y, 0) / choices.length } : here;
    return fit([here, ...choices], (here.x + mid.x) / 2, (here.y + mid.y) / 2);
  }, [done, here, walked, choices]);

  const shown = [...walked, ...choices];
  const lines = [
    ...walked.slice(1).map((s, i) => ({ from: walked[i], to: s, gold: true })),
    ...choices.map((c) => ({ from: here, to: c, gold: false })),
  ];

  return (
    <div className="stack">
      <Stimulus payload={payload} onSpeak={callbacks.speakPrompt} />
      <div className={styles.sky} style={{ aspectRatio: `${W} / ${H}` } as CSSProperties}>
        <motion.div className={styles.world} animate={{ x: view.x, y: view.y, scale: view.scale }} transition={{ duration: 0.75, ease: [0.45, 0, 0.25, 1] }}>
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
                // Three states (TRS 2.1): a star of the figure joined (Active), one to choose (Selectable), any other (Default).
                data-state={chosen ? 'active' : !done && !dimmed.has(s.id) ? 'selectable' : 'default'}
                className={cn(styles.star, s.id === here.id && !done && styles.starHere, done && constellation && styles.twinkle)}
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
