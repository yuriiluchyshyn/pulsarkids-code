package com.pulsarkids.api.service;

import com.pulsarkids.api.core.Auth;
import com.pulsarkids.api.core.Emails;
import com.pulsarkids.api.core.Source;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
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
 * the game opens at once — an account of the parents that is NOT confirmed, on the free plan, with one child of a
 * name of the language, and one letter to the address. Auth0 comes only before paying (`LoginController` confirms it).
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

  /** What a begun demo hands to the browser: the parents' session, the child's, and which child it is. */
  public record Begun(Parent parent, String token, String childToken, String childId) {}

  public Begun start(String email, Lang lang, Source source, String address, String country) {
    if (!Emails.isValid(email)) throw new HttpError(ApiError.INVALID_EMAIL);
    schema.ensure();
    Parent known = accounts.findParentByEmail(email);
    if (known != null) {
      throw new HttpError(known.isConfirmed() ? ApiError.ACCOUNT_EXISTS : ApiError.DEMO_EXISTS, Map.of(Fields.EMAIL, Emails.normalise(email)));
    }
    count(address);
    Parent parent = accounts.createDemoParent(email, source);
    if (parent == null) throw new HttpError(ApiError.SERVER_ERROR);
    accounts.rememberLang(parent, lang);
    accounts.rememberCountry(parent, country);
    String childId = accounts.addDemoChild(parent.getId(), lang);
    events.publishEvent(new DemoBegun(parent, lang));
    log.info("[demo] account {} begun a demo", parent.getId());
    return new Begun(parent, Auth.signToken(parent.getId(), parent.getEmail()), Auth.signChildToken(parent.getId(), childId), childId);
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
