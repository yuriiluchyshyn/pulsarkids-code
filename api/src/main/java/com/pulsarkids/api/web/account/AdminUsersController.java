package com.pulsarkids.api.web.account;
import com.pulsarkids.api.core.brevo.BrevoContacts;
import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.service.billing.stripe.BillingStatusService;
import com.pulsarkids.api.service.marketing.settings.AvailabilityService;
import com.pulsarkids.api.service.marketing.links.LinkService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.IntNode;
import com.pulsarkids.api.common.aop.AdminOnly;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Secrets;
import com.pulsarkids.api.core.account.auth0.Auth0Users;
import com.pulsarkids.api.core.marketing.Availability;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.mail.service.timeline.MailTimelineService;
import com.pulsarkids.api.mail.timeline.MailTimeline;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.account.AdminPart;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.account.AccountErasureService;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.account.AdminAccountsService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.subscription.owner.OwnerBillingService;
import com.pulsarkids.api.core.billing.subscription.PlanSet;
import com.pulsarkids.api.service.speech.SpeechService;
import com.pulsarkids.api.site.model.SiteBuildState;
import com.pulsarkids.api.site.service.SiteBuildService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Arrays;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: accounts →  GET    /api/admin/users
 *                    PUT    /api/admin/users  { parentId, speechEnabled }
 *                    PUT    /api/admin/users  { parentId, enabled }
 *                    PUT    /api/admin/users  { parentId, plan: "free" | "max", told? } → { ok, parentId, billing }
 *                           the owner changes the account's plan (`OwnerBillingService.setPlan`); 409
 *                           `paid_subscription_requires_notice` — it pays, and `told` is not true; 503 `billing_off`
 *                    PUT    /api/admin/users  { parentId, giftMonths: 1 | 2 } → { ok, parentId, billing }
 *                           free months of the plan the account pays for (`OwnerBillingService.giveMonths`); 400 `invalid_gift`,
 *                           409 `gift_no_plan` / `gift_plan_ends` / `gift_not_paid` / `gift_already`; 503 `billing_off`
 *                    DELETE /api/admin/users?id=…   (with all children and their data)
 * The PUT switches Google Speech — or, with `enabled`, the whole account —
 * on/off for one account. Keys themselves are managed in /api/admin/speech.
 * Requires `x-admin-key`.
 *
 * With `?part=…` the same address serves the owner's side of the product:
 *
 *   GET    ?part=settings                        → { settings }
 *   PUT    ?part=settings  { demoMinutes?, trialSpeech?: { enabled, key? }, paidMode?, stripeMode? }  → { settings }
 *          `stripeMode` — `test` (the sandbox) or `live` (real money): which side of Stripe the families pay
 *          through; 409 `stripe_mode_not_ready` for a side whose keys are not all set;
 *          (`trialSpeech` — the trial game's own Google key and its switch; an empty `key` keeps the stored one;
 *          `paidMode` — the paid mode on or off: off, everything is free and nothing of paying is seen)
 *   GET    ?part=links[&days=30]                 → { links, visits }   (days=0 — all time)
 *   POST   ?part=links     { name, mode, code?, note? }   a new link
 *   PUT    ?part=links     { id, name, note? }             rename one
 *   DELETE ?part=links&id=…                                its visits stay
 *   GET    ?part=mail-timeline&id=…             → { timeline }   the account's letters: sent, failed, planned, its mailings (503 mail_timeline_unavailable)
 *   GET    ?part=availability                    → { availability }   what is offered where
 *   PUT    ?part=availability  { availability }  → { availability, siteBuild }   as it was kept (cleaned); siteBuild — was the public site ordered built anew (`SiteBuildState`)
 *
 * (The parts share this address because the Node API they came from could not
 * afford an endpoint each; the admin panel still asks here.)
 */
