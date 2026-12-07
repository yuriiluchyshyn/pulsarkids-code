package com.pulsarkids.api.service;

import com.pulsarkids.api.core.Auth;
import com.pulsarkids.api.core.Auth0Users;
import com.pulsarkids.api.core.DemoTokens;
import com.pulsarkids.api.core.Portals;
import com.pulsarkids.api.core.Emails;
import com.pulsarkids.api.core.Source;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.PlanTier;
import com.pulsarkids.api.model.Wire;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * A demo by the address alone (`docs/specs/features/email-demo-access.feature`): the site's window takes an email, and
 * the parents' cabinet opens at once with the form of a new child — an account of the parents that is NOT confirmed,
 * on the free plan, with no child until the parents make one, and one letter to the address. Auth0 comes only before paying (`LoginController` confirms it).
 *
 * Someone else's address can be typed in, so: an address whose account is confirmed gets no demo (sign in instead);
 * one with a demo begun elsewhere gets no second one, nor that one (confirm the account to go on with it); an address
 * of the network may begin at most `PER_HOUR` demos an hour; and a demo nobody uses for `UNUSED` is deleted.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DemoService {
  /** Demos one address of the network may begin in an hour. */
  public static final int PER_HOUR = 10;
  /** A demo unused this long is deleted with its children and play. */
  public static final Duration UNUSED = Duration.ofDays(30);
  /**
   * When an unconfirmed demo is deleted if nobody comes back: `UNUSED` after the last visit (or the creation) —
   * the rule of `ParentRepository.unconfirmedUnusedSince`; the hourly sweep takes it within the hour after. Null for a
   * confirmed account, which is never swept.
   */
  public static Instant endsAt(Parent parent) {
    if (parent.getConfirmedAt() != null) return null;
    Instant last = parent.getLastSeenAt() != null ? parent.getLastSeenAt() : parent.getCreatedAt();
    return last == null ? null : last.plus(UNUSED);
  }

  private static final long HOUR_MS = Duration.ofHours(1).toMillis();

  private final AccountService accounts;
  private final SchemaService schema;
  private final ApplicationEventPublisher events;
  private final ParentRepository parents;
  private final AccountErasureService erasure;

  /** When each address of the network began its demos this last hour. In memory: one server. */
  private final Map<String, Deque<Long>> begun = new ConcurrentHashMap<>();

  /** A demo was begun: the mail module sends its letter (`mail/service/DemoLetter`) — this module knows no letters. */
  public record DemoBegun(Parent parent, Lang lang) {}

  /** What a begun demo hands to the browser: the parents' session (the account has no child yet). */
  public record Begun(Parent parent, String token) {}

  public Begun start(String email, Lang lang, Source source, String address, String country) {
    if (!Emails.isValid(email)) throw new HttpError(ApiError.INVALID_EMAIL);
    schema.ensure();
    Parent known = accounts.findParentByEmail(email);
    if (known != null) {
      if (!known.isConfirmed()) throw new HttpError(ApiError.DEMO_EXISTS, Map.of(Fields.EMAIL, Emails.normalise(email)));
      // Confirmed by the code by email only: Auth0's ordinary sign-in would ask a password there is none of — the site
      // leads to the code again (`?otp=1`).
      throw new HttpError(ApiError.ACCOUNT_EXISTS, Map.of(Fields.EMAIL, Emails.normalise(email), Fields.BY_CODE, Auth0Users.codeOnly(email)));
    }
    count(address);
    Parent parent = accounts.createDemoParent(email, source);
    if (parent == null) throw new HttpError(ApiError.SERVER_ERROR);
    accounts.rememberLang(parent, lang);
    accounts.rememberCountry(parent, country);
    // No child is made: the parents make their own in the cabinet's form (the site opens it), then open the game.
    events.publishEvent(new DemoBegun(parent, lang));
    log.info("[demo] account {} begun a demo", parent.getId());
    return new Begun(parent, Auth.signToken(parent.getId(), parent.getEmail()));
  }

  /** The parents' sign-in, the cabinet, and how a begun demo is handed to the game (`@pulsar/platform` `DEMO_HANDOFF`). */
  private static final String SIGN_IN = "/parent-login";
  private static final String CABINET = "/parent";
  private static final String HANDOFF = "#demo=";
  private static final String HANDOFF_SPLIT = "~";

  /**
   * Where the letter's button leads (`core/DemoTokens`): a demo not yet confirmed — straight into its parents' area,
   * signed in (both sessions in the address's fragment, as the site hands a begun demo over; the child's is the first
   * profile, if any is left); a confirmed account — the ordinary sign-in with the address filled in (the code by email,
   * `?otp=1`, when that is the only way the address signs in to Auth0); anything else —
   * the sign-in. Opening it counts as a visit, so a demo in use is not deleted. `next` = `family` (the letter's second
   * button): the window of plans opens on Family's payment for a year (`core/app/offer.ts`), which asks for the code by
   * email first while the account is a demo.
   */
  public String resume(String token, String next) {
    String offer = Wire.of(PlanTier.class, next) == PlanTier.FAMILY
        ? Fields.PLAN + "=" + PlanTier.FAMILY.wire() + "&" + Fields.PERIOD + "=" + BillingPeriod.YEAR.wire()
        : null;
    String signIn = Portals.parents() + SIGN_IN;
    Long id = DemoTokens.verify(token);
    if (id == null) return signIn;
    schema.ensure();
    Parent parent = parents.findById(id.intValue()).orElse(null);
    if (parent == null) return signIn;
    if (parent.isConfirmed()) {
      String address = Fields.EMAIL + "=" + URLEncoder.encode(parent.getEmail(), StandardCharsets.UTF_8);
      // Confirmed by the code by email only — the code again, not a password form.
      return signIn + "?" + (Auth0Users.codeOnly(parent.getEmail()) ? Fields.OTP + "=1&" : "") + address + (offer == null ? "" : "&" + offer);
    }
    accounts.markSeen(parent.getId());
    String childId = accounts.players(parent.getId()).stream().map((kid) -> String.valueOf(kid.get(Fields.ID))).findFirst().orElse(null);
    String grown = Auth.signToken(parent.getId(), parent.getEmail());
    String child = childId == null ? "" : Auth.signChildToken(parent.getId(), childId);
    log.info("[demo] account {} came back from the letter", parent.getId());
    return Portals.parents() + CABINET + (offer == null ? "" : "?" + offer) + HANDOFF + grown + HANDOFF_SPLIT + child;
  }

  /** One more demo from this address of the network — refused past `PER_HOUR` in the last hour. */
  private void count(String address) {
    String key = address == null || address.isBlank() ? "?" : address;
    long now = System.currentTimeMillis();
    Deque<Long> times = begun.computeIfAbsent(key, (k) -> new ArrayDeque<>());
    synchronized (times) {
      while (!times.isEmpty() && now - times.peekFirst() >= HOUR_MS) times.pollFirst();
      if (times.size() >= PER_HOUR) throw new HttpError(ApiError.TOO_MANY_DEMOS);
      times.addLast(now);
    }
  }

  /** Forget every address's count (a test begins with a clean hour). */
  public void forgetCounts() {
    begun.clear();
  }

  /** Every hour: the demos nobody used for `UNUSED` go, with their children and play. Answers how many. */
  @Scheduled(initialDelay = 330_000, fixedDelay = 3_600_000)
  public void sweepHourly() {
    try {
      sweep(Instant.now());
    } catch (RuntimeException err) {
      log.error("[demo] unused demos not deleted: {}", err.getMessage());
    }
  }

  public int sweep(Instant now) {
    schema.ensure();
    List<Integer> unused = parents.unconfirmedUnusedSince(now.minus(UNUSED));
    int gone = 0;
    for (Integer id : unused) {
      try {
        if (erasure.eraseAll(id)) gone++;
      } catch (RuntimeException err) {
        log.error("[demo] account {} not deleted: {}", id, err.getMessage());
      }
    }
    if (gone > 0) log.info("[demo] {} unused demo account(s) deleted", gone);
    return gone;
  }
}
