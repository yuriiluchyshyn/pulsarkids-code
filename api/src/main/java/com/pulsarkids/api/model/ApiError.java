package com.pulsarkids.api.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Every refusal the API can answer with: `{ error: <code>, message: <text> }`
 * and the HTTP status. The code is what the clients branch on and never
 * changes; the text is for a person and comes from `messages/errors_<lang>.properties`
 * under `error.<CONSTANT>`, in the language the client asked for (see `Messages`).
 * A new refusal is a new constant here and a line in each of those files —
 * `MessagesTest` fails when a language lacks one.
 */
@Getter
@RequiredArgsConstructor
public enum ApiError {
  SERVER_ERROR(500, "server_error"),
  NOT_FOUND(404, "not_found"),
  METHOD_NOT_ALLOWED(405, "method_not_allowed"),
  INVALID_JSON(400, "invalid_json"),
  INVALID_REQUEST(400, "invalid_request"),
  INVALID_TOKEN(401, "invalid_token"),
  INVALID_TICKET(403, "invalid_token"),
  MALFORMED_TOKEN(400, "invalid_token"),
  LOGIN_FAILED(500, "login_failed"),
  INVALID_EMAIL(400, "invalid_email"),
  ACCOUNT_NOT_FOUND(404, "account_not_found"),
  ACCOUNT_DISABLED(403, "account_disabled"),
  AUTH0_REQUIRED(403, "auth0_required"),
  EMAIL_MISSING(403, "email_missing"),
  EMAIL_NOT_VERIFIED(403, "email_not_verified"),
  INVALID_CREDENTIALS(400, "invalid_credentials"),
  INVALID_PIN(401, "invalid_pin"),
  /** The child has no PIN: a nickname alone opens nothing. */
  PIN_NOT_SET(403, "pin_not_set"),
  TOO_MANY_PINS(429, "too_many_pins"),
  CHILD_NOT_FOUND(404, "child_not_found"),
  INVALID_CHILD_PROFILE_ID(400, "invalid_child_profile_id"),
  PARENT_ONLY(403, "parent_only"),
  INVALID_STATE(400, "invalid_state"),
  CHILD_ID_TAKEN(409, "child_id_taken"),
  /** The cabinet saved from an older copy than the server's (another cabinet saved since): nothing is changed, the cabinet loads the newer one. */
  STATE_CONFLICT(409, "state_conflict"),
  /** Another browser tab (another device) holds this child's game (`GameSessionService`). */
  GAME_BUSY(409, "game_busy"),
  INVALID_NICKNAME(400, "invalid_nickname"),
  CHECK_FAILED(500, "check_failed"),
  INVALID_TEXT(400, "invalid_text"),
  TTS_DISABLED(404, "tts_disabled"),
  TTS_FAILED(502, "tts_failed"),
  TTS_UNREACHABLE(502, "tts_unreachable"),
  TTS_KEY_REJECTED(502, "tts_key_rejected"),
  MIC_NOT_ALLOWED(403, "mic_not_allowed"),
  INVALID_AUDIO(400, "invalid_audio"),
  SPEECH_FAILED(502, "speech_failed"),
  TTS_BUSY(429, "tts_busy"),
  NO_KEY(200, "no_key"),
  ADMIN_NOT_CONFIGURED(503, "admin_not_configured"),
  INVALID_ADMIN_KEY(401, "invalid_admin_key"),
  BILLING_OFF(503, "billing_off"),
  BILLING_UNREACHABLE(502, "billing_unreachable"),
  /** A step of deleting an account failed (`AccountErasureService.eraseAll`): the account is still there. */
  ERASURE_FAILED(502, "erasure_failed"),
  /** `/api/admin/erasure`: no such step. */
  INVALID_STEP(400, "invalid_step"),
  INVALID_PLAN(400, "invalid_plan"),
  INVALID_CHILDREN(400, "invalid_children"),
  INVALID_SESSION(400, "invalid_session"),
  INVALID_SIGNATURE(400, "invalid_signature"),
  OFFER_INACTIVE(400, "offer_inactive"),
  STRIPE_MODE_NOT_READY(409, "stripe_mode_not_ready"),
  /** A personal code (the engagement letter): over, another family's, not with a campaign, the other period's. */
  PROMO_EXPIRED(400, "promo_expired"),
  PROMO_OTHER_ACCOUNT(400, "promo_other_account"),
  PROMO_CAMPAIGN(400, "promo_campaign"),
  PROMO_YEAR_ONLY(400, "promo_year_only"),
  PROMO_MONTH_ONLY(400, "promo_month_only"),
  /** The engagement programme cannot be begun for this account (`EngagementBlock`). */
  NOTICE_TOO_LATE(400, "notice_too_late"),
  NOTICE_NOBODY(409, "notice_nobody"),
  PROMO_NOT_FOUND(404, "promo_not_found"),
  INVALID_REFERRAL(400, "invalid_referral"),
  REFERRAL_LIMIT(429, "referral_limit"),
  REFERRAL_NOT_READY(409, "referral_not_ready"),
  NO_SUBSCRIPTION(409, "no_subscription"),
  /** The right of withdrawal from Family is over (14 days from its start) or there is none (a gift). */
  WITHDRAWAL_CLOSED(409, "withdrawal_closed"),
  /** The admin changes the plan of a family that pays without saying the family was told. */
  PAID_NOTICE_REQUIRED(409, "paid_subscription_requires_notice"),
  /** A plan's rights as sent cannot be kept. */
  INVALID_PLAN_RIGHTS(400, "invalid_plan_rights"),
  /** The game is closed in the family's plan. */
  GAME_CLOSED(403, "game_closed"),
  GIFT_ALREADY(409, "gift_already"),
  /** The owner gives free months: 1 or 2 only; and only to a plan that is paid for, goes on and is not overdue. */
  INVALID_GIFT(400, "invalid_gift"),
  GIFT_NO_PLAN(409, "gift_no_plan"),
  GIFT_PLAN_ENDS(409, "gift_plan_ends"),
  GIFT_NOT_PAID(409, "gift_not_paid"),
  ALREADY_PAID(409, "already_paid"),
  /** The discount offered to stay was already taken on this subscription. */
  RETENTION_TAKEN(409, "retention_taken"),
  /** No discount to stay is offered for this plan and period (Stripe has no such coupon). */
  NO_RETENTION(409, "no_retention"),
  PRICE_CHANGED(409, "price_changed"),
  PAYMENT_FAILED(402, "payment_failed"),
  CONSENT_REQUIRED(400, "consent_required"),
  CHILDREN_IN_USE(409, "children_in_use"),
  CARD_NOT_FOUND(404, "card_not_found"),
  /** A lower plan is chosen for the end of the period: this plan is not changed until that is taken back. */
  PLAN_CHANGING(409, "plan_changing"),
  /** A renewal is not paid: it is paid first. */
  PAYMENT_OVERDUE(409, "payment_overdue"),
  CARD_REQUIRED(409, "card_required"),
  /** A billing address without its first line or a two-letter country, or with a part too long. */
  INVALID_ADDRESS(400, "invalid_address"),
  CHILD_LIMIT(403, "child_limit"),
  PLAN_REQUIRED(403, "plan_required"),
  CHILDREN_BLOCKED(403, "children_blocked"),
  INVALID_PARENT_ID(400, "invalid_parent_id"),
  INVALID_SPEECH_ENABLED(400, "invalid_speech_enabled"),
  INVALID_ENABLED(400, "invalid_enabled"),
  PARENT_NOT_FOUND(404, "parent_not_found"),
  UNKNOWN_PART(400, "unknown_part"),
  INVALID_DEMO_MINUTES(400, "invalid_demo_minutes"),
  INVALID_NAME(400, "invalid_name"),
  INVALID_MODE(400, "invalid_mode"),
  /** The showcase as sent cannot be kept: an unknown theme or offer, or a field of the wrong kind. */
  INVALID_SHOWCASE(400, "invalid_showcase"),
  /** The ticker's own per cent is from 1 to 99 (or none — then the largest discount on offer). */
  INVALID_DISCOUNT_PERCENT(400, "invalid_discount_percent"),
  /** Basic is never switched off: accounts with no plan, and families leaving Family, stand on it. */
  BASIC_REQUIRED(400, "basic_required"),
  /** A campaign needs a name, and its end after its start. */
  INVALID_CAMPAIGN(400, "invalid_campaign"),
  /** Two campaigns cannot run at once (`conflict` names the other). */
  CAMPAIGN_OVERLAP(409, "campaign_overlap"),
  CAMPAIGN_NOT_FOUND(404, "campaign_not_found"),
  /** The owner switched this period of Family off in the showcase: it cannot be ordered now. */
  PERIOD_UNAVAILABLE(409, "period_unavailable"),
  INVALID_CODE(400, "invalid_code"),
  CODE_TAKEN(409, "code_taken"),
  LINK_NOT_FOUND(404, "link_not_found"),
  INVALID_AVAILABILITY(400, "invalid_availability"),
  INVALID_ID(400, "invalid_id"),
  INVALID_KEY(400, "invalid_key"),
  INVALID_SCOPE(400, "invalid_scope"),
  INVALID_ACCOUNT_IDS(400, "invalid_account_ids"),
  KEY_NOT_FOUND(404, "key_not_found"),
  INVALID_EVENT(400, "invalid_event"),
  MESSAGE_TOO_SHORT(400, "message_too_short"),
  MESSAGE_TOO_LONG(400, "message_too_long"),
  TOO_MANY_FILES(400, "too_many_files"),
  INVALID_FILE_TYPE(400, "invalid_file_type"),
  FILE_TOO_BIG(400, "file_too_big"),
  FILES_TOO_BIG(400, "files_too_big"),
  TOO_MANY(429, "too_many"),
  /** A demo asked with an address whose account is confirmed: sign in instead (`email-demo-access.feature`). */
  ACCOUNT_EXISTS(409, "account_exists"),
  /** A demo asked again with the address of a demo begun elsewhere: confirm the account to go on with it. */
  DEMO_EXISTS(409, "demo_exists"),
  /** Paying needs a confirmed address: a demo account confirms it through Auth0 first. */
  CONFIRM_REQUIRED(403, "confirm_required"),
  /** More demos asked from one address of the network in an hour than `DemoService.PER_HOUR`. */
  TOO_MANY_DEMOS(429, "too_many_demos"),
  INVALID_PART(400, "invalid_part"),
  INVALID_REPLY(400, "invalid_reply"),
  MAIL_FAILED(502, "mail_failed"),
  TEMPLATES_NOT_CONFIGURED(503, "templates_not_configured"),
  TEMPLATES_UNREACHABLE(502, "templates_unreachable"),
  /** The family's mail switches live in Brevo, and Brevo is off or out of reach (`mail/service/subscriptions/MailSwitches`). */
  SUBSCRIPTIONS_UNAVAILABLE(503, "subscriptions_unavailable"),
  /** An account's timeline of letters reads Brevo, and Brevo is off or out of reach (`mail/service/timeline/MailTimelineService`). */
  MAIL_TIMELINE_UNAVAILABLE(503, "mail_timeline_unavailable");

  /** The HTTP status this refusal is answered with. */
  private final int status;
  /** What the clients read in `error`. */
  private final String code;

  /** Where its text is kept in the message files. */
  public String messageKey() {
    return "error." + name();
  }
}
