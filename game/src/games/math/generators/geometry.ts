import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Card, TangramPiece, TemplatePayload } from '@/core/game/templates/types';
import { isAdjacent, perimeter } from '@/core/game/templates/validate';
import { CUBE_NETS, NOT_NETS, SHAPE_FACTS, SOLID_FACTS, TRIANGLE_BY_ANGLES, TRIANGLE_BY_SIDES, cubesIn, topView, type GeoSpec, type PlaneShape, type Solid } from '@/core/game/templates/geo';
import { spoken, written } from '@/core/language';
import { pick, randInt, shuffle, uid } from '@/core/utils/random';
import type { LangCode } from '@/core/language';
import { rewardForStep } from '../difficulty';
import { mathTexts, type MathTexts } from '../grammar';
import { beat } from '@/core/game/hints/script';
import type { HintScript } from '@/core/game/hints/types';

type Piece = Omit<TangramPiece, 'id'>;

const C = { red: '#ef4444', orange: '#f59e0b', yellow: '#facc15', green: '#22c55e', blue: '#3b82f6', purple: '#a855f7', brown: '#a16207', pink: '#ec4899' };

/** A picture built of shapes. What it is called and what is told about it is the language's (`geometry.figures`, in the order of `FIGURES`). */
interface Figure {
  /** Path step that introduces it: more pieces and turned pieces come later. */
  level: number;
  pieces: Piece[];
  /**
   * Which pieces each part of what is told about it names, part by part
   * (`geometry.figures`: «Це квітка:» · «три круглі пелюстки» · «на стеблі.»
   * → `[[], [0, 1, 2], [3]]`) — they blink as their part is read out.
   */
  parts: number[][];
}

const fig = (level: number, pieces: Piece[], parts: number[][]): Figure => ({ level, pieces, parts });
const tri = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'triangle', x, y, size, color, rotate });
const sq = (x: number, y: number, size: number, color: string): Piece => ({ shape: 'square', x, y, size, color });
const ci = (x: number, y: number, size: number, color: string): Piece => ({ shape: 'circle', x, y, size, color });
const re = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'rect', x, y, size, color, rotate });
const ov = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'oval', x, y, size, color, rotate });
const rh = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'rhombus', x, y, size, color, rotate });
const tz = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'trapezoid', x, y, size, color, rotate });
const pe = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'pentagon', x, y, size, color, rotate });
const hx = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'hexagon', x, y, size, color, rotate });
const se = (x: number, y: number, size: number, color: string, rotate?: number): Piece => ({ shape: 'semicircle', x, y, size, color, rotate });

/**
 * Silhouettes built from basic shapes on a 100×100 canvas (no overlaps), three
 * per level. A figure's `level` is its difficulty — the path step it appears
 * on: two pieces at level 1, up to eight (some turned) at level 8.
 */
