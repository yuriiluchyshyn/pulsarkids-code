/**
 * Every event the site and the game count, and every detail one may carry.
 * The API forwards the game's events to Google Analytics only when both the
 * name and each detail are on these lists — its own copy is
 * `backend/…/model/AnalyticsEvent.java` and `AnalyticsParam.java`; a new event
 * or detail is added in both places.
 *
 * Nothing here may name a person: no names, nicknames, e-mail addresses or ids
 * of an account or a child — only what was opened and chosen.
 */
export const AnalyticsEvent = {
  /** The public site was opened (once a page). */
  SiteVisit: 'site_visit',
  /** A button on the site that opens the trial game was pressed. */
  TrialClick: 'trial_click',
  /** A sheet was sent to the printer from the site. */
  SheetPrint: 'sheet_print',
  /** The trial game began (`/try`). */
  TrialStart: 'trial_start',
  /** The trial game's one level was played to the end. */
  TrialEnd: 'trial_end',
  /** «Create an account» was pressed at the end of the trial game. */
  TrialSignup: 'trial_signup',
  /** A parent opened the parents' cabinet. */
  ParentOpen: 'parent_open',
  /** A child, signed in, opened their game (the hub). */
  ChildOpen: 'child_open',
  /** A galaxy was chosen in the hub. */
  GalaxySelect: 'galaxy_select',
  /** A game was opened. */
  GameSelect: 'game_select',
  /** «Мій світ» — the planets to build on — was opened. */
  WorldOpen: 'world_open',
  /** A screen of the game was opened (its path, ids cut out). */
  PageView: 'page_view',
} as const;

export type AnalyticsEventName = (typeof AnalyticsEvent)[keyof typeof AnalyticsEvent];

export const AnalyticsParam = {
  /** The screen's language. */
  Lang: 'lang',
  /** Which part of the game: `kid`, `parent`, `dev`. */
  Portal: 'portal',
  /** `1` while the trial game is played. */
  Trial: 'trial',
  /** How the trial game was reached: `link`, `site`, `page`, `sheet`. */
  Via: 'via',
  /** The code of the owner's link that led here. */
  Link: 'link',
  /** A galaxy's id (`math`). */
  Galaxy: 'galaxy',
  /** A game's id (`math:add`). */
  Game: 'game',
  /** The path of a screen, with no query (`/play/math/add`). */
  PagePath: 'page_path',
} as const;

export type AnalyticsParamName = (typeof AnalyticsParam)[keyof typeof AnalyticsParam];

export type AnalyticsParams = Partial<Record<AnalyticsParamName, string | number>>;

const EVENT_NAMES = new Set<string>(Object.values(AnalyticsEvent));
const PARAM_NAMES = new Set<string>(Object.values(AnalyticsParam));

export const isAnalyticsEvent = (name: string): name is AnalyticsEventName => EVENT_NAMES.has(name);
export const isAnalyticsParam = (name: string): name is AnalyticsParamName => PARAM_NAMES.has(name);

/** The longest value a detail keeps (Google Analytics' own limit). */
export const MAX_PARAM_LENGTH = 100;

/** Only the details on the list, each a short string or a number; empty ones dropped. */
export function cleanParams(params: Record<string, unknown>): AnalyticsParams {
  const clean: AnalyticsParams = {};
  for (const [name, value] of Object.entries(params)) {
    if (!isAnalyticsParam(name)) continue;
    if (typeof value === 'number' && Number.isFinite(value)) clean[name] = value;
    else if (typeof value === 'string' && value !== '') clean[name] = value.slice(0, MAX_PARAM_LENGTH);
  }
  return clean;
}
