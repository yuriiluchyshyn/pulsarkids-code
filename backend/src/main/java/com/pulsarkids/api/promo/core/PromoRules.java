package com.pulsarkids.api.promo.core;

import com.pulsarkids.api.promo.model.PromoReward;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Locale;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The rules of the owner's promo codes, with no Spring and no database in them. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PromoRules {
  private static final Pattern CODE = Pattern.compile("^[A-Z0-9_-]{3,40}$");
  /** Letters and digits nobody misreads (no 0/O, 1/I/L). */
  private static final String ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  private static final int RANDOM_LENGTH = 8;
  private static final SecureRandom RANDOM = new SecureRandom();
  public static final int MAX_TRIAL_DAYS = 365;
  public static final int MAX_NOTE = 1000;

  /** A code as it is kept and compared: trimmed, upper case; null when it cannot be a code. */
  public static String normalise(String code) {
    if (code == null) return null;
    String clean = code.strip().toUpperCase(Locale.ROOT);
    return CODE.matcher(clean).matches() ? clean : null;
  }

  /** A fresh code for the admin's «🎲»: eight unambiguous characters. */
  public static String random() {
    StringBuilder out = new StringBuilder(RANDOM_LENGTH);
    for (int i = 0; i < RANDOM_LENGTH; i++) out.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
    return out.toString();
  }

  /** Whether a code can be taken now: switched on, not past its date, uses left. */
  public static boolean takeable(boolean active, Instant expiresAt, Integer maxUses, int used, Instant now) {
    return active && (expiresAt == null || now.isBefore(expiresAt)) && (maxUses == null || used < maxUses);
  }

  /** Whether the numbers fit the kind: a discount of 1–100 % for `percent_discount`, 1–365 days for `extended_trial`. */
  public static boolean fits(PromoReward reward, Integer percent, Integer days, Integer maxUses) {
    if (reward == null) return false;
    if (maxUses != null && maxUses < 1) return false;
    return switch (reward) {
      case PERCENT_DISCOUNT -> percent != null && percent >= 1 && percent <= 100;
      case EXTENDED_TRIAL -> days != null && days >= 1 && days <= MAX_TRIAL_DAYS;
      case LIFETIME_VIP, ZERO_PRICE_CHECKOUT -> true;
    };
  }
}