export const FIGURES: Figure[] = [
  // ---- level 1: two pieces
  fig(1, [ci(50, 28, 36, C.pink), tri(50, 66, 40, C.orange, 180)], [[], [0], [1]]),
  fig(1, [tri(50, 30, 56, C.red), sq(50, 76, 30, C.yellow)], [[], [0], [1]]),
  fig(1, [ci(50, 30, 40, C.purple), re(50, 72, 40, C.brown, 90)], [[], [0], [1]]),
  // ---- level 2: three pieces
  fig(2, [tri(50, 25, 46, C.red), sq(50, 68, 40, C.orange), ci(86, 14, 16, C.yellow)], [[], [1], [0]]),
  fig(2, [ci(50, 14, 20, C.blue), ci(50, 40, 30, C.purple), ci(50, 76, 40, C.pink)], [[], [0, 1, 2], [0], [1], [2]]),
  fig(2, [ci(50, 50, 36, C.pink), tri(20, 50, 24, C.yellow, 90), tri(80, 50, 24, C.yellow, 270)], [[], [0], [1, 2]]),
  // ---- level 3: three pieces, different shapes
  fig(3, [tri(50, 22, 30, C.green), tri(50, 56, 38, C.green), re(50, 81, 20, C.brown)], [[], [0, 1], [2]]),
  fig(3, [ci(40, 54, 42, C.blue), tri(78, 54, 30, C.orange, 270), tri(40, 22, 18, C.orange)], [[], [0], [1]]),
  fig(3, [tri(50, 34, 42, C.pink), re(50, 72, 64, C.blue), ci(86, 14, 16, C.yellow)], [[], [1], [0]]),
  // ---- level 4: four pieces
  fig(4, [tri(37, 11, 16, C.orange), tri(63, 11, 16, C.orange), ci(50, 38, 36, C.orange), sq(50, 74, 34, C.brown)], [[], [2], [0, 1], [3]]),
  fig(4, [re(40, 50, 60, C.blue), sq(84, 54, 24, C.red), ci(28, 78, 18, C.brown), ci(72, 78, 18, C.brown)], [[], [0], [1], [2, 3]]),
  fig(4, [ci(26, 34, 20, C.pink), ci(50, 34, 22, C.yellow), ci(74, 34, 20, C.pink), re(50, 70, 36, C.green, 90)], [[], [0, 1, 2], [3]]),
  // ---- level 5: four–five pieces
  fig(5, [tri(50, 14, 26, C.red), sq(50, 40, 26, C.blue), sq(50, 66, 26, C.purple), tri(27, 71, 18, C.orange), tri(73, 71, 18, C.orange)], [[], [0], [1, 2], [3, 4]]),
  fig(5, [re(38, 50, 56, C.green), sq(80, 44, 26, C.red), ci(24, 76, 16, C.brown), ci(50, 76, 16, C.brown), ci(80, 74, 20, C.brown)], [[], [0], [1], [2, 3, 4]]),
  fig(5, [ci(50, 28, 14, C.brown), ci(50, 50, 16, C.brown), tri(26, 50, 30, C.purple, 90), tri(74, 50, 30, C.purple, 270)], [[], [1], [0], [2, 3]]),
  // ---- level 6: six pieces
  fig(6, [sq(50, 18, 24, C.blue), sq(50, 52, 36, C.purple), re(20, 48, 20, C.orange), re(80, 48, 20, C.orange), sq(38, 84, 16, C.blue), sq(62, 84, 16, C.blue)], [[], [0], [1], [2, 3], [4, 5]]),
  fig(6, [re(50, 74, 80, C.brown), sq(20, 38, 22, C.orange), sq(50, 40, 22, C.yellow), sq(80, 38, 22, C.orange), tri(20, 14, 22, C.red), tri(80, 14, 22, C.red)], [[], [0], [1, 2, 3], [4, 5]]),
  fig(6, [ci(28, 12, 16, C.brown), ci(72, 12, 16, C.brown), ci(50, 34, 36, C.orange), ci(50, 74, 40, C.orange), ci(20, 70, 16, C.brown), ci(80, 70, 16, C.brown)], [[0, 1, 2, 3, 4, 5], [2], [0, 1], [3], [4, 5]]),
  // ---- level 7: six pieces, several turned
  fig(7, [ci(44, 62, 44, C.yellow), ci(72, 30, 26, C.yellow), tri(93, 30, 12, C.orange, 90), tri(12, 56, 16, C.orange, 270), tri(36, 92, 12, C.orange), tri(54, 92, 12, C.orange)], [[], [0, 1], [2], [3], [4, 5]]),
  fig(7, [re(50, 44, 88, C.yellow), ci(24, 78, 18, C.brown), ci(50, 78, 18, C.brown), ci(76, 78, 18, C.brown), sq(30, 12, 16, C.red), sq(60, 12, 16, C.blue)], [[], [0], [1, 2, 3], [4, 5]]),
  fig(7, [ci(50, 14, 22, C.pink), sq(50, 44, 30, C.blue), re(22, 40, 22, C.pink), re(78, 40, 22, C.pink), re(40, 78, 30, C.purple, 90), re(60, 78, 30, C.purple, 90)], [[], [0], [1], [2, 3], [4, 5]]),
  // ---- level 8: seven–eight pieces
  fig(8, [re(50, 74, 80, C.brown), sq(20, 38, 22, C.orange), sq(50, 40, 22, C.yellow), sq(80, 38, 22, C.orange), tri(20, 14, 22, C.red), tri(80, 14, 22, C.red), tri(50, 14, 16, C.blue, 90)], [[], [0], [1, 2, 3], [4, 5], [6]]),
  fig(8, [re(38, 50, 56, C.green), sq(80, 44, 26, C.red), ci(24, 76, 16, C.brown), ci(50, 76, 16, C.brown), ci(80, 74, 20, C.brown), sq(30, 26, 14, C.purple), ci(30, 9, 12, C.blue)], [[], [0], [1], [2, 3, 4], [5], [6]]),
  fig(8, [re(46, 56, 56, C.green), sq(78, 34, 16, C.green), re(84, 18, 24, C.green), tri(9, 56, 16, C.green, 270), sq(30, 80, 16, C.brown), sq(62, 80, 16, C.brown), tri(36, 34, 14, C.orange), tri(56, 34, 14, C.orange)], [[], [0], [1], [2], [3], [4, 5], [6, 7]]),
  // ---- levels 9–20: new pieces (oval, rhombus, trapezoid, pentagon, hexagon, semicircle), four to nine of them, some turned
  fig(9, [ov(44, 50, 52, C.blue), tri(84, 50, 24, C.orange, 90), tri(44, 22, 16, C.orange), ci(14, 20, 10, C.blue)], [[], [0], [1], [2], [3]]),
  fig(9, [ov(50, 34, 48, C.red, 90), tri(50, 64, 8, C.red), re(50, 82, 24, C.brown, 90), ci(80, 20, 14, C.yellow)], [[], [0], [1], [2], [3]]),
  fig(9, [ov(50, 56, 56, C.red), ci(50, 26, 18, C.brown), ci(26, 84, 12, C.brown), ci(74, 84, 12, C.brown)], [[], [0], [1], [2, 3]]),
  fig(10, [rh(50, 30, 48, C.pink), re(50, 68, 24, C.brown, 90), tri(40, 90, 10, C.yellow), tri(60, 90, 10, C.yellow), ci(86, 14, 12, C.yellow)], [[], [0], [1], [2, 3], [4]]),
  fig(10, [rh(30, 40, 26, C.blue), rh(50, 34, 30, C.red), rh(70, 40, 26, C.blue), re(50, 70, 60, C.yellow), ci(50, 92, 8, C.red)], [[], [0, 1, 2], [3], [4]]),
  fig(10, [rh(30, 44, 30, C.purple, 90), rh(70, 44, 30, C.purple, 90), rh(34, 70, 22, C.pink, 90), rh(66, 70, 22, C.pink, 90), re(50, 56, 24, C.brown, 90)], [[], [0, 1], [2, 3], [4]]),
  fig(11, [tz(50, 72, 72, C.brown), tri(60, 36, 30, C.yellow), tri(34, 40, 20, C.orange), ci(86, 14, 14, C.orange), ov(20, 16, 24, C.blue)], [[], [0], [1, 2], [3], [4]]),
  fig(11, [tz(50, 26, 44, C.yellow), re(50, 58, 32, C.brown, 90), tz(50, 86, 40, C.purple), ci(84, 20, 10, C.yellow), ci(16, 20, 10, C.yellow)], [[], [0], [1], [2], [3, 4]]),
  fig(11, [tz(50, 74, 64, C.brown, 180), ci(32, 46, 18, C.red), ci(50, 44, 18, C.green), ci(68, 46, 18, C.red), ci(86, 16, 12, C.yellow)], [[], [0], [1, 2, 3], [4]]),
  fig(12, [pe(50, 44, 56, C.orange), sq(50, 84, 18, C.brown), ci(84, 14, 12, C.yellow), tri(14, 74, 20, C.green), re(14, 92, 12, C.brown, 90)], [[], [0], [1], [2], [3, 4]]),
  fig(12, [hx(32, 34, 30, C.yellow), hx(64, 34, 30, C.yellow), hx(48, 62, 30, C.yellow), ov(80, 80, 22, C.orange), ci(64, 80, 8, C.brown)], [[], [0, 1, 2], [3, 4]]),
  fig(12, [pe(50, 40, 30, C.yellow), ci(50, 12, 18, C.pink), ci(80, 40, 18, C.pink), ci(20, 40, 18, C.pink), re(50, 74, 32, C.green, 90), tri(32, 78, 14, C.green)], [[], [0], [1, 2, 3], [4], [5]]),
  fig(13, [se(50, 30, 70, C.red), re(50, 64, 30, C.brown, 90), se(42, 86, 14, C.brown, 180), ci(16, 70, 8, C.blue), ci(84, 70, 8, C.blue), ci(26, 88, 8, C.blue)], [[], [0], [1, 2], [3, 4, 5]]),
  fig(13, [se(50, 48, 60, C.green), ci(88, 58, 16, C.green), sq(30, 72, 12, C.brown), sq(66, 72, 12, C.brown), tri(14, 58, 10, C.green, 270), ci(80, 14, 14, C.yellow)], [[], [0], [1], [2, 3], [4], [5]]),
  fig(13, [se(50, 52, 50, C.orange), re(30, 80, 44, C.blue), re(74, 80, 44, C.blue), tri(20, 22, 10, C.brown), tri(34, 28, 10, C.brown), ov(80, 22, 20, C.blue)], [[], [0], [1, 2], [3, 4], [5]]),
  fig(14, [sq(50, 18, 24, C.blue), sq(50, 48, 30, C.purple), re(24, 46, 20, C.orange), re(76, 46, 20, C.orange), re(42, 78, 24, C.brown, 90), re(58, 78, 24, C.brown, 90)], [[], [0], [1], [2, 3], [4, 5]]),
  fig(14, [re(50, 48, 56, C.blue, 90), tri(50, 10, 20, C.red), tri(28, 72, 16, C.red), tri(72, 72, 16, C.red), ov(50, 88, 20, C.orange, 90), ci(86, 20, 10, C.yellow)], [[], [0], [1], [2, 3], [4], [5]]),
  fig(14, [ov(50, 58, 48, C.brown, 90), ci(36, 22, 18, C.yellow), ci(64, 22, 18, C.yellow), tri(50, 22, 8, C.orange, 180), sq(42, 90, 8, C.orange), sq(58, 90, 8, C.orange)], [[], [0], [1, 2], [3], [4, 5]]),
  fig(15, [re(50, 54, 80, C.red), ci(28, 84, 16, C.brown), ci(72, 84, 16, C.brown), tri(50, 20, 16, C.brown), ci(88, 14, 12, C.yellow), ov(20, 14, 22, C.blue), ci(10, 30, 8, C.yellow)], [[], [0], [1, 2], [3], [4, 5], [6]]),
  fig(15, [re(50, 70, 40, C.brown, 90), rh(50, 20, 28, C.blue), rh(26, 40, 28, C.blue, 90), rh(74, 40, 28, C.blue, 90), ci(50, 40, 10, C.yellow), tri(14, 90, 16, C.green), tri(86, 90, 16, C.green)], [[], [0], [1, 2, 3], [4], [5, 6]]),
  fig(15, [ov(52, 66, 48, C.orange), ci(50, 32, 28, C.orange), tri(40, 14, 12, C.orange), tri(60, 14, 12, C.orange), re(86, 58, 24, C.orange, 90), sq(40, 88, 8, C.brown), sq(64, 88, 8, C.brown)], [[], [0], [1], [2, 3], [4], [5, 6]]),
  fig(16, [ci(50, 74, 34, C.blue), ci(50, 44, 26, C.blue), ci(50, 20, 18, C.blue), tz(50, 6, 18, C.brown), re(20, 44, 20, C.brown), re(80, 44, 20, C.brown), ci(88, 86, 10, C.yellow)], [[], [0, 1, 2], [3], [4, 5], [6]]),
  fig(16, [tri(50, 30, 36, C.orange, 180), tri(36, 9, 10, C.orange), tri(64, 9, 10, C.orange), ov(50, 66, 44, C.orange), tri(84, 72, 22, C.orange, 90), ci(14, 14, 10, C.yellow), sq(40, 88, 8, C.brown), sq(60, 88, 8, C.brown)], [[], [0], [1, 2], [3], [4], [5], [6, 7]]),
  fig(16, [tz(50, 82, 40, C.red), tz(50, 62, 32, C.yellow), tz(50, 44, 26, C.red), se(50, 28, 20, C.yellow), tri(50, 14, 16, C.red), ov(18, 90, 24, C.blue), ov(82, 90, 24, C.blue)], [[], [0, 1, 2], [3], [4], [5, 6]]),
  fig(17, [re(50, 50, 70, C.blue), tri(92, 50, 14, C.blue, 90), tri(12, 36, 16, C.red), tri(46, 20, 20, C.red, 180), tri(46, 80, 20, C.red), ci(86, 12, 12, C.yellow), ov(20, 86, 22, C.blue), ov(78, 88, 20, C.blue)], [[], [0], [1], [2], [3, 4], [5], [6, 7]]),
  fig(17, [ov(58, 60, 52, C.purple), ci(18, 36, 26, C.purple), re(10, 62, 20, C.purple, 90), sq(42, 86, 12, C.purple), sq(70, 86, 12, C.purple), tri(90, 54, 10, C.purple, 90), ci(86, 14, 12, C.yellow), tri(52, 14, 10, C.brown)], [[], [0], [1], [2], [3, 4], [5], [6], [7]]),
  fig(17, [sq(22, 58, 24, C.purple), sq(78, 58, 24, C.purple), re(50, 64, 30, C.blue), tri(22, 34, 24, C.red), tri(78, 34, 24, C.red), sq(50, 82, 14, C.brown), rh(50, 40, 18, C.yellow), ci(50, 10, 12, C.yellow)], [[], [0, 1], [2], [3, 4], [5], [6], [7]]),
  fig(18, [sq(24, 52, 26, C.red), re(56, 58, 36, C.blue), tz(64, 40, 12, C.brown), ci(20, 76, 14, C.brown), ci(44, 76, 14, C.brown), ci(68, 76, 14, C.brown), ov(82, 24, 22, C.blue), ci(12, 14, 12, C.yellow)], [[], [0], [1], [2], [3, 4, 5], [6], [7]]),
  fig(18, [ci(50, 30, 36, C.purple), re(26, 66, 24, C.purple, 90), re(42, 70, 24, C.purple, 90), re(58, 70, 24, C.purple, 90), re(74, 66, 24, C.purple, 90), ov(86, 20, 12, C.blue), ci(90, 40, 8, C.blue), pe(16, 90, 14, C.orange)], [[], [0], [1, 2, 3, 4], [5, 6], [7]]),
  fig(18, [ov(50, 56, 50, C.green), rh(82, 36, 24, C.green), tri(36, 32, 12, C.orange), tri(50, 30, 12, C.orange), tri(64, 32, 12, C.orange), sq(36, 82, 12, C.green), sq(62, 82, 12, C.green), tri(14, 64, 20, C.green, 270)], [[], [0], [1], [2, 3, 4], [5, 6], [7]]),
  fig(19, [hx(50, 50, 28, C.blue), re(18, 50, 30, C.yellow), re(82, 50, 30, C.yellow), tri(50, 26, 14, C.red), ci(16, 16, 16, C.orange), ci(86, 84, 8, C.yellow), se(50, 74, 20, C.purple), rh(20, 84, 12, C.yellow)], [[], [0], [1, 2], [3], [4], [5, 7], [6]]),
  fig(19, [ci(24, 68, 30, C.blue), ci(76, 68, 30, C.blue), tri(50, 58, 26, C.red), re(40, 38, 14, C.brown), re(68, 36, 14, C.brown), ci(50, 78, 8, C.orange), ci(88, 14, 12, C.yellow), ov(18, 16, 22, C.blue)], [[], [0, 1], [2], [3], [4], [5], [6], [7]]),
  fig(19, [ov(46, 56, 70, C.yellow), tz(46, 26, 20, C.yellow), tri(90, 56, 14, C.orange, 90), ci(70, 14, 8, C.blue), ci(82, 8, 6, C.blue), ov(20, 88, 16, C.orange), re(46, 12, 12, C.brown, 90), tri(8, 88, 8, C.orange, 90)], [[], [0], [1], [2], [3, 4], [5, 7], [6]]),
  fig(20, [se(50, 22, 60, C.red), re(50, 52, 30, C.yellow, 90), ci(22, 58, 14, C.blue), ci(78, 58, 14, C.blue), tz(50, 82, 56, C.purple), ci(8, 24, 8, C.yellow), ci(92, 24, 8, C.yellow), sq(90, 92, 8, C.orange)], [[], [0], [1], [2, 3], [4], [5, 6], [7]]),
  fig(20, [ov(50, 66, 52, C.blue), re(30, 40, 24, C.blue, 90), ci(34, 20, 14, C.blue), tri(46, 20, 8, C.orange, 90), tri(82, 60, 14, C.blue, 90), ci(86, 16, 14, C.yellow), tri(10, 80, 12, C.green), tri(90, 84, 12, C.green)], [[], [0], [1], [2], [3], [4], [5], [6, 7]]),
  fig(20, [tri(50, 16, 22, C.green), tri(50, 42, 30, C.green), tri(50, 75, 36, C.green), ci(20, 60, 10, C.red), ci(80, 60, 10, C.yellow), ci(24, 86, 10, C.blue), ci(76, 86, 10, C.red), pe(84, 12, 14, C.yellow)], [[], [0, 1, 2], [3, 4, 5, 6], [7]]),
];

