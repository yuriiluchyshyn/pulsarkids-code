package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.mail.model.engagement.EngagementBlock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The rules of the engagement programme with no Spring and no database in them
 * (docs/specs/features/engagement-letters.feature): who may get its letters and when it began for an account; Brevo times the letters.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Engagement {
  /** How many days a personal code works, the day of its letter included: the reminder of day 14 comes within them. */
  private static final int CODE_DAYS = 10;
  /** Accounts made before this moment were never asked for a consent; the owner decided they get the letters. */
  public static final Instant ASKED_SINCE = Instant.parse("2026-11-30T22:00:00Z");
  /** Where no consent is needed first, only a way to refuse; everywhere else, and for an unknown country, it is. */
  private static final Set<String> NO_CONSENT_NEEDED = Set.of("ua", "us");
  private static final Set<String> EU = Set.of("at", "be", "bg", "hr", "cy", "cz", "dk", "ee", "fi", "fr", "de", "gr", "hu", "ie", "it", "lv", "lt", "lu", "mt", "nl",
      "pl", "pt", "ro", "sk", "si", "es", "se");
  private static final Map<String, ZoneId> COUNTRY_ZONE = Map.of(
      "ua", ZoneId.of("Europe/Kyiv"), "pl", ZoneId.of("Europe/Warsaw"), "us", ZoneId.of("America/New_York"), "ca", ZoneId.of("America/Toronto"));
  /** The programme as the owner set it: on or off, when it was last switched on, and whether the letters offer discounts in the EU. */
  public record Programme(boolean on, Instant since, boolean euDiscounts) {
    public static final Programme OFF = new Programme(false, null);

    public Programme(boolean on, Instant since) {
      this(on, since, false);
    }
  }

  /** What the rules know of an account. */
  public record Account(Instant createdAt, String country, ZoneId zone, boolean offers, boolean disabled, Instant consentAt) {
    public boolean existing() {
      return createdAt != null && createdAt.isBefore(ASKED_SINCE);
    }
  }

  public static ZoneId zoneOf(String name, String country) {
    if (Digest.knownZone(name)) return Digest.zoneOf(name);
    ZoneId byCountry = country == null ? null : COUNTRY_ZONE.get(country.toLowerCase(Locale.ROOT));
    return byCountry == null ? Digest.DEFAULT_ZONE : byCountry;
  }

  /** Where a price cut is said as a price with the lowest one of 30 days beside it (Directive 98/6/EC art. 6a; in Poland for services too). */
  public static boolean lowestPriceShown(String country) {
    return country != null && EU.contains(country.toLowerCase(Locale.ROOT));
  }

  public static boolean consentNeeded(String country) {
    return country == null || !NO_CONSENT_NEEDED.contains(country.toLowerCase(Locale.ROOT));
  }

  /** Whether the account's consent is enough: given, not needed, or the account is older than the question. */
  public static boolean consented(Account account) {
    return account.consentAt() != null || account.existing() || !consentNeeded(account.country());
  }

  /** Why nothing goes to this account — everything but its plan; null — nothing in the way. */
  public static EngagementBlock blocked(Programme programme, Account account) {
    if (account.disabled()) return EngagementBlock.DISABLED;
    if (!account.offers()) return EngagementBlock.OPTED_OUT;
    if (!consented(account)) return EngagementBlock.NO_CONSENT;
    if (!programme.on()) return EngagementBlock.OFF;
    return null;
  }

  /** When the account's programme began: its sign-up (or confirmation) or its consent. */
  public static Instant began(Account account) {
    boolean waited = account.consentAt() != null && !account.existing() && consentNeeded(account.country());
    if (!waited) return account.createdAt();
    return account.consentAt().isAfter(account.createdAt()) ? account.consentAt() : account.createdAt();
  }

  /** The end of a personal code made now: the end of its tenth day, where the family is. */
  public static Instant codeUntil(Instant now, ZoneId zone) {
    return now.atZone(zone).toLocalDate().plusDays(CODE_DAYS).atStartOfDay(zone).toInstant();
  }
}
