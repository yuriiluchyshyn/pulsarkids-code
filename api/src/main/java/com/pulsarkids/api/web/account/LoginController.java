package com.pulsarkids.api.web.account;
import com.pulsarkids.api.model.account.AccountFields;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.core.account.CodeProofs;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.core.account.Source;
import com.pulsarkids.api.core.account.auth0.Auth0;
import com.pulsarkids.api.core.account.auth0.Auth0Users;
import com.pulsarkids.api.core.marketing.MetaConversions;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.PromoReward;
import com.pulsarkids.api.promo.PromoFields;
import com.pulsarkids.api.referral.ReferralFields;
import com.pulsarkids.api.referral.service.ReferralService;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.billing.subscription.promo.PromoCodeService;
import com.pulsarkids.api.service.marketing.analytics.ConversionsService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Parent login → POST /api/auth/login
 *
 * **Auth0** (when configured, see `Auth0`) — body `{ idToken }`. The browser
 * signs in on Auth0 Universal Login and sends the ID token here; we verify it
 * and answer with our own session token. The account is still found by mailbox
 * (`email_key`), so parents who registered before Auth0 keep their children and
 * progress. The address must be VERIFIED by Auth0: the email is the account
 * identity, so an unverified one would let anybody sign up with someone else's
 * address and open their account. For the same reason a new address needs no
 * "create?" confirmation — a verified address cannot be a typo.
 *
 * **Email only** (the fallback while Auth0 is not configured; with Auth0 it
 * answers 403 `auth0_required`) — body `{ email, create? }`. No password
 * (POC). Signing in NEVER creates an account by itself: an unknown address
 * answers 404 `account_not_found` (with a `suggestion` when the domain looks
 * mistyped), and the account is only created when the client repeats the call
 * with `create: true` after the parent confirmed it. This is what stops a typo
 * from quietly producing a second, empty account.
 *
 * One mailbox = one account: `Name.Surname+x@googlemail.com` signs in to the
 * same account as `namesurname@gmail.com`.
 *
 * Both bodies may carry `source` — `{ source, medium?, campaign?, link? }`, the
 * labels of the link that brought the parent. It is saved only when this call
 * creates the account, and shown in the admin's «Джерела» page.
 *
 * Both may also carry `meta` — `{ fbp?, fbc? }`, the Meta pixel's cookies from the public site. When this
 * call creates the account and they are there, Meta's Conversions API hears a `CompleteRegistration`
 * (`core/marketing/MetaConversions` — no cookies, nothing sent).
 *
 * Both may carry `mailOffers` — the sign-up's «don't want letters»: false ticked, true left unticked (the consent to
 * tips and offers, `AccountService.signupLetters`); kept only when this call creates the account.
 *
 * Both may carry `promo` — a partner's code (`?promo=CODE`) — and `offer` — the code of the link the parent came by
 * (`?offer=CODE`). Both are promotion codes of Stripe (made there alone); the first of each is written on the account's
 * Stripe customer (`signup_promo`, `signup_offer`) and shown on /admin. A partner's code free for ever makes Family
 * theirs at once while paying is on; any other is taken at the payment. The answer says what the partner's code
 * gives as `promo` (null — nothing). A code that cannot be taken never stops a sign-in.
 *
 * Both may carry `ref` — the token of a friend's invitation («Подарунки друзів», `referral/`): a NEW account made
 * with it is the invited family (the inviter's gift is ready once it has a child's profile); the answer says whether
 * it counted as `referral`.
 *
 * A demo account begun on the site with the address alone (`DemoService`) is confirmed by the first sign-in here: it
 * keeps its child and play and counts as a sign-up (`created`).
 *
 * An account the owner switched off answers 403 `account_disabled`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.AUTH_LOGIN)
public class LoginController extends ApiController {
  private final AccountService accounts;
  private final ConversionsService conversions;
  private final PromoCodeService promoCodes;
  private final ReferralService referrals;
  private final HttpServletRequest request;

  @Override
  protected ApiError failure() {
    return ApiError.LOGIN_FAILED;
  }

  /**
   * A new account speaks the language it was signed up in: `signedUpIn` — what Auth0 says (the ID token's
   * `LANG_CLAIM`), else null: then the language of the screen the sign-in came from (`Accept-Language`, which the game
   * sets to it). Nothing named — nothing kept, and the cabinet asks the device as before.
   */
  private Parent created(Parent user, Lang signedUpIn, JsonNode body) {
    accounts.rememberLang(user, signedUpIn != null ? signedUpIn
        : request.getHeader(HttpHeaders.ACCEPT_LANGUAGE) == null ? null : Lang.firstOf(request.getLocales()));
    accounts.signupLetters(user, AccountService.mailOffersOf(body));
    return user;
  }

  private ResponseEntity<Object> session(Parent user, boolean created, JsonNode body) {
    return session(user, created, body, false);
  }