/** The last path step that introduces a figure; everything else follows. */
const FIGURE_STEPS = Math.max(...FIGURES.map((f) => f.level));
/** Total path length (`Docs/games/not_implemented/геометричний_конструктор`). */
export const GEOMETRY_STEPS = 200;

/** A random connected figure of `area` cells on a cols×rows grid. */
function randomFigure(area: number, cols: number, rows: number): number[] {
  const cells = new Set<number>([randInt(0, cols * rows - 1)]);
  let guard = 0;
  while (cells.size < area && guard < 400) {
    guard += 1;
    const from = pick([...cells]);
    const col = from % cols;
    const next = pick([from - cols, from + cols, col > 0 ? from - 1 : -1, col < cols - 1 ? from + 1 : -1]);
    if (next >= 0 && next < cols * rows) cells.add(next);
  }
  return [...cells].sort((a, b) => a - b);
}

const withIds = (pieces: Piece[]) => pieces.map((p, i) => ({ ...p, id: `p${i}` }));

/**
 * What is told about the finished figure, part by part — and while each part
 * is said, the pieces it names blink: «Це квітка:» · «три круглі пелюстки»
 * (the three circles) · «на стеблі.» (the stem).
 */
function toldAbout(figure: Figure, T: MathTexts['geometry']): HintScript {
  const at = FIGURES.indexOf(figure);
  return {
    beats: T.figureParts[at].map((text, i) =>
      beat(
        text,
        (figure.parts[i] ?? []).map((piece) => `piece:p${piece}`),
      ),
    ),
  };
}

