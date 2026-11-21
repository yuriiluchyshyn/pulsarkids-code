import { motion } from 'framer-motion';
import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import { mapStage, PLACE_R, type MapDrawing, type MapPiece } from '@/core/game/templates/mapArt';
import type { MapOutlinePayload, PiecePaint } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { rowColumns } from '@/core/utils/rows';
import { SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';
import { SpeakButton } from './SpeakButton';
import { useDragDrop } from './useDragDrop';
import styles from './MapOutline.module.css';

type Piece = MapOutlinePayload['pieces'][number];

/** The fill of a piece: its colour, or its flag's stripes as a gradient with hard edges. */
function Paint({ id, paint }: { id: string; paint: PiecePaint }) {
  if (!paint.stripes?.length) return null;
  const n = paint.stripes.length;
  const vertical = paint.dir === 'v';
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? 1 : 0} y2={vertical ? 0 : 1}>
      {paint.stripes.flatMap((c, i) => [<stop key={`${i}a`} offset={i / n} stopColor={c} />, <stop key={`${i}b`} offset={(i + 1) / n} stopColor={c} />])}
    </linearGradient>
  );
}

const fillOf = (paint: PiecePaint, gradient: string) => (paint.stripes?.length ? `url(#${gradient})` : paint.fill);

/** One piece drawn in board units — as a slot, as placed, or as its own picture in the tray. */
function Shape({ piece, fill, className, slotProps, strokeless }: { piece: MapPiece; fill: string; className?: string; slotProps?: object; strokeless?: boolean }) {
  if (piece.t === 'd') return <circle cx={piece.x} cy={piece.y} r={PLACE_R * 1.25} fill={fill} className={className} {...slotProps} />;
  if (piece.t === 'l')
    return (
      <g className={className} {...slotProps}>
        {/* A river is thin: a wide clear stroke under it is what the finger finds. */}
        <path d={piece.d} fill="none" stroke="transparent" strokeWidth={60} strokeLinecap="round" />
        <path d={piece.d} fill="none" stroke={fill} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  return <path d={piece.d} fill={fill} fillRule="evenodd" className={cn(className, strokeless && styles.strokeless)} {...slotProps} />;
}

/**
 * UI_MAP_OUTLINE_PUZZLE — «Склади Карту». The board is a real map (or a drawing): every piece of
 * the task has its grey outline on it, and the coloured pieces wait in the tray below. A piece is
 * dragged — or tapped, then its outline tapped — into place; one put on another outline shakes
 * back and counts as a slip. Its ladder is drawn on the board, rung by rung (`payload.boards`):
 * the outline glows, an arrow leads to it, then every empty outline shows its piece faintly.
 */
export function MapOutlineLayout({ payload, callbacks, hintActive, hintRung = -1 }: LayoutProps<MapOutlinePayload>) {
  const t = useT();
  const uid = useId().replace(/:/g, '');
  const { playCode } = useSound();
  const [drawing, setDrawing] = useState<MapDrawing | null>(null);
  const [placed, setPlaced] = useState<ReadonlySet<string>>(() => new Set());
  const [shake, setShake] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    let live = true;
    void mapStage(payload.stage).then((all) => live && setDrawing(all[payload.outline] ?? null));
    return () => {
      live = false;
    };
  }, [payload.stage, payload.outline]);

  const left = payload.pieces.filter((p) => !placed.has(p.id));
  const drop = (pieceId: string, slotId: string) => {
    if (solved || placed.has(pieceId)) return;
    if (pieceId !== slotId) {
      setShake(pieceId);
      callbacks.onMistake();
      return;
    }
    playCode('SND_DROP_SLOT');
    const next = new Set(placed).add(pieceId);
    setPlaced(next);
    if (next.size === payload.pieces.length) {
      setSolved(true);
      callbacks.onSuccess();
    }
  };
  const dnd = useDragDrop(drop, solved, left.length === 1 ? left[0].id : undefined);

  // The rungs opened so far: which outline glows, which has an arrow, whether the ghosts show.
  const help = useMemo(() => {
    const opened = hintActive ? payload.boards.slice(0, hintRung + 1) : [];
    const unplaced = (id: string | undefined) => (id && !placed.has(id) ? id : left[0]?.id);
    let pulse: string | undefined;
    let arrow: string | undefined;
    let ghost = false;
    for (const board of opened) {
      if (board.startsWith('pulse:')) pulse = unplaced(board.slice(6));
      else if (board.startsWith('arrow:')) arrow = unplaced(board.slice(6).split('->')[0]);
      else if (board === 'ghost:answer') ghost = true;
    }
    return { pulse, arrow, ghost };
  }, [hintActive, hintRung, payload.boards, placed]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!drawing) return <div className={styles.loading} aria-busy="true" />;

  const scene = Boolean(drawing.scene);
  const grad = (id: string) => `${uid}-${id}`;
  return (
    <div className={styles.puzzle}>
      <svg className={cn(styles.board, scene && styles.scene)} viewBox={`0 0 ${drawing.w} ${drawing.h}`} role="group" aria-label={t('tpl.mapBoard')}>
        <defs>
          {payload.pieces.map((p) => (
            <Paint key={p.id} id={grad(p.id)} paint={p.paint} />
          ))}
        </defs>
        {drawing.land && <path d={drawing.land} className={styles.land} />}
        {drawing.rivers && <path d={drawing.rivers} className={styles.rivers} />}
        {payload.pieces.map((p) => {
          const piece = drawing.pieces[p.id];
          if (!piece) return null;
          const done = placed.has(p.id);
          const lit = help.pulse === p.id || help.arrow === p.id;
          return (
            <g key={p.id}>
              <Shape
                piece={piece}
                fill={done ? fillOf(p.paint, grad(p.id)) : help.ghost ? fillOf(p.paint, grad(p.id)) : 'transparent'}
                className={cn(styles.slot, done && styles.placed, !done && help.ghost && styles.ghost, !done && dnd.over === p.id && styles.over, !done && lit && 'hint-blink')}
                slotProps={done ? undefined : dnd.target(p.id)}
              />
              {done && p.paint.icon && piece.t === 'd' && (
                <text x={piece.x} y={piece.y} className={styles.icon} textAnchor="middle" dominantBaseline="central">
                  {p.paint.icon}
                </text>
              )}
              {(done || help.ghost) && (
                <text x={piece.x} y={piece.t === 'd' ? piece.y + PLACE_R * 2.1 : piece.y} className={cn(styles.name, !done && styles.ghostName)} textAnchor="middle" dominantBaseline="central">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
        {/* The arrow of the second rung: from the tray below up to the outline. */}
        {help.arrow && drawing.pieces[help.arrow] && (
          <g className={cn(styles.arrow, 'hint-blink')} aria-hidden>
            <line x1={drawing.pieces[help.arrow].x} y1={drawing.h} x2={drawing.pieces[help.arrow].x} y2={drawing.pieces[help.arrow].y + 40} />
            <path d={`M${drawing.pieces[help.arrow].x - 26} ${drawing.pieces[help.arrow].y + 70} l26 -36 l26 36z`} />
          </g>
        )}
      </svg>

      {/* Up to three pieces in one row; more — even rows, the short one centred (`rowColumns`). Counted from all
          the pieces, so a row does not change its width while the child places them. */}
      <div className={styles.tray} style={{ '--cols': rowColumns(payload.pieces.length) } as CSSProperties}>
        {left.map((p) => (
          <TrayPiece key={p.id} piece={p} shape={drawing.pieces[p.id]} gradient={grad(p.id)} shaking={shake === p.id} lit={help.arrow === p.id} dnd={dnd} onShaken={() => setShake(null)} />
        ))}
      </div>
    </div>
  );
}

/** A piece waiting in the tray: its own shape in its colours, its name and a speaker. */
function TrayPiece({ piece, shape, gradient, shaking, lit, dnd, onShaken }: { piece: Piece; shape?: MapPiece; gradient: string; shaking: boolean; lit: boolean; dnd: ReturnType<typeof useDragDrop>; onShaken: () => void }) {
  const box = shape?.b;
  const pad = 30;
  const view = shape?.t === 'd' || !box ? `${-PLACE_R * 1.4} ${-PLACE_R * 1.4} ${PLACE_R * 2.8} ${PLACE_R * 2.8}` : `${box[0] - pad} ${box[1] - pad} ${box[2] - box[0] + pad * 2} ${box[3] - box[1] + pad * 2}`;
  return (
    <motion.div
      className={cn(styles.piece, dnd.selected === piece.id && styles.lifted, lit && 'hint-blink')}
      style={dnd.styleFor(piece.id)}
      {...dnd.bind(piece.id)}
      animate={shaking ? SHAKE : { x: 0 }}
      transition={SHAKE_TRANSITION}
      onAnimationComplete={() => shaking && onShaken()}
    >
      <svg className={styles.pieceArt} viewBox={view} aria-hidden>
        <defs>
          <Paint id={`${gradient}-t`} paint={piece.paint} />
        </defs>
        {shape && shape.t !== 'd' && <Shape piece={shape} fill={fillOf(piece.paint, `${gradient}-t`)} className={styles.trayShape} />}
        {(!shape || shape.t === 'd') && (
          <>
            <circle cx={0} cy={0} r={PLACE_R * 1.25} fill={fillOf(piece.paint, `${gradient}-t`)} className={styles.trayShape} />
            {piece.paint.icon && (
              <text x={0} y={0} className={styles.icon} textAnchor="middle" dominantBaseline="central">
                {piece.paint.icon}
              </text>
            )}
          </>
        )}
      </svg>
      <span className={styles.pieceName}>{piece.label}</span>
      <SpeakButton text={piece.speak ?? piece.label} lang={piece.lang} className={styles.pieceSpeak} />
    </motion.div>
  );
}
