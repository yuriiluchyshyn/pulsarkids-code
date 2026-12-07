package com.pulsarkids.api.model;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The names of the fields in the JSON the API reads and writes, and of its
 * query parameters. They are the contract with the clients
 * (`game/src/core/account/api/client.ts`, the site's scripts): the value of a
 * constant never changes, whatever the constant is called.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Fields {
  public static final String A = "a";
  public static final String ABCDEFGHJKMNPQRSTUVWXYZ23456789 = "abcdefghjkmnpqrstuvwxyz23456789";
  public static final String ACCESS = "access";
  public static final String ACCOUNT = "account";
  public static final String ACCOUNTS = "accounts";
  public static final String ACCOUNT_IDS = "accountIds";
  public static final String ACTIVE_CHILD_ID = "activeChildId";
  public static final String ADD = "add";
  public static final String ADDRESS = "address";
  public static final String BLOCKED = "blocked";
  public static final String LIMITS = "limits";
  public static final String OPEN_CLOCK = "openClock";
  public static final String PROFILES = "profiles";
  public static final String LIMIT = "limit";
  public static final String AMOUNT = "amount";
  public static final String AT = "at";
  public static final String SEEN = "seen";
  public static final String STOREFRONTS = "storefronts";
  public static final String MEMBERS = "members";
  public static final String NEWCOMERS = "newcomers";
  public static final String PAYMENTS = "payments";
  public static final String NEXT = "next";
  public static final String FULL = "full";
  public static final String DISCOUNT_UNTIL = "discountUntil";
  public static final String DISCOUNT_FOREVER = "discountForever";
  public static final String ARTIFACTS = "artifacts";
  public static final String AUDIENCE = "audience";
  public static final String AUDIO = "audio";
  public static final String AVAILABILITY = "availability";
  public static final String AVAILABLE = "available";
  public static final String B = "b";
  public static final String BADGE = "badge";
  public static final String BEFORE = "before";
  public static final String BILLING = "billing";
  public static final String BIRTH_MONTH = "birthMonth";
  public static final String BIRTH_YEAR = "birthYear";
  public static final String BODY = "body";
  public static final String CAMPAIGN = "campaign";
  public static final String CANCEL = "cancel";
  /** Why a family cancels (`CancelReason`), and what they wrote. */
  public static final String QUIET_SECONDS = "quietSeconds";
  public static final String REASON = "reason";
  public static final String COMMENT = "comment";
  /** The discount offered to stay (`retention_coupon_<period>` of the paid plan), and whether it was taken. */
  public static final String RETENTION = "retention";
  public static final String RETENTION_TAKEN = "retentionTaken";
  /** After a cancelled Family: `free` — Basic begins; `none` — no plan, and the children are deleted. */
  public static final String THEN = "then";
  /** A Family set to end with its period: what comes after it (`free` / `none`). */
  public static final String AFTER_CANCEL = "afterCancel";
  /** The ids of the children deleted when a Family set to end on its way to Basic ends. */
  public static final String CHANGE = "change";
  public static final String CHILDREN_TO_REMOVE = "childrenToRemove";
  /** When a Family began (ISO). */
  public static final String STARTED_AT = "startedAt";
  /** The last moment of the right of withdrawal from a Family (ISO); null — none. */
  public static final String WITHDRAW_UNTIL = "withdrawUntil";
  /** A paid Family's discount now, and the day its full price comes back (ISO; null — the discount lasts). */
  public static final String DISCOUNT = "discount";
  public static final String FULL_FROM = "fullFrom";
  public static final String REFUNDED = "refunded";
  public static final String CANCEL_AT_PERIOD_END = "cancelAtPeriodEnd";
  public static final String CELEBRATION = "celebration";
  public static final String CH = "ch";
  public static final String CHARGING_SUBSCRIPTIONS = "chargingSubscriptions";
  public static final String CARD = "card";
  public static final String CARDS = "cards";
  public static final String CHARGED = "charged";
  public static final String CHILDREN = "children";
  public static final String CHILDREN_AFTER = "childrenAfter";
  public static final String CHILD_ID = "childId";
  public static final String PARENT_COUNTRY = "parentCountry";
  /** The account's address is proved (`Parent.confirmedAt`); false — a demo. */
  public static final String CONFIRMED = "confirmed";
  /** Until when a demo not yet confirmed has every game (`Defaults.DEMO_FULL_GAMES_DAYS`); null — it has the free plan's. */
  public static final String DEMO_FULL_GAMES_UNTIL = "demoFullGamesUntil";
  /** The demo's child session (`DemoController`). */
  public static final String CHILD_TOKEN = "childToken";
  public static final String TRANSCRIPT = "transcript";
  public static final String SYLLABLES = "syllables";
  public static final String STAGE = "stage";
  public static final String SEGMENTS = "segments";
  public static final String HEARD = "heard";
  public static final String CORRECT = "correct";
  public static final String ACCEPTED = "accepted";
  public static final String CHOICE = "choice";
  public static final String CHILD_PROFILE_ID = "child_profile_id";
  public static final String CHOICES_GRID_SIZE = "choicesGridSize";
  public static final String CITY = "city";
  public static final String CLIENT = "client";
  public static final String CLIENT_SECRET = "clientSecret";
  public static final String CLOSED = "closed";
  public static final String CLOUD_TTS = "cloudTts";
  public static final String CODE = "code";
  public static final String COMPANION_SPEED = "companionSpeed";
  public static final String CONFIGURED = "configured";
  public static final String COOLDOWN_MINUTES = "cooldownMinutes";
  public static final String COOLDOWN_REMAINING_SECONDS = "cooldown_remaining_seconds";
  public static final String COOLDOWN_UNTIL = "cooldownUntil";
  public static final String COUNTRIES = "countries";
  public static final String COUNTRY = "country";
  public static final String CREATE = "create";
  public static final String CREATED = "created";
  public static final String CREATED_AT = "createdAt";
  /** When the account's address was proved; null — a demo not confirmed yet. */
  public static final String CONFIRMED_AT = "confirmedAt";
  public static final String CTA = "cta";
  public static final String CTA_AT = "ctaAt";
  public static final String CURRENCY = "currency";
  public static final String CURRENCY_CHOSEN = "currencyChosen";
  public static final String D = "d";
  public static final String DAILY_REMAINING_SECONDS = "daily_remaining_seconds";
  public static final String DATA = "data";
  public static final String DAYS = "days";
  public static final String DAY_KEY = "dayKey";
  public static final String DEMOS = "demos";
  public static final String DEMO_MINUTES = "demoMinutes";
  public static final String DEMO_MINUTES_DEFAULT = "demoMinutesDefault";
  public static final String DEMO_MINUTES_MAX = "demoMinutesMax";
  public static final String DEMO_MINUTES_MIN = "demoMinutesMin";
  public static final String DEPLETED = "depleted";
  public static final String DETAIL = "detail";
  public static final String DEVICE = "device";
  public static final String DISABLED = "disabled";
  public static final String DONE = "done";
  public static final String DUPLICATE_MAILBOX = "duplicateMailbox";
  public static final String E = "e";
  public static final String EMAIL = "email";
  public static final String EMAIL_VERIFIED = "email_verified";
  /** The ID token's claim of the language the parent signed up in (`scripts/auth0/actions/remember-lang.js`). */
  public static final String LANG_CLAIM = "https://pulsarkids.com/lang";
  public static final String ENABLED = "enabled";
  public static final String ENCRYPTED_KEY = "encryptedKey";
  public static final String END = "end";
  public static final String ERROR = "error";
  public static final String EVENT = "event";
  public static final String EVENTS = "events";
  public static final String EXPECTED = "expected";
  public static final String EXPIRED = "expired";
  public static final String EXPIRED_AT = "expiredAt";
  public static final String EXTRA_CHILD = "extraChild";
  public static final String F = "f";
  public static final String FACTS = "facts";
  public static final String INTRO = "intro";
  public static final String PERCENT = "percent";
  public static final String MONTHS = "months";
  public static final String FALLBACK = "fallback";
  public static final String FEATURES = "features";
  public static final String FILE = "file";
  public static final String FILES = "files";
  public static final String FILES_WAITING = "filesWaiting";
  public static final String FINISH = "finish";
  public static final String FOUND = "found";
  public static final String FUN_FACTS = "funFacts";
  public static final String G = "g";
  public static final String GALAXIES = "galaxies";
  public static final String GAME = "game";
  public static final String GAMES = "games";
  /** Of a plan's `games`: how many it opens, how many there are, the subjects of those it opens. */
  public static final String OPEN_COUNT = "open";
  public static final String ALL_COUNT = "all";
  public static final String TOPICS = "topics";
  public static final String GAME_LANG = "gameLang";
  public static final String GAME_MODE = "gameMode";
  public static final String GENDER = "gender";
  public static final String GIFT = "gift";
  public static final String GIFT_CODE = "giftCode";
  public static final String H = "h";
  public static final String HIDDEN_GAMES = "hiddenGames";
  public static final String HINTS_SURFACED = "hintsSurfaced";
  public static final String I = "i";
  public static final String ID = "id";
  public static final String IS_DEFAULT = "isDefault";
  public static final String INVOICES = "invoices";
  public static final String JOURNALS = "journals";
  public static final String HOSTED_URL = "hostedUrl";
  public static final String PDF_URL = "pdfUrl";
  public static final String NUMBER = "number";
  public static final String BRAND = "brand";
  public static final String LAST4 = "last4";
  public static final String LINE1 = "line1";
  public static final String LINE2 = "line2";
  public static final String EXP_MONTH = "expMonth";
  public static final String EXP_YEAR = "expYear";
  public static final String FLOW = "flow";
  public static final String IDENTIFIER = "identifier";
  public static final String ID_TOKEN = "idToken";
  /** The Auth0 access token the browser holds — asks Auth0 whether the address is confirmed by now. */
  public static final String ACCESS_TOKEN = "accessToken";
  public static final String IN_COOLDOWN = "in_cooldown";
  public static final String IS_GLOBAL = "isGlobal";
  public static final String ITEMS = "items";
  public static final String K = "k";
  public static final String KEY = "key";
  public static final String KEYS = "keys";
  public static final String KEY_HINT = "keyHint";
  public static final String KEY_ID = "keyId";
  public static final String KH = "kh";
  public static final String KIND = "kind";
  public static final String L = "l";
  public static final String LABEL = "label";
  public static final String LANG = "lang";
  public static final String LANGS = "langs";
  public static final String LANG_RULES = "langRules";
  public static final String LAST_PLAYED_AT = "lastPlayedAt";
  public static final String LAST_SEEN_AT = "lastSeenAt";
  public static final String LAST_SESSION_ENDED_AT = "lastSessionEndedAt";
  public static final String LAST_VISIT_AT = "lastVisitAt";
  public static final String LETTERS = "letters";
  public static final String LINK = "link";
  public static final String LINKS = "links";
  public static final String LINK_NAME = "linkName";
  public static final String LOCAL = "local";
  public static final String M = "m";
  public static final String MAILED = "mailed";
  public static final String MAILED_AT = "mailedAt";
  public static final String MAIL_ERROR = "mailError";
  public static final String MAIL_READY = "mailReady";
  public static final String MAX_DAILY_MINUTES = "maxDailyMinutes";
  public static final String MEDIUM = "medium";
  public static final String MESSAGE = "message";
  public static final String MILESTONES = "milestones";
  public static final String MINUTES_USED_TODAY = "minutesUsedToday";
  public static final String MIN_TASKS_PER_LEVEL = "minTasksPerLevel";
  public static final String MISSING = "missing";
  public static final String MODE = "mode";
  public static final String MUST_CHOOSE = "mustChoose";
  public static final String N = "n";
  public static final String NAME = "name";
  public static final String PARAMS = "params";
  public static final String NICK = "nick";
  public static final String NEXT_CHARGE = "nextCharge";
  public static final String NICKNAME = "nickname";
  public static final String NOTE = "note";
  public static final String O = "o";
  public static final String OK = "ok";
  /** Deleting an account step by step (`/api/admin/erasure`, `AccountErasureService`). */
  public static final String STEP = "step";
  public static final String STEPS = "steps";
  public static final String COUNT = "count";
  public static final String FORCE = "force";
  /** The account is gone: the last step was taken. */
  public static final String GONE = "gone";
  /** Weeks of digests an account was sent. */
  public static final String DIGESTS = "digests";
  public static final String ONLINE = "online";
  public static final String OPENS = "opens";
  public static final String P = "p";
  public static final String PAID = "paid";
  public static final String PAID_MODE = "paidMode";
  public static final String PARENT_ID = "parentId";
  public static final String PARENT_LANG = "parentLang";
  /** The account's «never show the first child's wizard again». */
  public static final String CHILD_WIZARD_OFF = "childWizardOff";
  public static final String PLAN_NAME = "planName";
  public static final String PLAN_OFFER_OFF = "planOfferOff";
  /** How many times the parent has signed in (`wk_parents.logins`) — the cabinet's windows wait for the second. */
  public static final String LOGINS = "logins";
  public static final String PART = "part";
  public static final String PASSWORD = "password";
  public static final String PERIOD = "period";
  public static final String PERIOD_END = "periodEnd";
  public static final String PIN = "pin";
  public static final String PLAYERS = "players";
  /** A profile has a PIN (the PIN itself is never sent). */
  public static final String HAS_PIN = "hasPin";
  /** The parent takes the PIN off. */
  public static final String CLEAR_PIN = "clearPin";
  public static final String PLAN = "plan";
  public static final String POSTAL_CODE = "postalCode";
  public static final String PLANS = "plans";
  public static final String PLAN_ID = "planId";
  public static final String PLAYED_DAY = "playedDay";
  public static final String PLAYED_TODAY_MINUTES = "playedTodayMinutes";
  public static final String PLAYING = "playing";
  public static final String PRICES = "prices";
  public static final String PRORATION_DATE = "prorationDate";
  public static final String PROFILE = "profile";
  public static final String PROGRESS = "progress";
  public static final String PROMO = "promo";
  /** A season's start discount: the everyday one's per cent — the lowest price of the 30 days before (EU Omnibus). */
  public static final String PRIOR_PERCENT = "priorPercent";
  public static final String PUBLISHABLE_KEY = "publishableKey";
  public static final String R = "r";
  public static final String READABLE = "readable";
  public static final String RECEIVED = "received";
  public static final String TERMS = "terms";
  public static final String CONSENT = "consent";
  public static final String PAID_SINCE = "paidSince";
  public static final String FOUNDER = "founder";
  public static final String RECORDED = "recorded";
  public static final String REFERRER = "referrer";
  public static final String REGION = "region";
  public static final String REGIONS = "regions";
  public static final String REMAINING_TIME_SECONDS = "remaining_time_seconds";
  public static final String REPLIES = "replies";
  public static final String REPLY = "reply";
  public static final String RESEND = "resend";
  public static final String RESTED_MS = "restedMs";
  public static final String RETURN_URL = "returnUrl";
  public static final String REWARD = "reward";
  public static final String S = "s";
  public static final String SCOPE = "scope";
  public static final String SCREEN_TIME = "screenTime";
  public static final String SCREEN_TIME_REPORT = "screen_time";
  public static final String SERVER_TIME = "server_time";
  public static final String SESSION = "session";
  public static final String SESSION_DURATION_MINUTES = "sessionDurationMinutes";
  public static final String SESSION_ELAPSED_MS = "sessionElapsedMs";
  public static final String SESSION_ID = "sessionId";
  public static final String SESSION_REMAINING_SECONDS = "session_remaining_seconds";
  public static final String SESSION_STARTED_AT = "sessionStartedAt";
  public static final String SETTINGS = "settings";
  public static final String SH = "sh";
  public static final String SHCH = "shch";
  public static final String SHOW_TEXT = "showText";
  public static final String SIGNUP = "signup";
  public static final String SITE = "site";
  public static final String SITE_BUILD = "siteBuild";
  public static final String SIZE = "size";
  public static final String SOUND_ON = "soundOn";
  public static final String SOURCE = "source";
  /** The sign-up's answer about tips and offers: false — «don't want letters» ticked; missing — the form had no tick. */
  public static final String MAIL_OFFERS = "mailOffers";
  /** The Meta pixel's browser and click ids (`_fbp`, `_fbc` cookies of the site), sent with a parent's sign-in: `{ fbp?, fbc? }`. */
  public static final String META = "meta";
  /** The site page a worksheet address was left on, and the list of those addresses. */
  public static final String PAGE = "page";
  public static final String LEADS = "leads";
  public static final String FBP = "fbp";
  public static final String FBC = "fbc";
  public static final String SPEECH_ENABLED = "speechEnabled";
  public static final String SPEECH_KEY_ID = "speechKeyId";
  public static final String SPEECH_OFF = "speechOff";
  public static final String STATE = "state";
  public static final String STATUS = "status";
  public static final String SUGGESTION = "suggestion";
  public static final String SUGGESTION_EXISTS = "suggestionExists";
  /** `account_exists` of a demo: the account signs in by Auth0's one-time code by email only (no password, no Google). */
  public static final String BY_CODE = "byCode";
  /** The login's answer: the address was proved by the code, and a password is still to be set on Auth0's sign-up. */
  public static final String NEEDS_PASSWORD = "needsPassword";
  /** The proof of the code that goes with it, brought back with the password user's ID token (`core/CodeProofs`). */
  public static final String PROOF = "proof";
  /** The subject of an Auth0 ID token: the user id, `auth0|…` (password), `email|…` (code by email), `google-oauth2|…`. */
  public static final String SUB = "sub";
  /** The parents' login query that opens Auth0's one-time code by email (`@pulsar/platform` `OTP_PARAM`). */
  public static final String OTP = "otp";
  public static final String T = "t";
  public static final String TAGLINE = "tagline";
  public static final String TASKS_COMPLETED = "tasksCompleted";
  public static final String TAX_INCLUDED = "taxIncluded";
  public static final String TEST = "test";
  public static final String TEXT = "text";
  public static final String THEME_ID = "themeId";
  public static final String TIME_CONTROL = "timeControl";
  public static final String TOKEN = "token";
  public static final String TRAP = "trap";
  public static final String TREASURES = "treasures";
  public static final String TRIAL = "trial";
  public static final String TRIAL_END = "trialEnd";
  public static final String TRIAL_SPEECH = "trialSpeech";
  public static final String TRIALING = "trialing";
  public static final String TS = "ts";
  public static final String TTS_BUTTONS = "ttsButtons";
  public static final String TYPE = "type";
  public static final String TZ_OFFSET_MIN = "tz_offset_min";
  public static final String U = "u";
  public static final String UPDATED_AT = "updatedAt";
  public static final String VERSION = "version";
  public static final String URL = "url";
  public static final String USER = "user";
  public static final String USER_AGENT = "userAgent";
  public static final String V = "v";
  public static final String VIA = "via";
  public static final String VISIT = "visit";
  public static final String VISITOR = "visitor";
  public static final String VISITORS = "visitors";
  public static final String VISITS = "visits";
  public static final String VOICE = "voice";
  public static final String VOICE_LANG = "voiceLang";
  public static final String VOICE_ON = "voiceOn";
  public static final String WHERE = "where";
  public static final String Y = "y";
  public static final String YA = "ya";
  public static final String YE = "ye";
  public static final String YI = "yi";
  public static final String YO = "yo";
  public static final String YU = "yu";
  public static final String Z = "z";
  public static final String ZH = "zh";

  // The owner's offers (`/admin/offers`) and the coupons behind them.
  public static final String ACTIVE = "active";
  public static final String AMOUNT_OFF = "amountOff";
  public static final String CARD_REQUIRED = "cardRequired";
  public static final String COUPON_ID = "couponId";
  public static final String COUPON_NAME = "couponName";
  public static final String DURATION = "duration";
  public static final String DURATION_IN_MONTHS = "durationInMonths";
  public static final String EXPIRES_AT = "expiresAt";
  public static final String FULL_DISCOUNT = "fullDiscount";
  public static final String GIFT_CHILDREN = "giftChildren";
  public static final String GIFT_MONTHS = "giftMonths";
  public static final String GIFT_UNTIL = "giftUntil";
  public static final String GIFT_OVER = "giftOver";
  public static final String GIFTABLE = "giftable";
  public static final String GIFTS = "gifts";
  public static final String MAX_REDEMPTIONS = "maxRedemptions";
  public static final String OFFERS = "offers";
  /** The Stripe promotion code a link brought (`?offer=`), sent with the sign-in and kept on the account. */
  public static final String OFFER = "offer";
  public static final String PROMO_CODE = "promoCode";
  public static final String AUTH0 = "auth0";
  public static final String STRIPE_CUSTOMER_ID = "stripeCustomerId";
  public static final String PERCENT_OFF = "percentOff";
  public static final String PROMOTION_CODE_ID = "promotionCodeId";
  public static final String STRIPE = "stripe";
  public static final String TIMES_REDEEMED = "timesRedeemed";
  public static final String UNTIL = "until";

  // Stripe's two sides (the sandbox and real money), as the admin panel sees them.
  public static final String MODES = "modes";
  public static final String SECRET = "secret";
  public static final String PUBLISHABLE = "publishable";
  public static final String WEBHOOK = "webhook";
  public static final String CHARGES = "charges";
  public static final String STRIPE_MODE = "stripeMode";
  // The showcase: its theme, its ticker, what each period of Family offers, and the campaigns that switch them by time.
  public static final String SHOWCASE = "showcase";
  public static final String SITE_THEME = "siteTheme";
  public static final String THEME = "theme";
  public static final String TICKER = "ticker";
  public static final String DISCOUNT_PERCENT = "discountPercent";
  public static final String AUTO_DISCOUNT_PERCENT = "autoDiscountPercent";
  public static final String BASE = "base";
  public static final String BASIC = "basic";
  public static final String CAMPAIGNS = "campaigns";
  public static final String CAMPAIGN_ID = "campaignId";
  public static final String STARTS_AT = "startsAt";
  public static final String ENDS_AT = "endsAt";
  public static final String NOW = "now";
  public static final String MONTH = "month";
  public static final String YEAR = "year";
  public static final String STANDARD = "standard";
  public static final String CONFLICT = "conflict";
  public static final String STOREFRONT = "storefront";
  public static final String CATALOG = "catalog";
  public static final String TIER = "tier";
  public static final String CHILDREN_INCLUDED = "childrenIncluded";
  public static final String DAILY_MINUTES = "dailyMinutes";
  public static final String ON_SITE = "onSite";
  public static final String ON_PAYWALL = "onPaywall";
  public static final String FAMILY_GOALS = "familyGoals";
  public static final String CUSTOM_THEMES = "customThemes";
  public static final String START_LEVEL = "startLevel";
  public static final String RIGHTS = "rights";
  public static final String CLOSED_GAMES = "closedGames";
  public static final String GAME_ID = "gameId";
  public static final String TOLD = "told";
  public static final String CHOSEN = "chosen";
  public static final String ALLOWANCE = "allowance";
  public static final String WEEK = "week";
  public static final String AT_ONCE = "atOnce";
  public static final String FIRST_MISTAKES = "firstMistakes";
  public static final String REPEAT_MISTAKES = "repeatMistakes";
  public static final String ROWS = "rows";
  public static final String TITLE = "title";
  public static final String OFFERED = "offered";
}