/** Build the figure from its pieces. */
function buildTask(figure: Figure, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const at = FIGURES.indexOf(figure);
  const [name, say] = T.figures[at];
  return {
    id: uid('tg'),
    key: `tangram:${at}`,
    prompt: T.build(name),
    reward,
    outro: say,
    payload: {
      template: Mechanics.Tangram,
      figure: name,
      pieces: withIds(figure.pieces),
      hint: T.buildHint,
      told: toldAbout(figure, T),
    },
  };
}

/** The shape of a piece as the geometry pictures name it (`GeoArt`). */
const PLANE: Record<TangramPiece['shape'], PlaneShape> = {
  circle: 'circle',
  triangle: 'triangle',
  square: 'square',
  rect: 'rectangle',
  oval: 'oval',
  rhombus: 'rhombus',
  trapezoid: 'trapezoid',
  pentagon: 'pentagon',
  hexagon: 'hexagon',
  semicircle: 'semicircle',
};

/**
 * Look at the finished figure and count one kind of shape in it. Six answers (TRS 2.3), and a ladder of three: a
 * sample of the shape in the panel, then every such piece of the picture lit, then half the answers hidden.
 */
function countTask(figure: Figure, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const at = FIGURES.indexOf(figure);
  const [name, say] = T.figures[at];
  const shape = pick([...new Set(figure.pieces.map((p) => p.shape))]);
  const count = figure.pieces.filter((p) => p.shape === shape).length;
  const options = numberCards(count, 6, 0);
  const same = figure.pieces.flatMap((p, i) => (p.shape === shape ? [`piece:p${i}`] : []));
  return {
    id: uid('tc'),
    key: `count:${at}:${shape}`,
    prompt: T.count(name, shape),
    reward,
    outro: say,
    payload: {
      template: Mechanics.GridChoice,
      cols: 3,
      stimulus: { pieces: withIds(figure.pieces) },
      options,
      correctId: `n${count}`,
      hint: T.countHint(shape),
      hints: [beat(T.words.h('countSample'), undefined, { show: 'what' }), beat(T.countHint(shape), same), beat(T.words.h('half'))],
      hintsScene: { kind: 'geo', art: { kind: 'shape', shape: PLANE[shape] } },
      hintsTrim: [null, null, 'half'],
      told: toldAbout(figure, T),
    },
  };
}

// ------------------------------------------------------------------ the help —

type Words = MathTexts['geometry']['words'];

/**
 * A question with cards and a ladder drawn on a picture (`GeoScene`): what the thing is, how to count it, then the
 * right card blinking. `art` is the picture the first two rungs draw on (none: the rungs are words only).
 */
function ask(
  W: Words,
  o: {
    key: string;
    prompt: string;
    options: Card[];
    correctId: string;
    reward: number;
    stimulus?: TemplatePayload['stimulus'];
    art?: GeoSpec;
    what: string;
    how: string;
    fact?: string;
    cols?: 1 | 2 | 3;
  },
): TaskInstance<TemplatePayload> {
  // Four cards or more: the third rung takes half the others off (TRS 2.3); fewer: it lights the answer.
  const trim = o.options.length >= 4;
  const hints = [beat(o.what, undefined, { show: 'what' }), beat(o.how, undefined, { show: 'how' }), trim ? beat(W.h('half')) : beat(W.h('almost'), [`choice:${o.correctId}`])];
  return {
    id: uid('gq'),
    key: o.key,
    prompt: written(o.prompt),
    speak: spoken(o.prompt),
    reward: o.reward,
    ...(o.fact ? { outro: o.fact } : {}),
    payload: {
      template: Mechanics.GridChoice,
      cols: (o.cols ?? (o.options.length <= 3 ? o.options.length : 3)) as 1 | 2 | 3,
      ...(o.stimulus ? { stimulus: o.stimulus } : {}),
      options: o.options,
      correctId: o.correctId,
      hint: written(o.what),
      hints,
      ...(trim ? { hintsTrim: [null, null, 'half'] as const } : {}),
      ...(o.art ? { hintsScene: { kind: 'geo' as const, art: o.art } } : {}),
      // Three cards or fewer: little is left to guess from — help after one slip.
      ...(o.options.length <= 3 ? { hintsAfter: 1 } : {}),
    },
  };
}

