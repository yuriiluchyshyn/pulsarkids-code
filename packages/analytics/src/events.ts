/**
 * Every event the site and the game count, and every detail one may carry.
 * The API forwards the game's events to Google Analytics only when both the
 * name and each detail are on these lists — its own copy is
 * `api/…/model/AnalyticsEvent.java` and `AnalyticsParam.java`; a new event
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
  /** Any link or button on the site was pressed (`label`, `target`, `section`). */
  SiteClick: 'site_click',
  /** The site's page was scrolled past 25, 50, 75 or 90 % (`percent`), once each a page. */
  ScrollDepth: 'scroll_depth',
  /** A part of the site's page (`section`: about, games, faq…) was on screen, once a page. */
  SectionView: 'section_view',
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
  /** A parent account was made just now (`method`: auth0, email) — not a sign-in to one that was there. */
  SignUp: 'sign_up',
  /** A parent added a child (`children` — how many there are now). */
  ChildCreated: 'child_created',
  /** The child's wizard opened (`reason`: auto — by itself at a sign-in, link — the activation letter's link, add — «Додати дитину»). */
  ChildWizardOpen: 'child_wizard_open',
  /** The child's wizard reached a step (`step`: 2, 3, done). */
  ChildWizardStep: 'child_wizard_step',
  /** «Налаштувати пізніше» on a step of the child's wizard (`step`: 1, 2, 3). */
  ChildWizardLater: 'child_wizard_later',
  /** A child's first game was started for them (`game`; `via`: wizard — «Почати першу гру», email — the activation letter). */
  FirstGameLaunch: 'first_game_launch',
  /** A child finished their very first task (`game`). */
  FirstTask: 'first_task',
  /** The day's limit of play ran out (`plan`), once a day a child. */
  DailyLimitReached: 'daily_limit_reached',
  /** The plans were shown to a parent (`reason`: upgrade, offer, reminder, change). */
  PaywallView: 'paywall_view',
  /** A parent chose a plan (`plan`: basic, family; `period`). */
  PlanChoose: 'plan_choose',
  /** Stripe's payment form was opened for Family (`plan`, `period`, `currency`, `value`). */
  BeginCheckout: 'begin_checkout',
  /** Where this session came from (`source`, `medium`, `campaign`) — GA4's own event that sets a session's source. */
  CampaignDetails: 'campaign_details',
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
  /** What a pressed link or button says (its text, cut short) — never what a visitor typed. */
  Label: 'label',
  /** Where a pressed link leads: a path on the site, or another site's host. */
  Target: 'target',
  /** The part of the site's page an event happened in (`about`, `games`, `faq`, `header`…). */
  Section: 'section',
  /** How far the page was scrolled, in %. */
  Percent: 'percent',
  /** How a parent account was made: `auth0`, `email`. */
  Method: 'method',
  /** How many children the account has now. */
  Children: 'children',
  /** A step of the child's wizard: 1, 2, 3, `done`. */
  Step: 'step',
  /** A plan's kind: `basic`, `family`. */
  Plan: 'plan',
  /** A plan's period: `month`, `year`. */
  Period: 'period',
  /** Why the plans were opened. */
  Reason: 'reason',
  /** A price's currency (ISO, upper case). */
  Currency: 'currency',
  /** A price, in whole units (49.99). */
  Value: 'value',
  /** A campaign's labels: `utm_source` (or the owner's link code), `utm_medium` (`link` for an owner's link), `utm_campaign`. */
  Source: 'source',
  Medium: 'medium',
  Campaign: 'campaign',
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
