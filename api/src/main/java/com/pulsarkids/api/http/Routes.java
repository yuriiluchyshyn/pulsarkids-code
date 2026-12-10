package com.pulsarkids.api.http;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The addresses of the game's API (and the admin panel's). The clients know them by heart
 * (`game/src/core/account/api/client.ts`), so one is never renamed — a new one is added.
 * The public site's addresses are its own: `site/SiteRoutes`.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Routes {
  public static final String ADMIN_BILLING = "/api/admin/billing";
  /** The showcase: GET / PUT { base?, campaigns? }; under it `SHOWCASE_END` — a campaign ended now. */
  public static final String ADMIN_SHOWCASE = "/api/admin/showcase";
  public static final String ADMIN_PLANS = "/api/admin/plans-config";
  public static final String SHOWCASE_END = "/end";
  public static final String ADMIN_SPEECH = "/api/admin/speech";
  public static final String ADMIN_USERS = "/api/admin/users";
  /** Deleting an account step by step: GET ?id= — the steps and what each still has; POST { parentId, step, force? } — one step taken. */
  public static final String ADMIN_ERASURE = "/api/admin/erasure";
  public static final String AUTH_CHILD_LOGIN = "/api/auth/child-login";
  public static final String PLAYERS = "/players";
  public static final String AUTH_LOGIN = "/api/auth/login";
  /** A demo by the address alone, from the site (`DemoController`). */
  public static final String DEMO_START = "/api/demo/start";
  /** The «Ви почали демо» letter's button: `?token=` (`core/demo/DemoTokens`) → a redirect into the demo's parents' area. */
  public static final String DEMO_RESUME = "/api/demo/resume";
  public static final String BILLING_CHECKOUT = "/api/billing/checkout";
  /** Under `BILLING_CHECKOUT`: the consent given in its payment form. */
  public static final String CONSENT = "/consent";
  /** A code typed at the payment. */
  public static final String BILLING_PROMO = "/api/billing/promo";
  public static final String BILLING_CHOOSE = "/api/billing/choose";
  public static final String BILLING_CHILDREN = "/api/billing/children";
  public static final String BILLING_CHILDREN_PREVIEW = "/api/billing/children/preview";
  public static final String BILLING_DETAILS = "/api/billing/details";
  public static final String BILLING_CARDS = "/api/billing/cards";
  /** The billing address of the account (on its Stripe customer and its cards). */
  public static final String BILLING_ADDRESS = "/api/billing/address";
  public static final String BILLING_ME = "/api/billing/me";
  public static final String BILLING_PORTAL = "/api/billing/portal";
  public static final String BILLING_SUBSCRIPTION = "/api/billing/subscription";
  /** The discount offered to a family about to cancel, taken instead of cancelling. */
  public static final String BILLING_RETENTION = "/api/billing/retention";
  /** Withdrawal from the contract within 14 days (EU 2011/83, art. 11a). */
  public static final String BILLING_WITHDRAWAL = "/api/billing/withdrawal";
  public static final String BILLING_PLANS = "/api/billing/plans";
  public static final String BILLING_WEBHOOK = "/api/billing/webhook";
  public static final String EVENTS = "/api/events";
  /** One game of a child at a time: POST { sessionId, childId } takes or keeps it (every 20 s), `RELEASE` lets it go. */
  public static final String GAME_SESSION = "/api/game-session";
  public static final String RELEASE = "/release";
  /** «Вийти на всіх пристроях» (a parent's session): every other session of the family ends. */
  public static final String AUTH_LOGOUT_ALL = "/api/auth/logout-all";
  public static final String AUTH_LOGOUT_CHILD = "/api/auth/logout-child";
  public static final String HEALTH = "/api/health";
  /** Open to anyone: the API's version, when this build was made (in the deploy) and when it was started (`InfoController`). */
  public static final String INFO = "/api/info";
  public static final String NICKNAME = "/api/nickname";
  public static final String QUICK_ACCESS = "/api/quick-access";
  public static final String STATE = "/api/state";
  /** Under `STATE`: the account's own settings (`PUT { childWizardOff?, planOfferOff? }`). */
  public static final String PREFS = "/prefs";
  public static final String AD_CONSENT = "/ad-consent";
  public static final String TTS = "/api/tts";
  public static final String TRIAL = "/trial";
  public static final String V1_SESSION = "/api/v1/session";
  public static final String V1_SPEECH = "/api/v1/speech";
  public static final String EVALUATE_READING = "/evaluate-reading";
  public static final String HEARTBEAT = "/heartbeat";
  public static final String RESET = "/reset";
  public static final String START = "/start";
  public static final String LOCKED_GAME = "/api/child/locked-game";
  public static final String CHILD_QUALITY = "/api/child/quality";
  public static final String CHILD_FACTS = "/api/child/facts";
  public static final String PARENT_QUALITY = "/api/parent/quality";
}