/** Number cards: the right one and its near neighbours, never below `min`. */
function numberCards(answer: number, count = 6, min = 0): Card[] {
  const set = new Set<number>([answer]);
  for (let d = 1; set.size < count && d < 40; d += 1) for (const v of shuffle([answer + d, answer - d])) if (set.size < count && v >= min) set.add(v);
  return shuffle([...set]).map((n) => ({ id: `n${n}`, glyphs: [String(n)] }));
}

// ------------------------------------------------------------------ figures of cells —

/** A random connected figure of `area` cells on a cols×rows grid. */
function blob(area: number, cols: number, rows: number): number[] {
  return randomFigure(Math.min(area, cols * rows - 1), cols, rows);
}

/** «Яка площа фігури?» — count the coloured cells; from the far end of its block, half cells too (two make one). */
function areaReadTask(min: number, max: number, cols: number, rows: number, halves: boolean, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const cells = blob(randInt(min, max), cols, rows);
  const free = shuffle(Array.from({ length: cols * rows }, (_, i) => i).filter((i) => !cells.includes(i) && cells.some((c) => isAdjacent(c, i, cols))));
  const half = halves ? free.slice(0, 2 * randInt(1, 2)).map((cell) => ({ cell, corner: randInt(0, 3) as 0 | 1 | 2 | 3 })) : [];
  const area = cells.length + half.length / 2;
  const art: GeoSpec = { kind: 'grid', cols, rows, cells, ...(half.length ? { halves: half } : {}), measure: 'area' };
  return ask(W, {
    key: `area-read:${cols}x${rows}:${cells.join('.')}:${half.map((h) => `${h.cell}/${h.corner}`).join('.')}`,
    prompt: T.areaRead,
    options: numberCards(area, 6, 1),
    correctId: `n${area}`,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h('areaWhat'),
    how: half.length ? `${W.h('areaHow')} ${W.h('halfHow')}` : W.h('areaHow'),
    fact: T.areaIs(area),
  });
}

/** How many animals there are to build a pen for (`geometry.pens`). */
const PENS = 6;

/** Build a pen of a given area by colouring cells — and, further on, with a given fence too. */
function areaBuildTask(min: number, max: number, cols: number, rows: number, fence: boolean, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  // With a fence to match: a rectangle that fits is the pen's shape (other shapes may match too).
  const a = randInt(2, Math.min(5, cols));
  const b = randInt(2, Math.min(4, rows));
  const targetArea = fence ? a * b : randInt(min, max);
  const targetPerimeter = fence ? 2 * (a + b) : undefined;
  const text = fence ? W.q('penBoth', { area: targetArea, fence: targetPerimeter ?? 0 }) : T.pen(T.pens[randInt(0, PENS - 1)], targetArea);
  return {
    id: uid('ga'),
    key: `area:${targetArea}:${targetPerimeter ?? ''}:${cols}x${rows}`,
    prompt: written(text),
    speak: spoken(text),
    reward,
    outro: T.penDone(targetArea),
    payload: {
      template: Mechanics.GridArea,
      cols,
      rows,
      targetArea,
      ...(targetPerimeter ? { targetPerimeter } : {}),
      hint: T.penHint(targetArea),
      hints: [beat(W.h('areaWhat')), beat(fence ? W.h('perimeterWhat') : W.h('areaHow')), beat(W.h('penHow'))],
    },
  };
}

/** «Який периметр фігури?» — walk around it and count cell sides. */
function perimeterReadTask(min: number, max: number, cols: number, rows: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const cells = blob(randInt(min, max), cols, rows);
  const length = perimeter(new Set(cells), cols);
  const art: GeoSpec = { kind: 'grid', cols, rows, cells, measure: 'perimeter' };
  return ask(W, {
    key: `perimeter-read:${cols}x${rows}:${cells.join('.')}`,
    prompt: T.perimeterRead,
    options: numberCards(length, 6, 4),
    correctId: `n${length}`,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h('perimeterWhat'),
    how: W.h('perimeterHow'),
    fact: T.perimeterIs(length),
  });
}

/** Same area, different outlines: which one needs the longest — or the shortest — fence? */
function fenceTask(min: number, max: number, longest: boolean, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const area = randInt(min, max);
  const cols = 4;
  const rows = 4;
  for (let guard = 0; guard < 60; guard += 1) {
    const figures = Array.from({ length: 4 }, () => randomFigure(area, cols, rows));
    const lengths = figures.map((f) => perimeter(new Set(f), cols));
    const best = longest ? Math.max(...lengths) : Math.min(...lengths);
    if (lengths.filter((l) => l === best).length !== 1 || new Set(figures.map((f) => f.join('.'))).size !== 4) continue;
    const at = lengths.indexOf(best);
    return ask(W, {
      key: `${longest ? 'perimeter' : 'shortest'}:${figures.map((f) => f.join('.')).join('|')}`,
      prompt: longest ? T.longest : W.q('shortest'),
      options: shuffle(figures.map((cells, i): Card => ({ id: `f${i}`, shape: { cols, rows, cells } }))),
      correctId: `f${at}`,
      reward,
      art: { kind: 'grid', cols, rows, cells: figures[at], measure: 'perimeter' },
      what: W.h('perimeterWhat'),
      how: W.h('perimeterHow'),
      fact: T.longestIs(best),
      cols: 2,
    });
  }
  return perimeterReadTask(min, max, cols, rows, reward, T);
}

/** A rectangle told by its sides: its area (rows × columns) or its perimeter (all four sides). */
function rectTask(perim: boolean, maxSide: number, hide: boolean, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const a = randInt(2, maxSide);
  const b = randInt(2, Math.max(2, maxSide - 1));
  const answer = perim ? 2 * (a + b) : a * b;
  const art: GeoSpec = { kind: 'grid', cols: a, rows: b, cells: [], sides: [a, b], hideCells: hide, measure: perim ? 'perimeter' : 'area' };
  return ask(W, {
    key: `rect-${perim ? 'p' : 'a'}:${a}x${b}:${hide}`,
    prompt: W.q(perim ? 'rectPerimeter' : 'rectArea'),
    options: numberCards(answer, 6, 1),
    correctId: `n${answer}`,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h(perim ? 'perimeterWhat' : 'rectWhat'),
    how: perim ? W.h('rectPerimeterHow', { sum: `${a} + ${b} + ${a} + ${b} = ${answer}` }) : W.h('rectHow', { rows: b, cols: a }),
    fact: perim ? T.perimeterIs(answer) : T.areaIs(answer),
  });
}

