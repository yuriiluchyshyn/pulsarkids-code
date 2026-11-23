package com.pulsarkids.api.referral;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The names of the referral module's JSON fields and query parameters. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ReferralFields {
  public static final String CHILD_ID = "childId";
  public static final String PLANET = "planet";
  public static final String SLOT = "slot";
  public static final String STATE = "state";
  public static final String CHANNEL = "channel";
  public static final String RECIPIENT_NAME = "recipientName";
  /** The friend's name as the letter calls them — the vocative, made by the game's language module («Якове», «Kubo»). */
  public static final String RECIPIENT_CALL = "recipientCall";
  public static final String RECIPIENT_EMAIL = "recipientEmail";
  public static final String GIFT_NAME = "giftName";
  public static final String LANG = "lang";
  public static final String GIFTS = "gifts";
  public static final String TOKEN = "token";
  public static final String URL = "url";
  public static final String REF = "ref";
  public static final String VALID = "valid";
  public static final String EXPIRED = "expired";
  public static final String CHILD_NAME = "childName";
  public static final String ID = "id";
  public static final String STATUS = "status";
  public static final String REWARD_TYPE = "rewardType";
  public static final String INVITER_EMAIL = "inviterEmail";
  public static final String INVITER_PARENT_ID = "inviterParentId";
  public static final String CHILD_NICKNAME = "childNickname";
  public static final String LOCALE = "locale";
  public static final String INVITED_EMAIL = "invitedEmail";
  public static final String INVITED_AT = "invitedAt";
  public static final String CREATED_AT = "createdAt";
  public static final String EXPIRED_AT = "expiredAt";
  public static final String COMPLETED_AT = "completedAt";
  public static final String CLAIMED_AT = "claimedAt";
  public static final String COUNTS = "counts";
  public static final String REFERRALS = "referrals";
  public static final String TOTAL = "total";
  public static final String CONVERSION = "conversion";
  public static final String REFERRAL = "referral";
}
