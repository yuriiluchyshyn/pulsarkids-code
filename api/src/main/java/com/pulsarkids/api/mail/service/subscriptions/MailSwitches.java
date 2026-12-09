package com.pulsarkids.api.mail.service.subscriptions;

import com.pulsarkids.api.core.brevo.BrevoContactLists;
import com.pulsarkids.api.core.brevo.BrevoContacts;
import com.pulsarkids.api.mail.service.brevo.BrevoLists;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.mail.model.MailSwitch;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Which letters a family wants (`MailSwitch`) — `docs/specs/features/mail-subscriptions-brevo.feature`. Brevo is the
 * only place it is kept: being in a kind's list is wanting it, and Brevo's blocklist («unsubscribed from all») stops
 * news and offers; our database keeps none of it (only the proof of consent to offers). Reading takes one snapshot of
 * the lists, at most `FRESH` old; a change goes to Brevo at once and into the snapshot. A family Brevo has no contact
 * of yet is shown what its contact will be made with (`seed`). Brevo off or out of reach (no snapshot younger than
 * `STALE`) — an error in the log and `Unavailable`: the letters that ask wait, the cabinet says so.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailSwitches implements com.pulsarkids.api.service.perks.DigestWanted {
  static final Duration FRESH = Duration.ofMinutes(5);
  static final Duration STALE = Duration.ofHours(1);

  private final BrevoLists lists;

  /** Brevo is off, or could not be asked and what was read of it is too old. */
  public static final class Unavailable extends RuntimeException {
    public Unavailable(String why) {
      super("subscriptions_unavailable: " + why);
    }
  }

  /** The lists as last read: who Brevo knows, who is in which, who is blocked. */
  private record Snapshot(Set<String> known, Map<String, Set<MailSwitch>> in, Set<String> blocked, Instant at) {}

  private volatile Snapshot snapshot;
  /** The last failure to read Brevo: it is not asked again for `RETRY`, so a game's request never waits on it. */
  private volatile Instant failedAt;
  private volatile String failure;
  static final Duration RETRY = Duration.ofMinutes(1);

  /** Every switch the family has on. */
  public Set<MailSwitch> of(Parent parent) {
    if (parent.getEmail() == null) return EnumSet.noneOf(MailSwitch.class);
    Snapshot now = read();
    String email = key(parent.getEmail());
    if (!now.known().contains(email)) return seed(parent);
    Set<MailSwitch> on = EnumSet.noneOf(MailSwitch.class);
    on.addAll(now.in().getOrDefault(email, Set.of()));
    if (now.blocked().contains(email)) on.removeIf(MailSwitch::campaign);
    return on;
  }

  public boolean on(Parent parent, MailSwitch kind) {
    return of(parent).contains(kind);
  }

  @Override
  public boolean digest(Parent parent) {
    return peek(parent, MailSwitch.DIGEST);
  }

  /** As `on`, from what was last read and never asking Brevo (a game's request): false before anything was read. */
  public boolean peek(Parent parent, MailSwitch kind) {
    Snapshot now = snapshot;
    if (now == null || parent.getEmail() == null) return false;
    String email = key(parent.getEmail());
    if (!now.known().contains(email)) return seed(parent).contains(kind);
    return now.in().getOrDefault(email, Set.of()).contains(kind) && !(kind.campaign() && now.blocked().contains(email));
  }

  /** Switches kinds on or off in Brevo's lists at once; a contact Brevo lacks is made, with `seed` for the kinds not named. */
  public void set(Parent parent, Map<MailSwitch, Boolean> changes) {
    if (changes.isEmpty() || parent.getEmail() == null) return;
    Map<MailSwitch, Boolean> all = new EnumMap<>(MailSwitch.class);
    if (!knows(parent)) {
      Set<MailSwitch> seed = seed(parent);
      for (MailSwitch one : MailSwitch.values()) all.put(one, seed.contains(one));
    }
    all.putAll(changes);
    List<Long> join = new ArrayList<>();
    List<Long> leave = new ArrayList<>();
    join.add(lists.id(BrevoList.FAMILIES));
    all.forEach((kind, on) -> (on ? join : leave).add(lists.id(kind.getList())));
    try {
      BrevoContacts.saveContact(parent.getEmail(), Map.of(), join, leave);
    } catch (RuntimeException err) {
      throw unavailable(err.getMessage());
    }
    learned(parent.getEmail(), all);
    marked(parent.getEmail(), changes);
  }

  private static final String ON = "on";
  private static final String OFF = "off";
  private static final String JOIN = ", ";

  /** Writes on the contact when and what changed: the mark «Змінила підписки» of the admin's timeline of letters. */
  private static void marked(String email, Map<MailSwitch, Boolean> changes) {
    String what = changes.entrySet().stream().map((one) -> one.getKey().name().toLowerCase(Locale.ROOT) + ':' + (one.getValue() ? ON : OFF))
        .collect(java.util.stream.Collectors.joining(JOIN));
    try {
      BrevoContacts.saveContact(email, Map.of(BrevoAttribute.SUBSCRIPTIONS_CHANGED_AT.name(), Instant.now().toString(), BrevoAttribute.SUBSCRIPTIONS_CHANGE.name(), what), List.of(), List.of());
    } catch (RuntimeException err) {
      // The change itself is in Brevo; only its mark on the timeline is missing.
      log.warn("[mail] the change of mailings is not marked on the contact: {}", err.getMessage());
    }
  }

  public void set(Parent parent, MailSwitch kind, boolean on) {
    set(parent, Map.of(kind, on));
  }

  /** Whether Brevo has the family's contact (so its lists are the truth). */
  public boolean knows(Parent parent) {
    return parent.getEmail() != null && read().known().contains(key(parent.getEmail()));
  }

  /**
   * What a family's contact is made with: every kind. Whether offers may go where the law asks for consent is the
   * engagement's rule (`Engagement.consented`, the proof of consent); a refusal at sign-up is in Brevo before (`set`).
   */
  public Set<MailSwitch> seed(Parent parent) {
    return EnumSet.allOf(MailSwitch.class);
  }

  /** A contact was made or changed with these lists. */
  public void learned(String email, Map<MailSwitch, Boolean> lists) {
    Snapshot now = snapshot;
    if (now == null) return;
    String key = key(email);
    now.known().add(key);
    Set<MailSwitch> in = now.in().computeIfAbsent(key, (k) -> EnumSet.noneOf(MailSwitch.class));
    lists.forEach((kind, on) -> {
      if (on) in.add(kind);
      else in.remove(kind);
    });
  }

  /** An address Brevo now blocks (unsubscribed from all, or asked us to stop): news and offers stop at once. */
  public void blocked(String email) {
    Snapshot now = snapshot;
    if (now != null) now.blocked().add(key(email));
  }

  /** Puts an address on Brevo's blocklist. */
  public void block(String email) {
    try {
      BrevoContacts.block(email);
    } catch (RuntimeException err) {
      throw unavailable(err.getMessage());
    }
    blocked(email);
  }

  /** The next question reads Brevo again. */
  public void forget() {
    snapshot = null;
    failedAt = null;
  }

  private synchronized Snapshot read() {
    if (!Brevo.on()) throw unavailable("Brevo is off (BREVO_API_KEY, BREVO_SYNC=on)");
    Snapshot now = snapshot;
    if (now != null && now.at().isAfter(Instant.now().minus(FRESH))) return now;
    Instant failed = failedAt;
    if (failed != null && failed.isAfter(Instant.now().minus(RETRY))) {
      if (now != null && now.at().isAfter(Instant.now().minus(STALE))) return now;
      throw new Unavailable(failure);
    }
    try {
      Snapshot fresh = new Snapshot(ConcurrentHashMap.newKeySet(), new ConcurrentHashMap<>(), ConcurrentHashMap.newKeySet(), Instant.now());
      BrevoContactLists.members(lists.id(BrevoList.FAMILIES)).forEach((email, block) -> {
        fresh.known().add(key(email));
        if (block) fresh.blocked().add(key(email));
      });
      for (MailSwitch kind : MailSwitch.values()) {
        BrevoContactLists.members(lists.id(kind.getList())).forEach((email, block) -> {
          fresh.in().computeIfAbsent(key(email), (k) -> EnumSet.noneOf(MailSwitch.class)).add(kind);
          if (block) fresh.blocked().add(key(email));
        });
      }
      snapshot = fresh;
      failedAt = null;
      return fresh;
    } catch (RuntimeException err) {
      failedAt = Instant.now();
      failure = err.getMessage();
      if (now != null && now.at().isAfter(Instant.now().minus(STALE))) {
        log.warn("[mail] Brevo's lists not read, the last ones kept: {}", err.getMessage());
        return now;
      }
      throw unavailable(err.getMessage());
    }
  }

  private static Unavailable unavailable(String why) {
    log.error("[mail] subscriptions: Brevo unavailable — {}", why);
    return new Unavailable(why);
  }

  private static String key(String email) {
    return email.strip().toLowerCase(Locale.ROOT);
  }
}
