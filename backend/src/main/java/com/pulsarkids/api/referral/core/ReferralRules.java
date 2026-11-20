package com.pulsarkids.api.referral.core;

import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.referral.model.GiftState;
import com.pulsarkids.api.referral.model.ReferralStatus;
import java.security.SecureRandom;
import java.util.Base64;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The rules of «Подарунки друзів» with no Spring and no database in them. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ReferralRules {
  /** Planets of the world (Neptune … Mercury) and gifts on each. */
  public static final int PLANETS = 8;
  public static final int SLOTS = 3;
  /** Invitations a child's family may send in 24 hours. */
  public static final int DAILY_LIMIT = 20;
  public static final int MAX_NAME = 60;
  private static final int TOKEN_BYTES = 12;
  private static final String TOKEN_PREFIX = "tok_";
  private static final SecureRandom RANDOM = new SecureRandom();

  public static boolean validSlot(int planet, int slot) {
    return planet >= 1 && planet <= PLANETS && slot >= 1 && slot <= SLOTS;
  }

  /** A token nobody can guess: what the link carries. */
  public static String token() {
    byte[] bytes = new byte[TOKEN_BYTES];
    RANDOM.nextBytes(bytes);
    return TOKEN_PREFIX + Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  }

  /** What the child sees of a gift whose newest invitation has this status (null — none ever). */
  public static GiftState stateOf(String status) {
    ReferralStatus s = Wire.of(ReferralStatus.class, status);
    if (s == null || s == ReferralStatus.EXPIRED) return GiftState.LOCKED;
    return switch (s) {
      case SENT, CLICKED -> GiftState.INVITE_SENT;
      case COMPLETED -> GiftState.READY;
      case CLAIMED -> GiftState.PLACED;
      case EXPIRED -> GiftState.LOCKED;
    };
  }

  /** Whether an invitation still counts when its family signs up (an expired one does not, nor one already used). */
  public static boolean open(String status) {
    ReferralStatus s = Wire.of(ReferralStatus.class, status);
    return s == ReferralStatus.SENT || s == ReferralStatus.CLICKED;
  }

  /** A name typed by the parents, made safe for a letter: trimmed, one line, short. */
  public static String cleanName(String name) {
    if (name == null) return null;
    String one = name.replaceAll("[\\r\\n\\t<>]+", " ").strip();
    if (one.isEmpty()) return null;
    return one.length() > MAX_NAME ? one.substring(0, MAX_NAME) : one;
  }
}
