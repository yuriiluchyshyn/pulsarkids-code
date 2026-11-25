import { motion } from 'framer-motion';
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import type { TilePuzzlePayload } from '@/core/game/templates/types';
import { TAB, homeOf, isTrayDone, jigsawCut, neighbours, piecePath, seededRandom, snapGroups, startOrder, type FieldGroup, type JigsawCut } from '@/core/game/templates/jigsaw';
import { cn } from '@/core/utils/cn';
import { SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';
import { useDragDrop } from './useDragDrop';
import { CardRows } from './CardRows';
import styles from './TilePuzzle.module.css';

/** The side of a piece in picture units, by grid: big pieces for 2×2, smaller for 3×3 (the frame stays ~216 wide). */
const CELL: Record<TilePuzzlePayload['grid'], number> = { '2x2': 108, '3x2': 84, '3x3': 72 };
/** The field of `board_shuffle`, in picture units: about the whole width of a 390 px phone, no scrolling. */
const FIELD = { w: 358, h: 430 };

/** The rungs opened so far, read from the task's `boards` (`pulse:tile_n`, `arrow:tile_n->slot_n`, `ghost:answer`). */
function helpOf(boards: readonly string[], hintActive: boolean, hintRung: number) {
  const opened = hintActive ? boards.slice(0, hintRung + 1) : [];
  let pulse: number | undefined;
  let arrow: number | undefined;
  let ghost = false;
  const tile = (s: string) => Number(s.match(/tile_(\d+)/)?.[1] ?? NaN);
  for (const b of opened) {
    if (b.startsWith('pulse:')) pulse = tile(b);
    else if (b.startsWith('arrow:')) arrow = tile(b);
    else if (b === 'ghost:answer') ghost = true;
  }
  return { pulse, arrow, ghost };
}

/**
 * The picture the pieces are cut from: a real image covering the whole picture, or — with none, or when it does
 * not load — its emoji drawn big on a soft background. The same element is clipped by every piece.
 */
function PictureFill({ payload, w, h, failed }: { payload: TilePuzzlePayload; w: number; h: number; failed: boolean }) {
  const { image, emoji } = payload.picture;
  if (image && !failed) return <image href={image} x={0} y={0} width={w} height={h} preserveAspectRatio="xMidYMid slice" />;
  return (
    <>
      <rect x={0} y={0} width={w} height={h} className={styles.fallbackBack} />
      <text x={w / 2} y={h / 2} fontSize={Math.min(w, h) * 0.62} textAnchor="middle" dominantBaseline="central" className="emoji">
        {emoji ?? '🧩'}
      </text>
    </>
  );
}

/**
 * UI_TILE_PUZZLE — a picture (a portrait, an invention) cut into jigsaw pieces with real tabs (`core/game/templates/
 * jigsaw`). `tray`: the pieces wait below a frame and each is laid into its own place (dragged, or tapped and then
 * its place tapped); one laid on another place goes back to the tray and counts as a slip for the hints, never with
 * a red flash. `board_shuffle`: one big field, the pieces mixed on it; two neighbours brought together the right way
 * snap into one group with a click and move as one from then on. The picture is whole — its name is shown and read.
 */
export function TilePuzzleLayout({ payload, callbacks, hintActive, hintRung = -1 }: LayoutProps<TilePuzzlePayload>) {
  const cell = CELL[payload.grid] ?? 96;
  const cut = useMemo(() => jigsawCut(payload.grid, cell, payload.seed), [payload.grid, cell, payload.seed]);
  const total = cut.cols * cut.rows;
  const order = useMemo(() => startOrder(payload.initialOrder, total, seededRandom(payload.seed + 1)), [payload.initialOrder, total, payload.seed]);
  const paths = useMemo(() => Array.from({ length: total }, (_, i) => piecePath(cut, i)), [cut, total]);
  const [failed, setFailed] = useState(false);
  const [solved, setSolved] = useState(false);
  const help = helpOf(payload.boards, hintActive, hintRung);
  const uid = useId().replace(/:/g, '');
  // A picture kept in `<defs>` reports no error of its own: it is tried once here, and the emoji stands in when it fails.
  useEffect(() => {
    const src = payload.picture.image;
    setFailed(false);
    if (!src || typeof Image === 'undefined') return;
    let live = true;
    const probe = new Image();
    probe.onerror = () => live && setFailed(true);
    probe.src = src;
    return () => {
      live = false;
    };
  }, [payload.picture.image]);

  // The whole picture's name is the task's `outro`: the shell shows and reads it once the puzzle is whole.
  const done = () => {
    setSolved(true);
    callbacks.onSuccess();
  };

  const shared = { payload, cut, paths, uid, failed, help, solved, onDone: done, onMistake: () => callbacks.onMistake() };
  return (
    <div className={styles.puzzle}>
      {payload.mode === 'board_shuffle' ? <FieldBoard {...shared} order={order} /> : <TrayBoard {...shared} order={order} />}
    </div>
  );
}

interface BoardProps {
  payload: TilePuzzlePayload;
  cut: JigsawCut;
  paths: string[];
  uid: string;
  failed: boolean;
  help: ReturnType<typeof helpOf>;
  solved: boolean;
  onDone: () => void;
  onMistake: () => void;
  order: number[];
}

/** The `<clipPath>` of every piece, at its place in the whole picture, and the picture itself as a reusable symbol. */
function Defs({ payload, cut, paths, uid, failed }: Pick<BoardProps, 'payload' | 'cut' | 'paths' | 'uid' | 'failed'>) {
  const w = cut.cols * cut.cell;
  const h = cut.rows * cut.cell;
  return (
    <defs>
      {paths.map((d, i) => (
        <clipPath key={i} id={`${uid}-c${i}`}>
          <path d={d} />
        </clipPath>
      ))}
      <g id={`${uid}-pic`}>
        <PictureFill payload={payload} w={w} h={h} failed={failed} />
      </g>
    </defs>
  );
}

/** One piece as it lies in the picture: the picture clipped by its outline, with a light bevel on its edge. */
function PieceArt({ uid, index, path }: { uid: string; index: number; path: string }) {
  return (
    <>
      <use href={`#${uid}-pic`} clipPath={`url(#${uid}-c${index})`} />
      <path d={path} className={styles.bevel} />
    </>
  );
}

/** `tray`: the frame above, the pieces below. */
function TrayBoard({ payload, cut, paths, uid, failed, help, solved, onDone, onMistake, order }: BoardProps) {
  const t = useT();
  const { playCode } = useSound();
  const total = paths.length;
  const [placed, setPlaced] = useState<(number | null)[]>(() => Array.from({ length: total }, () => null));
  const [shake, setShake] = useState<number | null>(null);
  const w = cut.cols * cut.cell;
  const h = cut.rows * cut.cell;
  const m = Math.ceil(cut.cell * TAB) + 2;
  const left = order.filter((p) => !placed.includes(p));
  // A hint that names a piece already laid names the next one still in the tray.
  const live = (n: number | undefined) => (n === undefined ? undefined : placed.includes(n) ? left[0] : n);
  const pulse = live(help.pulse);
  const arrow = live(help.arrow);

  const drop = (pieceId: string, slotId: string) => {
    if (solved) return;
    const piece = Number(pieceId.slice(5));
    const slot = Number(slotId.slice(5));
    if (placed[slot] !== null || placed.includes(piece)) return;
    if (piece !== slot) {
      setShake(piece);
      onMistake();
      return;
    }
    playCode('SND_DROP_SLOT');
    const next = placed.map((p, i) => (i === slot ? piece : p));
    setPlaced(next);
    if (isTrayDone(next, total)) onDone();
  };
  const dnd = useDragDrop(drop, solved, left.length === 1 ? `tile_${left[0]}` : undefined);
  const outlines = payload.showOutlines || help.ghost;

  return (
    <>
      <svg className={styles.frame} viewBox={`${-m} ${-m} ${w + 2 * m} ${h + 2 * m}`} role="group" aria-label={t('tpl.puzzleBoard')} data-grid={payload.grid} data-outlines={outlines ? 'true' : 'false'}>
        <Defs payload={payload} cut={cut} paths={paths} uid={uid} failed={failed} />
        <rect x={-4} y={-4} width={w + 8} height={h + 8} rx={16} className={styles.frameBack} />
        {help.ghost && <use href={`#${uid}-pic`} className={styles.ghost} />}
        {paths.map((d, slot) => {
          const piece = placed[slot];
          if (piece !== null) return <PieceArt key={slot} uid={uid} index={piece} path={d} />;
          const lit = arrow === slot;
          return (
            <path
              key={slot}
              d={d}
              className={cn(styles.slot, outlines && styles.outline, dnd.over === `slot_${slot}` && styles.over, lit && 'hint-blink')}
              data-slot={slot}
              {...dnd.target(`slot_${slot}`)}
            />
          );
        })}
      </svg>
      <CardRows count={total} cols={total === 4 ? 2 : 3} gap={8} className={styles.tray}>
        {order.map((piece) =>
          placed.includes(piece) ? (
            <span key={piece} className={styles.trayGap} aria-hidden />
          ) : (
            <motion.div
              key={piece}
              className={cn(styles.trayPiece, dnd.selected === `tile_${piece}` && styles.lifted, (pulse === piece || arrow === piece) && 'hint-blink')}
              style={dnd.styleFor(`tile_${piece}`)}
              data-tile={piece}
              {...dnd.bind(`tile_${piece}`)}
              animate={shake === piece ? SHAKE : { x: 0 }}
              transition={SHAKE_TRANSITION}
              onAnimationComplete={() => shake === piece && setShake(null)}
            >
              <PieceSvg cut={cut} index={piece} path={paths[piece]} uid={uid} />
            </motion.div>
          ),
        )}
      </CardRows>
    </>
  );
}

/** A piece on its own (the tray): a small picture of just it, its tabs included. */
function PieceSvg({ cut, index, path, uid }: { cut: JigsawCut; index: number; path: string; uid: string }) {
  const [x, y] = homeOf(cut, index);
  const m = cut.cell * TAB + 2;
  return (
    <svg className={styles.pieceArt} viewBox={`${x - m} ${y - m} ${cut.cell + 2 * m} ${cut.cell + 2 * m}`} aria-hidden>
      <PieceArt uid={uid} index={index} path={path} />
    </svg>
  );
}

/** Where the pieces first lie on the field: a loose grid of the field, in the task's order, a little askew. */
function scatter(cut: JigsawCut, order: number[], seed: number): FieldGroup[] {
  const n = order.length;
  const cols = Math.max(2, cut.cols);
  const rows = Math.ceil(n / cols);
  const random = seededRandom(seed + 7);
  const m = cut.cell * TAB;
  const box = cut.cell + 2 * m;
  return order.map((piece, k) => {
    const cx = ((k % cols) + 0.5) * (FIELD.w / cols);
    const cy = (Math.floor(k / cols) + 0.5) * (FIELD.h / rows);
    const jitter = () => (random() - 0.5) * 16;
    const x = Math.min(FIELD.w - box + m, Math.max(m, cx - cut.cell / 2 + jitter()));
    const y = Math.min(FIELD.h - box + m, Math.max(m, cy - cut.cell / 2 + jitter()));
    const [hx, hy] = homeOf(cut, piece);
    return { pieces: [piece], origin: [x - hx, y - hy] };
  });
}

/** The origin a group may have: every one of its pieces, tabs included, stays inside the field. */
function clampOrigin(cut: JigsawCut, group: FieldGroup, x: number, y: number): [number, number] {
  const m = cut.cell * TAB;
  const homes = group.pieces.map((p) => homeOf(cut, p));
  const minX = Math.min(...homes.map((h) => h[0]));
  const maxX = Math.max(...homes.map((h) => h[0]));
  const minY = Math.min(...homes.map((h) => h[1]));
  const maxY = Math.max(...homes.map((h) => h[1]));
  return [Math.min(FIELD.w - m - cut.cell - maxX, Math.max(m - minX, x)), Math.min(FIELD.h - m - cut.cell - maxY, Math.max(m - minY, y))];
}

/** `board_shuffle`: one big field; neighbours brought together the right way snap and move as one. */
function FieldBoard({ payload, cut, paths, uid, failed, help, solved, onDone }: BoardProps) {
  const t = useT();
  const { playCode } = useSound();
  const svg = useRef<SVGSVGElement>(null);
  const [groups, setGroups] = useState<FieldGroup[]>(() => scatter(cut, startOrder(payload.initialOrder, paths.length, seededRandom(payload.seed + 1)), payload.seed));
  const [drag, setDrag] = useState<{ group: number; from: [number, number]; at: [number, number]; scale: number } | null>(null);
  const [seam, setSeam] = useState<number[]>([]);
  const w = cut.cols * cut.cell;
  const h = cut.rows * cut.cell;
  const centre: [number, number] = [(FIELD.w - w) / 2, (FIELD.h - h) / 2];

  useEffect(() => {
    if (!seam.length) return;
    const id = window.setTimeout(() => setSeam([]), 600);
    return () => window.clearTimeout(id);
  }, [seam]);

  const groupOf = (piece: number) => groups.findIndex((g) => g.pieces.includes(piece));
  // The second rung in the field: two neighbours that are still apart glow together.
  const pair = useMemo(() => {
    if (help.arrow === undefined && help.pulse === undefined) return [];
    for (let a = 0; a < paths.length; a += 1)
      for (let b = a + 1; b < paths.length; b += 1) if (neighbours(cut, a, b) && groupOf(a) !== groupOf(b)) return help.arrow !== undefined ? [a, b] : [a];
    return [];
  }, [help.arrow, help.pulse, groups]); // eslint-disable-line react-hooks/exhaustive-deps

  const down = (e: ReactPointerEvent<SVGGElement>, group: number) => {
    if (solved || !svg.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = svg.current.getBoundingClientRect();
    setDrag({ group, from: [e.clientX, e.clientY], at: [...groups[group].origin] as [number, number], scale: FIELD.w / rect.width });
    playCode('SND_DRAG_START');
  };
  const move = (e: ReactPointerEvent<SVGGElement>) => {
    if (!drag) return;
    const g = groups[drag.group];
    const origin = clampOrigin(cut, g, drag.at[0] + (e.clientX - drag.from[0]) * drag.scale, drag.at[1] + (e.clientY - drag.from[1]) * drag.scale);
    setGroups((all) => all.map((x, i) => (i === drag.group ? { ...x, origin } : x)));
  };
  const up = () => {
    if (!drag) return;
    const before = groups[drag.group].pieces.length;
    const { groups: next, joined } = snapGroups(cut, groups, drag.group);
    setDrag(null);
    if (!joined) return;
    playCode('SND_DROP_SLOT');
    const grown = next.find((g) => g.pieces.length > before);
    setSeam(grown?.pieces ?? []);
    if (next.length === 1) {
      setGroups([{ ...next[0], origin: centre }]);
      onDone();
    } else setGroups(next);
  };

  // The dragged group is drawn last, over the others.
  const drawOrder = groups.map((_, i) => i).sort((a, b) => (a === drag?.group ? 1 : b === drag?.group ? -1 : 0));
  const outlines = payload.showOutlines || help.ghost;
  return (
    <svg ref={svg} className={styles.field} viewBox={`0 0 ${FIELD.w} ${FIELD.h}`} role="group" aria-label={t('tpl.puzzleBoard')} data-grid={payload.grid} data-mode="board_shuffle" data-groups={groups.length} data-outlines={outlines ? 'true' : 'false'}>
      <Defs payload={payload} cut={cut} paths={paths} uid={uid} failed={failed} />
      <rect x={0} y={0} width={FIELD.w} height={FIELD.h} rx={18} className={styles.fieldBack} />
      {/* The picture's place in the middle: its outlines on the easy steps, the faint picture on the last rung. */}
      <g transform={`translate(${centre[0]} ${centre[1]})`} aria-hidden>
        {help.ghost && <use href={`#${uid}-pic`} className={styles.ghost} />}
        {outlines && paths.map((d, i) => <path key={i} d={d} className={cn(styles.slot, styles.outline)} />)}
      </g>
      {drawOrder.map((gi) => {
        const g = groups[gi];
        return (
          <g
            key={g.pieces.join('-')}
            transform={`translate(${g.origin[0]} ${g.origin[1]})`}
            className={cn(styles.group, drag?.group === gi && styles.dragging)}
            data-group={g.pieces.join(',')}
            onPointerDown={(e) => down(e, gi)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            {g.pieces.map((p) => (
              <g key={p} className={cn(pair.includes(p) && 'hint-blink', seam.includes(p) && styles.seam)} data-tile={p}>
                <PieceArt uid={uid} index={p} path={paths[p]} />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