@lombok.extern.slf4j.Slf4j
@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_USERS)
public class AdminUsersController extends ApiController {
  private final AccountService accounts;
  private final AdminAccountsService adminAccounts;
  private final AvailabilityService availability;
  private final LinkService marketingLinks;
  private final SettingsService siteSettings;
  private final SpeechService speech;
  private final OwnerBillingService ownerBilling;
  private final AccountErasureService erasure;
  private final BillingService billing;
  private final BillingStatusService billingStatus;
  private final SiteBuildService siteBuild;
  private final MailTimelineService mailTimeline;

  private ResponseEntity<Object> notAllowed(RequestMethod... allowed) {
    String allow = Arrays.stream(allowed).map(Enum::name).collect(Collectors.joining(", "));
    return ResponseEntity.status(ApiError.METHOD_NOT_ALLOWED.getStatus()).header(HttpHeaders.ALLOW, allow).body(refusal(ApiError.METHOD_NOT_ALLOWED));
  }

  /** A whole number out of a query parameter, or null. */
  private static Integer whole(String text) {
    double value = Json.number(text);
    return text == null || Double.isNaN(value) || value != Math.rint(value) ? null : (int) value;
  }

  @RequestMapping(method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE})
  public ResponseEntity<Object> users(
      HttpServletRequest request,
      @RequestParam(name = Fields.PART, required = false) String part,
      @RequestParam(name = Fields.ID, required = false) String rawId,
      @RequestParam(name = AccountFields.DAYS, required = false) String rawDays,
      @RequestBody(required = false) JsonNode body) {
    RequestMethod method = RequestMethod.valueOf(request.getMethod());

    if (part != null && !part.isEmpty()) {
      AdminPart asked = Wire.of(AdminPart.class, part);
      if (asked == null) return refuse(ApiError.UNKNOWN_PART);
      return switch (asked) {
        case SETTINGS -> settings(method, body);
        case LINKS -> links(method, body, rawId, rawDays);
        case AVAILABILITY -> availability(method, body);
        case CONSOLES -> method == RequestMethod.GET ? consoles(whole(rawId)) : notAllowed(RequestMethod.GET);
        case MAIL_TIMELINE -> method == RequestMethod.GET ? mailTimeline(whole(rawId)) : notAllowed(RequestMethod.GET);
      };
    }

    switch (method) {
      case GET:
        // Each account with its plan and the codes it came with — all read from Stripe (the admin page's «План» column).
        Map<Integer, Map<String, Object>> plans = ownerBilling.adminViews();
        java.util.List<Map<String, Object>> list = adminAccounts.listAccounts();
        for (Map<String, Object> account : list) account.put(AccountFields.BILLING, plans.get(((Number) account.get(Fields.ID)).intValue()));
        return ok(Fields.ACCOUNTS, list);
      case PUT: {
        JsonNode parentId = Json.at(body, AccountFields.PARENT_ID);
        JsonNode speechEnabled = Json.at(body, AccountFields.SPEECH_ENABLED);
        if (!Json.isInt(parentId)) return refuse(ApiError.INVALID_PARENT_ID);
        // The owner changes the account's plan; a family that pays only once the owner says it was told.
        JsonNode rawPlan = Json.at(body, Fields.PLAN);
        if (Json.present(rawPlan)) {
          PlanTier tier = Wire.of(PlanTier.class, rawPlan);
          if (tier == null) return refuse(ApiError.INVALID_PLAN);
          if (!billing.configured() || !siteSettings.paidModeStored()) return refuse(ApiError.BILLING_OFF);
          PlanSet set;
          try {
            set = ownerBilling.setPlan((int) Json.intOf(parentId), tier, Json.at(body, AccountFields.TOLD).asBoolean(false));
          } catch (com.stripe.exception.StripeException err) {
            log.error("[billing] plan of account {} not set: {}", Json.intOf(parentId), err.getMessage());
            return refuse(ApiError.BILLING_UNREACHABLE);
          }
          return switch (set) {
            case SET -> ok(Fields.OK, true, AccountFields.PARENT_ID, Json.intOf(parentId), AccountFields.BILLING, ownerBilling.adminViews().get((int) Json.intOf(parentId)));
            case NOTICE_REQUIRED -> refuse(ApiError.PAID_NOTICE_REQUIRED);
            case NO_ACCOUNT -> refuse(ApiError.PARENT_NOT_FOUND);
            case NO_PLAN -> refuse(ApiError.INVALID_PLAN);
          };
        }
        // The owner gives free months of the plan the account has.
        JsonNode rawMonths = Json.at(body, AccountFields.GIFT_MONTHS);
        if (Json.present(rawMonths)) {
          if (!Json.isInt(rawMonths)) return refuse(ApiError.INVALID_GIFT);
          if (!billing.configured() || !siteSettings.paidModeStored()) return refuse(ApiError.BILLING_OFF);
          try {
            ownerBilling.giveMonths((int) Json.intOf(parentId), (int) Json.intOf(rawMonths));
          } catch (com.stripe.exception.StripeException err) {
            log.error("[billing] free months of account {} not given: {}", Json.intOf(parentId), err.getMessage());
            return refuse(ApiError.BILLING_UNREACHABLE);
          }
          return ok(Fields.OK, true, AccountFields.PARENT_ID, Json.intOf(parentId), AccountFields.BILLING, ownerBilling.adminViews().get((int) Json.intOf(parentId)));
        }
        JsonNode enabled = Json.at(body, Fields.ENABLED);
        if (!enabled.isMissingNode()) {
          if (!enabled.isBoolean()) return refuse(ApiError.INVALID_ENABLED);
          if (!adminAccounts.setDisabled((int) Json.intOf(parentId), !enabled.booleanValue())) return refuse(ApiError.PARENT_NOT_FOUND);
          return ok(Fields.OK, true, AccountFields.PARENT_ID, Json.intOf(parentId), AccountFields.DISABLED, !enabled.booleanValue());
        }
        if (!speechEnabled.isBoolean()) return refuse(ApiError.INVALID_SPEECH_ENABLED);
        if (!adminAccounts.setSpeechOff((int) Json.intOf(parentId), !speechEnabled.booleanValue())) return refuse(ApiError.PARENT_NOT_FOUND);
        return ok(Fields.OK, true, AccountFields.PARENT_ID, Json.intOf(parentId), AccountFields.SPEECH_OFF, !speechEnabled.booleanValue());
      }
      case DELETE: {
        Integer id = whole(rawId);
        if (id == null) return refuse(ApiError.INVALID_PARENT_ID);
        // Whole, every step in order (`AccountErasureService`); the admin page goes step by step (`AdminErasureController`).
        try {
          if (!erasure.eraseAll(id)) return refuse(ApiError.PARENT_NOT_FOUND);
        } catch (AccountErasureService.Refused err) {
          log.error("[erase] account {} not deleted: {}", id, err.getMessage());
          return refuse(err.error());
        }
        return ok(Fields.OK, true);
      }
      default:
        return notAllowed(RequestMethod.GET, RequestMethod.PUT, RequestMethod.DELETE);
    }
  }

  private Map<String, Object> settingsView() {
    return Json.map(
        Fields.DEMO_MINUTES, siteSettings.demoMinutes(),
        AccountFields.DEMO_MINUTES_DEFAULT, Marketing.DEMO_MINUTES_DEFAULT,
        AccountFields.DEMO_MINUTES_MIN, Marketing.DEMO_MINUTES_MIN,
        AccountFields.DEMO_MINUTES_MAX, Marketing.DEMO_MINUTES_MAX,
        AccountFields.TRIAL_SPEECH, trialSpeechView(speech.trialSpeech()),
        Fields.PAID_MODE, siteSettings.paidModeStored(),
        // From when on new accounts pay; those made before are founders: Family for nothing in Stripe, given on their first visit (`CurrentPlanService.plan`).
        AccountFields.PAID_SINCE, Json.iso(siteSettings.paidSince()),
        AccountFields.STRIPE_MODE, siteSettings.stripeModeStored().wire(),
        // Which side of Stripe could be chosen now: its keys are all set.
        Fields.MODES, Json.map(BillingMode.TEST.wire(), billingStatus.ready(BillingMode.TEST), BillingMode.LIVE.wire(), billingStatus.ready(BillingMode.LIVE)),
        AccountFields.CHARGING_SUBSCRIPTIONS, Json.map(
            BillingMode.TEST.wire(), ownerBilling.chargingSubscriptions(BillingMode.TEST),
            BillingMode.LIVE.wire(), ownerBilling.chargingSubscriptions(BillingMode.LIVE)));
  }

  /** The trial game's voice as the admin panel sees it — never the key, only its last 4 characters. */
  private static Map<String, Object> trialSpeechView(SpeechService.TrialSpeech trial) {
    String plain = Secrets.decrypt(trial.encryptedKey());
    boolean readable = plain != null && !plain.isEmpty();
    return Json.map(
        Fields.ENABLED, trial.enabled(),
        Fields.KEY_HINT, readable ? "…" + plain.substring(Math.max(0, plain.length() - 4)) : "",
        // False when there is no key, or it can no longer be decrypted (SECRETS_KEY changed).
        Fields.READABLE, readable);
  }

  private ResponseEntity<Object> settings(RequestMethod method, JsonNode body) {
    if (method == RequestMethod.GET) return ok(AccountFields.SETTINGS, settingsView());
    if (method == RequestMethod.PUT) {
      JsonNode rawMinutes = Json.at(body, Fields.DEMO_MINUTES);
      JsonNode trial = Json.at(body, AccountFields.TRIAL_SPEECH);
      JsonNode paid = Json.at(body, Fields.PAID_MODE);
      JsonNode rawStripeMode = Json.at(body, AccountFields.STRIPE_MODE);
      BillingMode stripeMode = Json.present(rawStripeMode) ? Wire.of(BillingMode.class, rawStripeMode) : null;
      if (Json.present(rawStripeMode) && stripeMode == null) return refuse(ApiError.INVALID_MODE);
      // A side without its keys cannot take a payment: it is not chosen.
      if (stripeMode != null && !billingStatus.ready(stripeMode)) return refuse(ApiError.STRIPE_MODE_NOT_READY);
      boolean hasMinutes = Json.present(rawMinutes);
      Integer minutes = hasMinutes ? Marketing.cleanDemoMinutes(rawMinutes) : null;
      if ((hasMinutes || !(Json.present(trial) || Json.present(paid) || stripeMode != null)) && minutes == null) return refuse(ApiError.INVALID_DEMO_MINUTES);
      if (Json.present(paid) && !paid.isBoolean()) return refuse(ApiError.INVALID_ENABLED);
      if (Json.present(trial)) {
        JsonNode enabled = Json.at(trial, Fields.ENABLED);
        if (!enabled.isBoolean()) return refuse(ApiError.INVALID_ENABLED);
        String rawKey = Json.text(Json.at(trial, Fields.KEY));
        String secret = rawKey == null ? "" : rawKey.strip();
        if (secret.length() > 200) return refuse(ApiError.INVALID_KEY);
        // Switched on with no key to speak with: nothing would be heard.
        if (enabled.booleanValue() && secret.isEmpty() && Secrets.decrypt(speech.trialSpeech().encryptedKey()) == null) return refuse(ApiError.INVALID_KEY);
        speech.saveTrialSpeech(enabled.booleanValue(), secret.isEmpty() ? null : Secrets.encrypt(secret));
      }
      if (minutes != null) siteSettings.setSetting(SettingsService.DEMO_MINUTES_KEY, IntNode.valueOf(minutes));
      if (stripeMode != null) siteSettings.setStripeMode(stripeMode);
      if (Json.present(paid)) siteSettings.setPaidMode(paid.booleanValue());
      return ok(AccountFields.SETTINGS, settingsView());
    }
    return notAllowed(RequestMethod.GET, RequestMethod.PUT);
  }

  private ResponseEntity<Object> links(RequestMethod method, JsonNode body, String rawId, String rawDays) {
    Integer asked = rawDays == null ? Integer.valueOf(30) : whole(rawDays);
    int days = asked != null && asked >= 0 ? asked : 30;

    switch (method) {
      case GET:
        break;
      case POST: {
        Marketing.LinkResult cleaned = Marketing.cleanLink(body);
        if (cleaned.error() != null) return refuse(cleaned.error());
        if (!marketingLinks.createLink(cleaned.link())) return refuse(ApiError.CODE_TAKEN);
        break;
      }
      case PUT: {
        JsonNode id = Json.at(body, Fields.ID);
        String rawName = Json.text(Json.at(body, Fields.NAME));
        String name = rawName == null ? "" : rawName.strip();
        if (name.length() > 80) name = name.substring(0, 80);
        if (!Json.isInt(id) || name.isEmpty()) return refuse(ApiError.INVALID_NAME);
        String rawNote = Json.text(Json.at(body, Fields.NOTE));
        String note = rawNote == null ? "" : rawNote.strip();
        if (note.length() > 300) note = note.substring(0, 300);
        if (!marketingLinks.renameLink((int) Json.intOf(id), name, note)) return refuse(ApiError.LINK_NOT_FOUND);
        break;
      }
      case DELETE: {
        Integer id = whole(rawId);
        if (id == null || !marketingLinks.deleteLink(id)) return refuse(ApiError.LINK_NOT_FOUND);
        break;
      }
      default:
        return notAllowed(RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE);
    }
    return ok(AccountFields.LINKS, marketingLinks.listLinks(), Fields.VISITS, marketingLinks.listVisits(days, 5000));
  }

  /**
   * Where an account is in the dashboards: its Auth0 users (one per way of signing in) and its Stripe customer on the
   * chosen side, and its Brevo contact — `{ auth0: [url…], stripe: url|null, brevo: url|null }`. Auth0 out of reach leaves its list empty; it never fails the answer.
   */
  private ResponseEntity<Object> consoles(Integer parentId) {
    if (parentId == null) return refuse(ApiError.INVALID_ID);
    String email = accounts.emailOf(parentId);
    if (email == null) return refuse(ApiError.ACCOUNT_NOT_FOUND);
    java.util.List<String> auth0 = java.util.List.of();
    try {
      auth0 = Auth0Users.dashboardPages(email);
    } catch (Exception err) {
      log.error("[admin] Auth0 users of account {} not read: {}", parentId, err.getMessage());
    }
    return ok(AccountFields.AUTH0, auth0, AccountFields.STRIPE, ownerBilling.stripeDashboardPage(parentId), AccountFields.BREVO, BrevoContacts.contactPage(email));
  }

  /** The account's letters on one line of time and its mailings (`mail/service/timeline/MailTimelineService`); 503 when Brevo cannot be read. */
  private ResponseEntity<Object> mailTimeline(Integer parentId) {
    if (parentId == null) return refuse(ApiError.INVALID_ID);
    try {
      MailTimeline timeline = mailTimeline.of(parentId, java.time.Instant.now());
      return timeline == null ? refuse(ApiError.ACCOUNT_NOT_FOUND) : ok(AccountFields.TIMELINE, timeline);
    } catch (MailTimelineService.Unavailable err) {
      return refuse(ApiError.MAIL_TIMELINE_UNAVAILABLE);
    }
  }

  private ResponseEntity<Object> availability(RequestMethod method, JsonNode body) {
    if (method == RequestMethod.PUT) {
      JsonNode raw = Json.at(body, Fields.AVAILABILITY);
      if (!raw.isObject()) return refuse(ApiError.INVALID_AVAILABILITY);
      // The site is static: when what it shows changed, it is built anew (`website/`, `SiteBuildService`).
      SiteBuildState built = siteBuild.saveAndBuild(() -> siteSettings.setSetting(AvailabilityService.AVAILABILITY_KEY, Availability.clean(raw)));
      return ok(Fields.AVAILABILITY, availability.availabilityRules(), AccountFields.SITE_BUILD, built.wire());
    } else if (method != RequestMethod.GET) {
      return notAllowed(RequestMethod.GET, RequestMethod.PUT);
    }
    availability.forgetAvailabilityRules();
    return ok(Fields.AVAILABILITY, availability.availabilityRules());
  }
}
