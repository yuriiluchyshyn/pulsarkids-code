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
  public static final String ACCOUNTS = "accounts";
  public static final String BLOCKED = "blocked";
  public static final String AMOUNT = "amount";
  public static final String AT = "at";
  public static final String NEXT = "next";
  public static final String AVAILABILITY = "availability";
  public static final String BODY = "body";
  public static final String CAMPAIGN = "campaign";
  /** When a Family began (ISO). */
  public static final String STARTED_AT = "startedAt";
  public static final String CHILDREN = "children";
  public static final String CHILD_ID = "childId";
  /** The demo's child session (`DemoController`). */
  public static final String CHILD_TOKEN = "childToken";
  public static final String CODE = "code";
  public static final String COUNTRIES = "countries";
  public static final String COUNTRY = "country";
  public static final String CREATED = "created";
  public static final String CREATED_AT = "createdAt";
  public static final String CURRENCY = "currency";
  public static final String DATA = "data";
  public static final String DAY_KEY = "dayKey";
  public static final String DEMO_MINUTES = "demoMinutes";
  public static final String DETAIL = "detail";
  public static final String DEVICE = "device";
  public static final String DONE = "done";
  public static final String EMAIL = "email";
  public static final String ENABLED = "enabled";
  public static final String ERROR = "error";
  public static final String EVENT = "event";
  public static final String FACTS = "facts";
  public static final String FEATURES = "features";
  public static final String FILE = "file";
  public static final String FILES = "files";
  public static final String FINISH = "finish";
  public static final String FOUND = "found";
  public static final String GALAXIES = "galaxies";
  public static final String GAME = "game";
  public static final String GAMES = "games";
  /** Of a plan's `games`: how many it opens, how many there are, the subjects of those it opens. */
  public static final String OPEN_COUNT = "open";
  public static final String ID = "id";
  public static final String ITEMS = "items";
  public static final String KEY = "key";
  public static final String KEYS = "keys";
  public static final String KEY_HINT = "keyHint";
  public static final String KIND = "kind";
  public static final String LANG = "lang";
  public static final String LANGS = "langs";
  public static final String LAST_SESSION_ENDED_AT = "lastSessionEndedAt";
  public static final String LINK = "link";
  public static final String LOCAL = "local";
  public static final String MESSAGE = "message";
  public static final String MINUTES_USED_TODAY = "minutesUsedToday";
  public static final String MISSING = "missing";
  public static final String MODE = "mode";
  public static final String NAME = "name";
  public static final String NOTE = "note";
  public static final String OK = "ok";
  public static final String PAID = "paid";
  public static final String PAID_MODE = "paidMode";
  public static final String PART = "part";
  public static final String PERIOD = "period";
  public static final String PIN = "pin";
  public static final String PLAN = "plan";
  public static final String PLANS = "plans";
  public static final String PROGRESS = "progress";
  public static final String READABLE = "readable";
  public static final String FOUNDER = "founder";
  public static final String REGIONS = "regions";
  public static final String REPLY = "reply";
  public static final String RESTED_MS = "restedMs";
  public static final String SCOPE = "scope";
  public static final String SESSION = "session";
  public static final String SESSION_ELAPSED_MS = "sessionElapsedMs";
  public static final String SESSION_ID = "sessionId";
  public static final String SITE = "site";
  public static final String SIZE = "size";
  public static final String SOURCE = "source";
  /** Whether an address left for the worksheets also gets the news (`SheetLeadService`); absent — yes. */
  public static final String NEWS = "news";
  /** The site page a worksheet address was left on, and the list of those addresses. */
  public static final String PAGE = "page";
  public static final String STATE = "state";
  public static final String STATUS = "status";
  /** `account_exists` of a demo: the account signs in by Auth0's one-time code by email only (no password, no Google). */
  public static final String BY_CODE = "byCode";
  /** The parents' login query that opens Auth0's one-time code by email (`@pulsar/platform` `OTP_PARAM`). */
  public static final String OTP = "otp";
  public static final String TIME_CONTROL = "timeControl";
  public static final String TOKEN = "token";
  public static final String TRAP = "trap";
  public static final String TYPE = "type";
  public static final String TZ_OFFSET_MIN = "tz_offset_min";
  public static final String UPDATED_AT = "updatedAt";
  public static final String VERSION = "version";
  public static final String BUILT_AT = "builtAt";
  public static final String USER = "user";
  public static final String USER_AGENT = "userAgent";
  public static final String VISIT = "visit";
  public static final String VISITS = "visits";

  public static final String CARD_REQUIRED = "cardRequired";
  public static final String GIFTS = "gifts";
  /** The Stripe promotion code a link brought (`?offer=`), sent with the sign-in and kept on the account. */
  public static final String OFFER = "offer";
  public static final String UNTIL = "until";

  // Stripe's two sides (the sandbox and real money), as the admin panel sees them.
  public static final String MODES = "modes";
  // The showcase: its theme, its ticker, what each period of Family offers, and the campaigns that switch them by time.
  public static final String SHOWCASE = "showcase";
  public static final String TICKER = "ticker";
  public static final String DISCOUNT_PERCENT = "discountPercent";
  public static final String MONTH = "month";
  public static final String YEAR = "year";
  public static final String STOREFRONT = "storefront";
  public static final String TIER = "tier";
  public static final String TITLE = "title";
}
