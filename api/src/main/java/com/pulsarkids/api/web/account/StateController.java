package com.pulsarkids.api.web.account;
import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.core.child.ScreenTime;
import com.pulsarkids.api.core.marketing.MetaConversions;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.service.account.AccountErasureService;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.account.state.AccountStateReader;
import com.pulsarkids.api.service.account.state.AccountStateWriter;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import com.pulsarkids.api.service.child.GameSessionService;
import com.pulsarkids.api.service.marketing.analytics.ConversionsService;
import com.pulsarkids.api.service.speech.SpeechService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Per-user save →  GET /api/state   (load; `state` is null when empty, `version` — the save's version)
 *                  PUT /api/state   { state, scope, … }:
 *                    scope `game`    { childId, sessionId } — the play of the child whose game this tab holds
 *                                    (409 `game_busy` when another tab holds it); nothing of the family
 *                    scope `cabinet` { version, steps } — the family as the parents edit it, never a child's play
 *                                    but the `steps` they moved; made from an older version than the server's →
 *                                    409 `state_conflict` with the server's `version`, nothing changed
 *                    no scope        a game older than the scopes: the whole save, as before
 *                  DELETE /api/state (the parent removes the whole account)
 * The first two answer 403 `account_disabled` for an account the owner switched off —
 * a session opened before that ends here.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.STATE)
public class StateController extends ApiController {
  private final AccountService accounts;
  private final AccountStateReader stateReader;
  private final AccountStateWriter stateWriter;
  private final SpeechService speech;
  private final SettingsService siteSettings;
  private final CurrentPlanService currentPlans;
  private final PlanAllowanceService allowances;
  private final AccountErasureService erasure;
  private final CatalogService catalogs;
  private final GameSessionService games;
  private final ConversionsService conversions;
  /** What a save is of (`scope`): one child's game (`game`), or the family as the cabinet edits it (`cabinet`). */
  private static final String SCOPE_GAME = "game";
  private static final String SCOPE_CABINET = "cabinet";

  /** What the account has switched on, the paid mode, and the showcase the cabinet dresses in (`CatalogService.showcase`). */
  private Map<String, Object> features(int parentId) {
    Map<String, Object> out = Json.map(AccountFields.CLOUD_TTS, speech.configOf(parentId).enabled(), Fields.PAID, siteSettings.paidModeOn());
    out.putAll(catalogs.showcase(currentPlans.audienceOf(parentId)));
    return out;
  }
  @GetMapping
  public ResponseEntity<Object> load(HttpServletRequest request, @RequestParam(name = Fields.TZ_OFFSET_MIN, required = false) String tzOffsetMin) {
    Auth.User user = Requests.requireUser(request);
    accounts.requireEnabled((int) user.id());
    accounts.markSeen((int) user.id());
    // The version is read before the save itself: a save between the two makes the copy newer than its version (its
    // next save is refused and merged), never an old copy that passes for a new one.
    long version = stateWriter.stateVersion((int) user.id());
    // `features` tells the client what the account has switched on — never
    // the credentials themselves — and whether the paid mode is on (off: the game shows nothing of paying).
    return ok(Fields.STATE, stateReader.getState((int) user.id(), ScreenTime.clampTzOffset(Json.number(tzOffsetMin)), user.childId()),
        Fields.FEATURES, features((int) user.id()),
        // The plan's room for children, and whether the children are paused for want of it.
        AccountFields.LIMITS, allowances.limitsOf((int) user.id()),
        Fields.VERSION, version);
  }

