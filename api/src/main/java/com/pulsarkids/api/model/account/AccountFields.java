package com.pulsarkids.api.model.account;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The JSON fields and query parameters of accounts: sign-in, the account, its settings and its erasure. Like `model/Fields` (which keeps the names several domains share), they are the contract with the
 * clients: the value of a constant never changes, whatever the constant is called.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class AccountFields {
  public static final String ACTIVE_CHILD_ID = "activeChildId";
  public static final String LIMITS = "limits";
  public static final String LIMIT = "limit";
  public static final String ARTIFACTS = "artifacts";
  public static final String AVAILABLE = "available";
  public static final String BILLING = "billing";
  public static final String BIRTH_MONTH = "birthMonth";
  public static final String BIRTH_YEAR = "birthYear";
  public static final String CELEBRATION = "celebration";
  public static final String CHARGING_SUBSCRIPTIONS = "chargingSubscriptions";
  public static final String PARENT_COUNTRY = "parentCountry";
  /** The account's address is proved (`Parent.confirmedAt`); false — a demo. */
  public static final String CONFIRMED = "confirmed";
  /** Until when a demo not yet confirmed has every game (`Defaults.DEMO_FULL_GAMES_DAYS`); null — it has the free plan's. */
  public static final String DEMO_FULL_GAMES_UNTIL = "demoFullGamesUntil";
  public static final String CHOICES_GRID_SIZE = "choicesGridSize";
  public static final String CLOUD_TTS = "cloudTts";
  public static final String COMPANION_SPEED = "companionSpeed";
  public static final String COOLDOWN_MINUTES = "cooldownMinutes";
  public static final String COOLDOWN_UNTIL = "cooldownUntil";
  public static final String CREATE = "create";
  /** When the account's address was proved; null — a demo not confirmed yet. */
  public static final String CONFIRMED_AT = "confirmedAt";
  /** An unconfirmed demo: when it is deleted if nobody comes back (`DemoService.endsAt`). */
  public static final String DEMO_ENDS_AT = "demoEndsAt";
  /** An unconfirmed demo: the end of its every-game week, past or not (`PlanAllowanceService.demoWeekEnd`). */
  public static final String DEMO_WEEK_ENDS_AT = "demoWeekEndsAt";
  public static final String CURRENCY_CHOSEN = "currencyChosen";
  public static final String DAYS = "days";
  public static final String DEMO_MINUTES_DEFAULT = "demoMinutesDefault";
  public static final String DEMO_MINUTES_MAX = "demoMinutesMax";
  public static final String DEMO_MINUTES_MIN = "demoMinutesMin";
  public static final String DISABLED = "disabled";
  public static final String DUPLICATE_MAILBOX = "duplicateMailbox";
  public static final String EMAIL_VERIFIED = "email_verified";
  /** The ID token's claim of the language the parent signed up in (`scripts/auth0/actions/remember-lang.js`). */
  public static final String LANG_CLAIM = "https://pulsarkids.com/lang";
  public static final String FUN_FACTS = "funFacts";
  public static final String GAME_LANG = "gameLang";
  public static final String GAME_MODE = "gameMode";
  public static final String GENDER = "gender";
  public static final String HIDDEN_GAMES = "hiddenGames";
  public static final String HINTS_SURFACED = "hintsSurfaced";
  public static final String JOURNALS = "journals";
  public static final String ID_TOKEN = "idToken";
  /** The Auth0 access token the browser holds — asks Auth0 whether the address is confirmed by now. */
  public static final String ACCESS_TOKEN = "accessToken";
  public static final String LAST_PLAYED_AT = "lastPlayedAt";
  public static final String LAST_SEEN_AT = "lastSeenAt";
  public static final String LETTERS = "letters";
  public static final String LINKS = "links";
  public static final String MAX_DAILY_MINUTES = "maxDailyMinutes";
  public static final String MEDIUM = "medium";
  public static final String MILESTONES = "milestones";
  public static final String MIN_TASKS_PER_LEVEL = "minTasksPerLevel";
  public static final String NICK = "nick";
  public static final String NICKNAME = "nickname";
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
  public static final String PARENT_ID = "parentId";
  public static final String PARENT_LANG = "parentLang";
  /** The account's «never show the first child's wizard again». */
  public static final String CHILD_WIZARD_OFF = "childWizardOff";
  public static final String PLAN_OFFER_OFF = "planOfferOff";
  /** How many times the parent has signed in (`wk_parents.logins`) — the cabinet's windows wait for the second. */
  public static final String LOGINS = "logins";
  public static final String PASSWORD = "password";
  /** A profile has a PIN (the PIN itself is never sent). */
  public static final String HAS_PIN = "hasPin";
  /** The parent takes the PIN off. */
  public static final String CLEAR_PIN = "clearPin";
  public static final String PLAYED_DAY = "playedDay";
  public static final String PLAYED_TODAY_MINUTES = "playedTodayMinutes";
  public static final String PLAYING = "playing";
  public static final String PROFILE = "profile";
  public static final String PAID_SINCE = "paidSince";
  public static final String REWARD = "reward";
  public static final String SCREEN_TIME = "screenTime";
  public static final String SESSION_DURATION_MINUTES = "sessionDurationMinutes";
  public static final String SESSION_STARTED_AT = "sessionStartedAt";
  public static final String SETTINGS = "settings";
  public static final String SHOW_TEXT = "showText";
  public static final String SIGNUP = "signup";
  public static final String SITE_BUILD = "siteBuild";
  public static final String SOUND_ON = "soundOn";
  /** The sign-up's answer about tips and offers: false — «don't want letters» ticked; missing — the form had no tick. */
  public static final String MAIL_OFFERS = "mailOffers";
  /** The Meta pixel's browser and click ids (`_fbp`, `_fbc` cookies of the site), sent with a parent's sign-in: `{ fbp?, fbc? }`. */
  public static final String META = "meta";
  public static final String SPEECH_ENABLED = "speechEnabled";
  public static final String SPEECH_KEY_ID = "speechKeyId";
  public static final String SPEECH_OFF = "speechOff";
  public static final String SUGGESTION = "suggestion";
  public static final String SUGGESTION_EXISTS = "suggestionExists";
  /** The login's answer: the address was proved by the code, and a password is still to be set on Auth0's sign-up. */
  public static final String NEEDS_PASSWORD = "needsPassword";
  /** The proof of the code that goes with it, brought back with the password user's ID token (`core/account/CodeProofs`). */
  public static final String PROOF = "proof";
  /** The subject of an Auth0 ID token: the user id, `auth0|…` (password), `email|…` (code by email), `google-oauth2|…`. */
  public static final String SUB = "sub";
  public static final String TASKS_COMPLETED = "tasksCompleted";
  public static final String THEME_ID = "themeId";
  public static final String TREASURES = "treasures";
  public static final String TRIAL_SPEECH = "trialSpeech";
  public static final String TTS_BUTTONS = "ttsButtons";
  public static final String VOICE = "voice";
  public static final String VOICE_LANG = "voiceLang";
  public static final String VOICE_ON = "voiceOn";
  public static final String GIFT_MONTHS = "giftMonths";
  public static final String AUTH0 = "auth0";
  public static final String BREVO = "brevo";
  public static final String TIMELINE = "timeline";
  public static final String STRIPE = "stripe";
  public static final String STRIPE_MODE = "stripeMode";
  public static final String TOLD = "told";
}
