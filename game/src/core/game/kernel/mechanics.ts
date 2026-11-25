/**
 * The UI templates a game can be built on (PRD v4.0 §3.2) — the one list both
 * a game's catalog card (`mechanics`) and a task's payload (`template`) name
 * their board from. Always refer to a member (`Mechanics.DragMatch`), never to
 * its string: the string is only the wire value a CMS / database would store.
 */
export enum Mechanics {
  GridChoice = 'UI_GRID_CHOICE',
  DragMatch = 'UI_DRAG_MATCH',
  ChronoSequence = 'UI_CHRONO_SEQUENCE',
  MapPuzzle = 'UI_MAP_PUZZLE',
  BalanceScale = 'UI_BALANCE_SCALE',
  SorterBins = 'UI_SORTER_BINS',
  CashTray = 'UI_CASH_TRAY',
  Tangram = 'UI_TANGRAM',
  GridArea = 'UI_GRID_AREA',
  PiePaint = 'UI_PIE_PAINT',
  NumberMaze = 'UI_NUMBER_MAZE',
  BubblePop = 'UI_BUBBLE_POP',
  DotToDot = 'UI_DOT_TO_DOT',
  ColorMix = 'UI_COLOR_MIX',
  LetterGrid = 'UI_LETTER_GRID',
  WordSearch = 'UI_WORD_SEARCH',
  VoiceRead = 'UI_VOICE_READ',
  GlobeExplorer = 'UI_GLOBE_EXPLORER',
  StarPath = 'UI_STAR_PATH',
  /** «Склади Карту»: coloured pieces of a real map laid into their outlines. */
  MapOutlinePuzzle = 'UI_MAP_OUTLINE_PUZZLE',
  /** A picture (a portrait, an invention) cut into jigsaw pieces with real tabs, put back together. */
  TilePuzzle = 'UI_TILE_PUZZLE',
  /** «Детективна валіза»: three clues in a case, the person or the thing they point to among the answers. */
  MysteryCase = 'UI_MYSTERY_CASE',
  /** A journal game's steps (`components/journal`): note what you see — no right answer. */
  Journal = 'UI_JOURNAL',
}