/** An L or a rectangle with a corner cut out: its area (the whole less the cut) or its perimeter. */
function compositeTask(perim: boolean, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const cols = randInt(4, 7);
  const rows = randInt(3, 5);
  const cw = randInt(1, cols - 2);
  const ch = randInt(1, rows - 1);
  const corner = randInt(0, 3);
  const cells = Array.from({ length: cols * rows }, (_, i) => i).filter((i) => {
    const [c, r] = [i % cols, Math.floor(i / cols)];
    const inCut = (corner % 2 === 0 ? c < cw : c >= cols - cw) && (corner < 2 ? r < ch : r >= rows - ch);
    return !inCut;
  });
  const answer = perim ? perimeter(new Set(cells), cols) : cells.length;
  const art: GeoSpec = { kind: 'grid', cols, rows, cells, measure: perim ? 'perimeter' : 'area' };
  return ask(W, {
    key: `composite-${perim ? 'p' : 'a'}:${cols}x${rows}:${cells.join('.')}`,
    prompt: W.q(perim ? 'compositePerimeter' : 'compositeArea'),
    options: numberCards(answer, 6, 1),
    correctId: `n${answer}`,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h(perim ? 'perimeterWhat' : 'areaWhat'),
    how: W.h(perim ? 'perimeterHow' : 'cutHow'),
    fact: perim ? T.perimeterIs(answer) : T.areaIs(answer),
  });
}

/** Rectangles with the same fence: which holds the most? (The squarest.) */
function sameFenceTask(reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const half = pick([6, 7, 8]);
  const sides = shuffle(Array.from({ length: half - 1 }, (_, i) => [i + 1, half - i - 1] as [number, number]).filter(([a, b]) => a <= b && a * b > 0)).slice(0, 4);
  const best = sides.reduce((m, s) => (s[0] * s[1] > m[0] * m[1] ? s : m), sides[0]);
  const cols = Math.max(...sides.map((s) => s[1]));
  const rows = Math.max(...sides.map((s) => s[0]));
  const card = ([a, b]: [number, number], i: number): Card => ({ id: `r${i}`, shape: { cols, rows, cells: Array.from({ length: a * b }, (_, k) => Math.floor(k / b) * cols + (k % b)) } });
  return ask(W, {
    key: `same-fence:${half}:${sides.map((s) => s.join('x')).join('|')}`,
    prompt: W.q('sameFence'),
    options: shuffle(sides.map(card)),
    correctId: `r${sides.indexOf(best)}`,
    reward,
    art: { kind: 'grid', cols, rows, cells: card(best, 0).shape!.cells, measure: 'area' },
    what: W.h('areaWhat'),
    how: W.h('areaHow'),
    cols: 2,
  });
}

// ------------------------------------------------------------------ flat figures —

/** The figures a step of block B knows: four at first, all of them at its end. */
const NAMED: PlaneShape[][] = [
  // Six from the first block on (TRS 2.3: six answers, not four).
  ['circle', 'square', 'triangle', 'rectangle', 'oval', 'semicircle'],
  ['circle', 'square', 'triangle', 'rectangle', 'oval', 'semicircle', 'rhombus'],
  ['circle', 'square', 'triangle', 'rectangle', 'oval', 'semicircle', 'rhombus', 'trapezoid', 'parallelogram'],
  ['circle', 'square', 'triangle', 'rectangle', 'oval', 'semicircle', 'rhombus', 'trapezoid', 'parallelogram', 'pentagon', 'hexagon', 'octagon', 'star'],
];

/** «Знайди ромб» among six figures, or «Як називається ця фігура?» under one — turned and sized more freely along the block. */
function shapeNameTask(step: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const pool = NAMED[Math.min(NAMED.length - 1, Math.floor((step - 21) / 4))];
  const turned = step >= 37;
  const target = pick(pool);
  const spec = (shape: PlaneShape): GeoSpec => ({ kind: 'shape', shape, rotate: turned ? pick([0, 15, 30, 45, 90, 180]) : 0, scale: turned ? pick([0.75, 0.9, 1]) : 1 });
  const others = shuffle(pool.filter((s) => s !== target)).slice(0, 5);
  const words = W.shape(target);
  if (Math.random() < 0.5) {
    return ask(W, {
      key: `find-shape:${target}:${others.join('.')}`,
      prompt: W.q('findShape', { acc: words.acc }),
      options: shuffle([target, ...others]).map((s) => ({ id: s, geo: spec(s) })),
      correctId: target,
      reward,
      art: { kind: 'shape', shape: target, rotate: 20 },
      what: words.rule,
      how: W.h('shapeHow'),
      fact: words.fact,
    });
  }
  const shown = spec(target);
  return ask(W, {
    key: `name-shape:${target}:${turned}`,
    prompt: W.q('nameShape'),
    options: shuffle([target, ...others]).map((s) => ({ id: s, label: W.shape(s).name, speak: W.shape(s).name })),
    correctId: target,
    reward,
    stimulus: { geo: shown },
    art: shown,
    what: words.rule,
    how: W.h('shapeHow'),
    fact: words.fact,
    cols: 2,
  });
}

/** How many sides, how many corners; or what kind an angle is. */
function countOrAngleTask(step: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  if (step % 3 === 0) {
    const close = step >= 49;
    const kind = pick(['right', 'acute', 'obtuse'] as const);
    const degrees = kind === 'right' ? 90 : kind === 'acute' ? (close ? randInt(70, 82) : randInt(25, 65)) : close ? randInt(98, 110) : randInt(115, 160);
    const art: GeoSpec = { kind: 'angle', degrees, rotate: pick([0, 0, 20, -20, 90]) };
    return ask(W, {
      key: `angle:${kind}:${degrees}:${art.rotate}`,
      prompt: W.q('angleKind'),
      options: (['acute', 'right', 'obtuse'] as const).map((k) => ({ id: k, label: W.angle(k), speak: W.angle(k) })),
      correctId: kind,
      reward,
      stimulus: { geo: art },
      art,
      what: W.h('angleWhat'),
      how: W.h('angleHow'),
    });
  }
  const shapes: PlaneShape[] = ['triangle', 'square', 'rectangle', 'rhombus', 'trapezoid', 'parallelogram', 'pentagon', 'hexagon', 'octagon'];
  const shape = pick(shapes);
  const count = step % 2 ? 'sides' : 'corners';
  const n = SHAPE_FACTS[shape].sides;
  const art: GeoSpec = { kind: 'shape', shape, rotate: pick([0, 20, 45]), count };
  return ask(W, {
    key: `count-${count}:${shape}:${art.rotate}`,
    prompt: W.q(count === 'sides' ? 'countSides' : 'countCorners'),
    options: numberCards(n, 6, 3),
    correctId: `n${n}`,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h('countWhat'),
    how: W.h('countHow'),
    fact: W.shape(shape).fact,
  });
}

