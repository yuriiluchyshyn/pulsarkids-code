package com.pulsarkids.api.model.billing;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The JSON fields and query parameters of billing: plans, prices, offers, coupons, payments and Stripe's two sides. Like `model/Fields` (which keeps the names several domains share), they are the contract with the
 * clients: the value of a constant never changes, whatever the constant is called.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BillingFields {
  public static final String ACCESS = "access";
  public static final String ACCOUNT = "account";
  public static final String ADD = "add";
  public static final String ADDRESS = "address";
  public static final String OPEN_CLOCK = "openClock";
  public static final String PROFILES = "profiles";
  public static final String PAYMENTS = "payments";
  public static final String FULL = "full";
  public static final String DISCOUNT_UNTIL = "discountUntil";
  public static final String DISCOUNT_FOREVER = "discountForever";
  public static final String BADGE = "badge";
  public static final String CANCEL = "cancel";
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
  /** The last moment of the right of withdrawal from a Family (ISO); null — none. */
  public static final String WITHDRAW_UNTIL = "withdrawUntil";
  /** A paid Family's discount now, and the day its full price comes back (ISO; null — the discount lasts). */
  public static final String DISCOUNT = "discount";
  public static final String FULL_FROM = "fullFrom";
  public static final String REFUNDED = "refunded";
  public static final String CANCEL_AT_PERIOD_END = "cancelAtPeriodEnd";
  public static final String CARD = "card";
  public static final String CARDS = "cards";
  public static final String CHARGED = "charged";
  public static final String CHILDREN_AFTER = "childrenAfter";
  public static final String CITY = "city";
  public static final String CLIENT_SECRET = "clientSecret";
  public static final String CONFIGURED = "configured";
  public static final String EXTRA_CHILD = "extraChild";
  public static final String INTRO = "intro";
  public static final String PERCENT = "percent";
  public static final String MONTHS = "months";
  public static final String FALLBACK = "fallback";
  public static final String GIFT = "gift";
  public static final String GIFT_CODE = "giftCode";
  public static final String IS_DEFAULT = "isDefault";
  public static final String INVOICES = "invoices";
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
  public static final String MUST_CHOOSE = "mustChoose";
  public static final String NEXT_CHARGE = "nextCharge";
  public static final String PLAN_NAME = "planName";
  public static final String PERIOD_END = "periodEnd";
  public static final String POSTAL_CODE = "postalCode";
  public static final String PLAN_ID = "planId";
  public static final String PRICES = "prices";
  public static final String PRORATION_DATE = "prorationDate";
  public static final String PROMO = "promo";
  /** A season's start discount: the everyday one's per cent — the lowest price of the 30 days before (EU Omnibus). */
  public static final String PRIOR_PERCENT = "priorPercent";
  public static final String PUBLISHABLE_KEY = "publishableKey";
  public static final String RECEIVED = "received";
  public static final String TERMS = "terms";
  public static final String CONSENT = "consent";
  public static final String RECORDED = "recorded";
  public static final String REGION = "region";
  public static final String TAGLINE = "tagline";
  public static final String TAX_INCLUDED = "taxIncluded";
  public static final String TRIAL_END = "trialEnd";
  public static final String TRIALING = "trialing";
  public static final String URL = "url";
  public static final String AMOUNT_OFF = "amountOff";
  public static final String GIFT_UNTIL = "giftUntil";
  public static final String PROMO_CODE = "promoCode";
  public static final String STRIPE_CUSTOMER_ID = "stripeCustomerId";
  public static final String PERCENT_OFF = "percentOff";
  public static final String SECRET = "secret";
  public static final String PUBLISHABLE = "publishable";
  public static final String WEBHOOK = "webhook";
  public static final String CHARGES = "charges";
  public static final String SITE_THEME = "siteTheme";
  public static final String AUTO_DISCOUNT_PERCENT = "autoDiscountPercent";
  public static final String STANDARD = "standard";
  public static final String RIGHTS = "rights";
  public static final String CLOSED_GAMES = "closedGames";
  public static final String ALLOWANCE = "allowance";
  public static final String OFFERED = "offered";
}