  /** `passwordWanted`: signed in by the code by email, and the address has no password user in Auth0 yet. */
  private ResponseEntity<Object> session(Parent user, boolean created, JsonNode body, boolean passwordWanted) {
    if (user.isDisabled()) throw new HttpError(ApiError.ACCOUNT_DISABLED);
    accounts.rememberCountry(user, Requests.country(request));
    if (created) {
      String host = Requests.host(request);
      conversions.registered(user.getId(), user.getEmail(), MetaConversions.clean(Json.at(body, AccountFields.META)),
          Requests.clientIp(request), Requests.userAgent(request), Requests.country(request),
          host.isBlank() ? null : "https://" + host + MetaConversions.SIGNUP_PAGE);
    }
    // Counted for the plan: from the second sign-in on a parent with no plan is asked to choose one.
    accounts.countLogin(user.getId());
    // The codes of the link the parent came by — `?offer=` and a partner's `?promo=` — are Stripe's: written on the
    // account's Stripe customer; a code free for ever makes Family theirs (`PromoCodeService.signedIn`).
    PromoReward promo = promoCodes.signedIn(user.getId(), user.getEmail(), Json.text(Json.at(body, Fields.OFFER)), Json.text(Json.at(body, PromoFields.PROMO)),
        Requests.country(request), messages.lang());
    boolean invited = false;
    try {
      invited = referrals.joined(Json.text(Json.at(body, ReferralFields.REF)), user.getId(), created);
    } catch (RuntimeException err) {
      log.error("[login] invitation not taken for account {}: {}", user.getId(), err.getMessage());
    }
    return ok(Fields.TOKEN, Auth.signToken(user.getId(), user.getEmail()), Fields.USER, Json.map(Fields.ID, user.getId(), Fields.EMAIL, user.getEmail()), Fields.CREATED, created,
        PromoFields.PROMO, promo == null ? null : promo.wire(), ReferralFields.REFERRAL, invited,
        AccountFields.NEEDS_PASSWORD, passwordWanted, AccountFields.PROOF, passwordWanted ? CodeProofs.sign(user.getId(), user.getEmail()) : null);
  }

  @PostMapping
  public ResponseEntity<Object> login(@RequestBody(required = false) JsonNode body) {
    if (Auth0.enabled()) return auth0Login(body);

    String email = Json.text(Json.at(body, Fields.EMAIL));
    if (!Emails.isValid(email)) throw new HttpError(ApiError.INVALID_EMAIL);

    Parent user = accounts.findParentByEmail(email);
    // Without Auth0 (a developer's machine, the tests) signing in by the address confirms a demo account.
    if (user != null) return session(user, accounts.confirm(user), body);

    JsonNode create = Json.at(body, AccountFields.CREATE);
    if (!(create.isBoolean() && create.booleanValue())) {
      String suggestion = Emails.suggest(email);
      throw new HttpError(ApiError.ACCOUNT_NOT_FOUND, Json.map(
          Fields.EMAIL, Emails.normalise(email),
          AccountFields.SUGGESTION, suggestion,
          // Lets the UI say "you probably meant X — that account exists".
          AccountFields.SUGGESTION_EXISTS, suggestion != null && accounts.findParentByEmail(suggestion) != null));
    }
    return session(created(accounts.createParent(email, Source.clean(Json.at(body, Fields.SOURCE))), null, body), true, body);
  }

  private ResponseEntity<Object> auth0Login(JsonNode body) {
    JsonNode idToken = Json.at(body, AccountFields.ID_TOKEN);
    // An address alone proves nothing once Auth0 is on.
    if (idToken.isMissingNode()) throw new HttpError(ApiError.AUTH0_REQUIRED);
    if (!idToken.isTextual() || idToken.textValue().isEmpty()) throw new HttpError(ApiError.MALFORMED_TOKEN);

    JsonNode claims;
    try {
      claims = Auth0.verifyIdToken(idToken.textValue());
    } catch (Exception err) {
      log.warn("[login] Auth0 token rejected: {}", err.getMessage());
      throw new HttpError(ApiError.INVALID_TOKEN);
    }

    String email = Json.text(claims.get(Fields.EMAIL));
    if (!Emails.isValid(email)) throw new HttpError(ApiError.EMAIL_MISSING);
    JsonNode verified = claims.get(AccountFields.EMAIL_VERIFIED);
    boolean confirmed = verified != null && verified.isBoolean() && verified.booleanValue();
    // The ID token says how it was at sign-in; a link confirmed since is asked of Auth0 itself.
    if (!confirmed) confirmed = Auth0.confirmedNow(claims, Json.text(Json.at(body, AccountFields.ACCESS_TOKEN)));
    String sub = Json.text(claims.get(AccountFields.SUB));
    // The password just set on Auth0's sign-up after the code by email: the address was proved minutes ago in this
    // browser (`CodeProofs`), so the new password user is confirmed now — and Auth0 is told, so no link is needed.
    if (!confirmed && Auth0Users.isPasswordUser(sub)) confirmed = provedByCode(sub, email, Json.text(Json.at(body, AccountFields.PROOF)));
    if (!confirmed) throw new HttpError(ApiError.EMAIL_NOT_VERIFIED, Json.map(Fields.EMAIL, email));

    Parent user = accounts.findParentByEmail(email);
    boolean created = user == null;
    if (created) user = created(accounts.createParent(email, Source.clean(Json.at(body, Fields.SOURCE))), Wire.of(Lang.class, Json.text(claims.get(AccountFields.LANG_CLAIM))), body);
    // A demo begun on the site (`email-demo-access.feature`): Auth0 has proved the address, so the demo — its child and
    // play — is the parents' now, and it counts as a new sign-up.
    else created = accounts.confirm(user);
    // Proved by the code by email, with no password yet: the browser goes on to Auth0's sign-up for one.
    boolean passwordWanted = Auth0Users.isCodeUser(sub) && Auth0Users.enabled() && !Auth0Users.hasPassword(email);
    return session(user, created, body, passwordWanted);
  }

  /** Whether the proof of the code names this address's account; then Auth0 is told the password user is confirmed. */
  private boolean provedByCode(String sub, String email, String proof) {
    Long proved = CodeProofs.verify(proof, email);
    Parent account = proved == null ? null : accounts.findParentByEmail(email);
    if (account == null || account.getId() != proved.longValue()) return false;
    try {
      Auth0Users.verifyEmail(sub);
    } catch (Exception err) {
      // The sign-in goes on (the address is proved); the next one with this password asks Auth0's link again.
      log.error("[login] Auth0 user of account {} not marked confirmed: {}", account.getId(), err.getMessage());
    }
    return true;
  }
}
