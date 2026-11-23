package com.pulsarkids.api.referral.data;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/** One invitation (`wk_referrals`); `status` — `ReferralStatus`, `channel` — `ReferralChannel`, `rewardType` — `RewardType`. */
@Getter
@Setter
@Entity
@Table(name = "wk_referrals")
public class Referral {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  private String token;
  private Integer inviterParentId;
  private String inviterChildId;
  private String rewardType;
  private int planet;
  private int slot;
  private String recipientName;
  private String recipientEmail;
  private String channel;
  private String locale;
  private String status;
  private Instant expiredAt;
  private Integer supersededById;
  private Integer invitedParentId;

  @Column(insertable = false, updatable = false)
  private Instant createdAt;

  private Instant clickedAt;
  private Instant completedAt;
  private Instant claimedAt;
}
