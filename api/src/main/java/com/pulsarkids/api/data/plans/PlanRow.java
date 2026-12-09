package com.pulsarkids.api.data.plans;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** What a plan opens in the game (`core/plans/PlanRights`). */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "wk_plans")
public class PlanRow {
  @Id
  private String planId;

  private int childrenIncluded;
  private Integer dailyMinutes;
  private boolean onSite;
  private boolean onPaywall;
  private boolean timeControl;
  private boolean familyGoals;
  private boolean progress;
  private boolean customThemes;
  private boolean startLevel;
  private Instant updatedAt = Instant.now();
}