/** A triangle by its sides, or by its angles. */
function triangleTask(step: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const bySides = step <= 62 || (step > 66 && step % 2 === 0);
  const shapes = (bySides ? Object.keys(TRIANGLE_BY_SIDES) : Object.keys(TRIANGLE_BY_ANGLES)) as PlaneShape[];
  const shape = pick(shapes);
  const kind = (bySides ? TRIANGLE_BY_SIDES[shape] : TRIANGLE_BY_ANGLES[shape])!;
  const art: GeoSpec = { kind: 'shape', shape, rotate: pick([0, 30, 90, 160, 210]) };
  const kinds = bySides ? (['equilateral', 'isosceles', 'scalene'] as const) : (['acute', 'right', 'obtuse'] as const);
  return ask(W, {
    key: `triangle-${bySides ? 'sides' : 'angles'}:${shape}:${art.rotate}`,
    prompt: W.q(bySides ? 'bySides' : 'byAngles'),
    options: kinds.map((k) => ({ id: k, label: bySides ? W.bySides(k) : W.byAngles(k), speak: bySides ? W.bySides(k) : W.byAngles(k) })),
    correctId: kind,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h(bySides ? 'sidesWhat' : 'anglesWhat'),
    how: W.h('triangleHow'),
  });
}

// ------------------------------------------------------------------ solids —

const SOLIDS: Solid[] = ['cube', 'cuboid', 'sphere', 'cylinder', 'cone', 'pyramid', 'tetrahedron', 'prism'];
const POLYHEDRA: Solid[] = ['cube', 'cuboid', 'pyramid', 'tetrahedron', 'prism'];
/** Things a child knows, and the solid each is shaped like. */
const THINGS: [string, Solid][] = [
  ['🎲', 'cube'],
  ['🧊', 'cube'],
  ['📦', 'cuboid'],
  ['🧱', 'cuboid'],
  ['📚', 'cuboid'],
  ['⚽', 'sphere'],
  ['🏀', 'sphere'],
  ['🌍', 'sphere'],
  ['🍊', 'sphere'],
  ['🥫', 'cylinder'],
  ['🕯️', 'cylinder'],
  ['🔋', 'cylinder'],
  ['🍦', 'cone'],
  ['🚧', 'cone'],
  ['🥳', 'cone'],
  ['⛺', 'prism'],
  ['🧀', 'prism'],
];

function solidTask(step: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const part = step - 141;
  if (part < 6 || (part >= 16 && Math.random() < 0.34)) {
    const target = pick(part < 3 ? SOLIDS.slice(0, 5) : SOLIDS);
    const others = shuffle(SOLIDS.filter((s) => s !== target)).slice(0, 5);
    const words = W.solid(target);
    return ask(W, {
      key: `find-solid:${target}:${others.join('.')}`,
      prompt: W.q('findSolid', { acc: words.acc }),
      options: shuffle([target, ...others]).map((s) => ({ id: s, geo: { kind: 'solid', solid: s } })),
      correctId: target,
      reward,
      art: { kind: 'solid', solid: target },
      what: words.rule,
      how: W.h('solidWhat'),
      fact: words.fact,
    });
  }
  if (part < 12 || (part >= 16 && Math.random() < 0.5)) {
    const [emoji, solid] = pick(THINGS);
    const others = shuffle(SOLIDS.filter((s) => s !== solid)).slice(0, 3);
    const words = W.solid(solid);
    return ask(W, {
      key: `like-solid:${emoji}`,
      prompt: W.q('likeSolid'),
      options: shuffle([solid, ...others]).map((s) => ({ id: s, geo: { kind: 'solid', solid: s }, label: W.solid(s).name })),
      correctId: solid,
      reward,
      stimulus: { emoji },
      art: { kind: 'solid', solid },
      what: words.rule,
      how: W.h('solidWhat'),
      fact: words.fact,
      cols: 2,
    });
  }
  // Flat or solid: a figure from the first blocks, or a solid.
  const flat = Math.random() < 0.5;
  const art: GeoSpec = flat ? { kind: 'shape', shape: pick(NAMED[3]) } : { kind: 'solid', solid: pick(SOLIDS) };
  return ask(W, {
    key: `flat-or-solid:${JSON.stringify(art)}`,
    prompt: W.q('flatOrSolid'),
    options: (['flat', 'solid'] as const).map((k) => ({ id: k, label: W.flatOr(k), speak: W.flatOr(k) })),
    correctId: flat ? 'flat' : 'solid',
    reward,
    stimulus: { geo: art },
    art,
    what: W.h('flatWhat'),
    how: W.h(flat ? 'shapeHow' : 'solidWhat'),
  });
}

/** How many faces, edges or vertices a solid has. */
function solidCountTask(step: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const solid = pick(step <= 164 ? POLYHEDRA.slice(0, 2) : POLYHEDRA);
  const count = (['faces', 'edges', 'vertices'] as const)[step % 3];
  const n = SOLID_FACTS[solid][count];
  const art: GeoSpec = { kind: 'solid', solid, count };
  return ask(W, {
    key: `solid-${count}:${solid}`,
    prompt: W.q(count),
    options: numberCards(n, 6, 3),
    correctId: `n${n}`,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h('solidWhat'),
    how: W.h('solidHow'),
    fact: W.solid(solid).fact,
  });
}

/** Which net folds into a cube; what a net folds into. */
function netTask(step: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  if (step <= 177 || Math.random() < 0.4) {
    const right = pick(CUBE_NETS);
    const wrong = shuffle(NOT_NETS).slice(0, 5);
    const nets = shuffle([right, ...wrong]);
    const example = pick(CUBE_NETS.filter((n) => n !== right));
    return ask(W, {
      key: `net-cube:${JSON.stringify(nets)}`,
      prompt: W.q('netCube'),
      options: nets.map((cells, i) => ({ id: `net${i}`, geo: { kind: 'net', net: 'cube', cells } })),
      correctId: `net${nets.indexOf(right)}`,
      reward,
      art: { kind: 'net', net: 'cube', cells: example },
      what: W.h('netWhat'),
      how: W.h('netHow'),
    });
  }
  const net = pick(['pyramid', 'cylinder', 'cone', 'prism', 'cube'] as const);
  const art: GeoSpec = net === 'cube' ? { kind: 'net', net: 'cube', cells: pick(CUBE_NETS) } : { kind: 'net', net };
  const kinds = ['cube', 'pyramid', 'cylinder', 'cone', 'prism'] as const;
  const solidOf: Record<(typeof kinds)[number], Solid> = { cube: 'cube', pyramid: 'pyramid', cylinder: 'cylinder', cone: 'cone', prism: 'prism' };
  return ask(W, {
    key: `net-what:${net}`,
    prompt: W.q('netWhat'),
    options: kinds.map((k) => ({ id: k, geo: { kind: 'solid', solid: solidOf[k] }, label: W.net(k) })),
    correctId: net,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h('netWhat'),
    how: W.solid(solidOf[net]).rule,
  });
}