  @PutMapping
  public ResponseEntity<Object> save(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    JsonNode state = Json.at(body, Fields.STATE);
    if (!state.isObject()) throw new HttpError(ApiError.INVALID_STATE);
    accounts.requireEnabled((int) user.id());
    // A child's session saves nothing while the children are paused (more of them than the plan has room for).
    if (user.childId() != null && allowances.overLimit((int) user.id())) throw new HttpError(ApiError.CHILDREN_BLOCKED);
    accounts.markSeen((int) user.id());
    String scope = Json.text(Json.at(body, Fields.SCOPE));
    // A child's session writes its own game and nothing of the family.
    if (user.childId() != null && !SCOPE_GAME.equals(scope)) throw new HttpError(ApiError.PARENT_ONLY);
    if (SCOPE_GAME.equals(scope)) {
      // The game of one child, from the tab that holds it — another tab's save of that child's play is refused.
      String childId = Json.text(Json.at(body, Fields.CHILD_ID));
      String sessionId = Json.text(Json.at(body, Fields.SESSION_ID));
      if (childId == null || sessionId == null || !games.mayPlay(user, childId)) throw new HttpError(ApiError.INVALID_REQUEST);
      if (!games.claim(childId, sessionId)) throw new HttpError(ApiError.GAME_BUSY);
      stateWriter.saveGame((int) user.id(), childId, state);
      return ok(Fields.OK, true, Fields.UPDATED_AT, Json.iso(java.time.Instant.now()));
    }
    // The cabinet (or a game older than the scopes, taken whole as before).
    JsonNode version = Json.at(body, Fields.VERSION);
    Long expected = version.isIntegralNumber() ? version.longValue() : null;
    try {
      AccountStateWriter.Saved saved = stateWriter.save((int) user.id(), state, expected, SCOPE_CABINET.equals(scope), Json.at(body, AccountFields.STEPS), messages.lang());
      return ok(Fields.OK, true, Fields.UPDATED_AT, saved.updatedAt(), Fields.VERSION, saved.version());
    } catch (AccountStateWriter.StateConflict conflict) {
      throw new HttpError(ApiError.STATE_CONFLICT, Map.of(Fields.VERSION, conflict.version()));
    }
  }

  /**
   * A parent deletes their own account: the children's profiles, progress and
   * play time go with it (the tables cascade), at once and for good. It is the
   * right to erasure without writing a letter — the privacy policy on the site
   * promises it. Deleted whole by `AccountErasureService`: Stripe's subscriptions and customers, the Auth0 user, our
   * letters to the address; with Stripe or Auth0 out of reach nothing is deleted (502 `billing_unreachable` /
   * `erasure_failed`). A child's session cannot do this.
   */
  /** The account's own settings — a parent's session only: `{ childWizardOff?, planOfferOff?: true|false }` (absent — unchanged). */
  @PutMapping(Routes.PREFS)
  public ResponseEntity<Object> prefs(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    JsonNode off = Json.at(body, AccountFields.CHILD_WIZARD_OFF);
    if (off.isBoolean()) accounts.setChildWizardOff((int) user.id(), off.booleanValue());
    JsonNode offer = Json.at(body, AccountFields.PLAN_OFFER_OFF);
    if (offer.isBoolean()) accounts.setPlanOfferOff((int) user.id(), offer.booleanValue());
    return ok(Fields.OK, true);
  }

  /** How long after the sign-up a «yes» given in the cabinet still tells Meta of it — the life of the kept ad click. */
  private static final java.time.Duration AD_CONSENT_WINDOW = java.time.Duration.ofDays(7);

  /**
   * A parent from a Meta ad said «yes» to the cookie question in the cabinet, after the sign-up (the question is no
   * longer asked before it): `{ meta: { fbc } }`. Meta hears the account's `CompleteRegistration` now, if the account
   * is at most a week old; the event's id is the account's, so Meta drops a second one. A parent's session only.
   */
  @PostMapping(Routes.AD_CONSENT)
  public ResponseEntity<Object> adConsent(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    int parentId = (int) user.id();
    java.time.Instant made = accounts.createdAt(parentId);
    if (made != null && made.isAfter(java.time.Instant.now().minus(AD_CONSENT_WINDOW))) {
      String host = Requests.host(request);
      conversions.registered(parentId, accounts.emailOf(parentId), MetaConversions.clean(Json.at(body, AccountFields.META)),
          Requests.clientIp(request), Requests.userAgent(request), Requests.country(request),
          host.isBlank() ? null : "https://" + host + MetaConversions.SIGNUP_PAGE);
    }
    return ok(Fields.OK, true);
  }

  @DeleteMapping
  public ResponseEntity<Object> delete(HttpServletRequest request) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    // No `requireEnabled`: an account the owner switched off is still its parent's to delete.
    // Whole, as the owner's 🗑️ does: Stripe, Auth0 and our letters, then the account (`AccountErasureService`).
    try {
      erasure.eraseAll((int) user.id());
    } catch (AccountErasureService.Refused err) {
      log.error("[erase] account {} not deleted: {}", user.id(), err.getMessage());
      throw new HttpError(err.error());
    }
    return ok(Fields.OK, true);
  }
}