/** A building of stacks of cubes: how many cubes; what it looks like from above. */
function cubesTask(step: number, reward: number, T: MathTexts['geometry']): TaskInstance<TemplatePayload> {
  const W = T.words;
  const rows = step <= 186 ? 2 : 3;
  const cols = step <= 186 ? 2 : 3;
  const top = step <= 186 ? 2 : 3;
  const box = step >= 189 && step <= 190;
  const h = box ? randInt(2, 3) : 0;
  const heights = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (box ? h : randInt(step >= 191 ? 0 : 1, top))));
  if (heights.flat().every((x) => x === 0)) heights[0][0] = 1;
  const art: GeoSpec = { kind: 'cubes', heights };
  if (step >= 191 && step <= 194) {
    const view = topView(heights);
    const variants = new Set<string>([view.join('.')]);
    const options: Card[] = [{ id: 'v0', shape: { cols, rows, cells: view } }];
    for (let guard = 0; options.length < 4 && guard < 60; guard += 1) {
      const cell = randInt(0, rows * cols - 1);
      const other = view.includes(cell) ? view.filter((c) => c !== cell) : [...view, cell].sort((a, b) => a - b);
      if (!other.length || variants.has(other.join('.'))) continue;
      variants.add(other.join('.'));
      options.push({ id: `v${options.length}`, shape: { cols, rows, cells: other } });
    }
    return ask(W, {
      key: `top-view:${JSON.stringify(heights)}`,
      prompt: W.q('topView'),
      options: shuffle(options),
      correctId: 'v0',
      reward,
      stimulus: { geo: art },
      art,
      what: W.h('viewWhat'),
      how: W.h('cubesHow'),
      cols: 2,
    });
  }
  const n = cubesIn(heights);
  return ask(W, {
    key: `cubes:${JSON.stringify(heights)}`,
    prompt: W.q('cubes'),
    options: numberCards(n, 6, 1),
    correctId: `n${n}`,
    reward,
    stimulus: { geo: art },
    art,
    what: W.h('cubesWhat'),
    how: W.h('cubesHow'),
  });
}

// ------------------------------------------------------------------ the path —

/** The steps a block begins on — and is introduced on. */
const BLOCKS = [21, 41, 56, 71, 91, 106, 126, 141, 161, 173, 183, 195];

/** What the game explains when the path reaches a new kind of task. */
export function geometryIntro(step: number, lang?: LangCode): string {
  const { intro, words } = mathTexts(lang).geometry;
  if (step <= FIGURE_STEPS) return intro.figures;
  const block = [...BLOCKS].reverse().find((b) => b <= step) ?? 21;
  return words.introAt(block) ?? intro.area;
}

/**
 * «Геометричний конструктор», 200 steps (`Docs/games/not_implemented/геометричний_конструктор`):
 *
 *   A   1–20   figures of pieces (two → nine, new pieces from 9): build them, count a kind of piece
 *   B  21–40   names of flat figures: find one among six, or name the one shown — turned and sized from 37
 *   C  41–55   sides and corners; right, acute and obtuse angles
 *   D  56–70   triangles by their sides and by their angles
 *   E  71–90   area: count the cells (grids 5×4 → 8×6, half cells from 84); build a pen
 *   F  91–105  a rectangle's area by its sides (rows × columns), the cells hidden from 98; L-shapes
 *   G 106–125  perimeter: walk round a figure; a rectangle by its sides; the longest and the shortest fence
 *   H 126–140  area and perimeter together: a pen with both; the same fence, which holds most
 *   I 141–160  solids: find one, what a thing is shaped like, flat or solid
 *   J 161–172  faces, edges and vertices
 *   K 173–182  nets: which folds into a cube, what a net folds into
 *   L 183–194  buildings of cubes: how many cubes (the hidden ones too), a box, the view from above
 *   M 195–200  everything together
 *
 * Every task past the figures carries a ladder drawn on its picture: what the thing is, how to count it, then the
 * right card. Recall is the shell's: the five steps behind give one task each.
 */
export function generateGeometry(config: TaskConfig): TaskInstance<TemplatePayload> {
  const T = mathTexts(config.lang).geometry;
  const step = Math.max(1, Math.min(GEOMETRY_STEPS, Math.round(config.step)));
  const reward = rewardForStep(Math.min(step, 60)) + 1;

  if (step <= FIGURE_STEPS) {
    const figure = pick(FIGURES.filter((f) => f.level === step));
    // Building is the main task; counting shapes is the lighter second look.
    return Math.random() < 0.55 ? buildTask(figure, reward, T) : countTask(figure, reward, T);
  }
  if (step <= 40) return shapeNameTask(step, reward, T);
  if (step <= 55) return countOrAngleTask(step, reward, T);
  if (step <= 70) return triangleTask(step, reward, T);
  if (step <= 90) {
    const t = (step - 71) / 19;
    const [cols, rows] = step <= 76 ? [5, 4] : step <= 82 ? [6, 5] : step <= 86 ? [7, 6] : [8, 6];
    if (step % 3 === 0) return areaBuildTask(3 + Math.round(t * 6), 6 + Math.round(t * 14), cols, rows, false, reward, T);
    return areaReadTask(3 + Math.round(t * 8), 8 + Math.round(t * 22), cols, rows, step >= 84, reward, T);
  }
  if (step <= 105) {
    if (step >= 101) return compositeTask(false, reward, T);
    return rectTask(false, step <= 94 ? 5 : step <= 97 ? 7 : 9, step >= 98, reward, T);
  }
  if (step <= 125) {
    const t = (step - 106) / 19;
    if (step <= 110) return perimeterReadTask(2 + Math.round(t * 6), 4 + Math.round(t * 10), 6, 5, reward, T);
    if (step <= 115) return Math.random() < 0.7 ? rectTask(true, 8, step >= 113, reward, T) : compositeTask(true, reward, T);
    return fenceTask(4 + Math.round(t * 4), 6 + Math.round(t * 6), step <= 120, reward, T);
  }
  if (step <= 140) {
    if (step <= 132) return areaBuildTask(4, 16, 7, 6, true, reward, T);
    return sameFenceTask(reward, T);
  }
  if (step <= 160) return solidTask(step, reward, T);
  if (step <= 172) return solidCountTask(step, reward, T);
  if (step <= 182) return netTask(step, reward, T);
  if (step <= 194) return cubesTask(step, reward, T);
  // M: everything together — a step of every block, the far end of each.
  return generateGeometry({ ...config, step: pick([20, 40, 55, 70, 90, 105, 125, 140, 160, 172, 182, 194]) });
}
