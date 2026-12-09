package com.pulsarkids.api.model.child;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The JSON fields and query parameters of a child's profile, its play and its screen time. Like `model/Fields` (which keeps the names several domains share), they are the contract with the
 * clients: the value of a constant never changes, whatever the constant is called.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ChildFields {
  public static final String AUDIENCE = "audience";
  /** Why a family cancels (`CancelReason`), and what they wrote. */
  public static final String QUIET_SECONDS = "quietSeconds";
  public static final String CHOICE = "choice";
  public static final String CHILD_PROFILE_ID = "child_profile_id";
  public static final String COOLDOWN_REMAINING_SECONDS = "cooldown_remaining_seconds";
  public static final String DAILY_REMAINING_SECONDS = "daily_remaining_seconds";
  public static final String DEPLETED = "depleted";
  public static final String END = "end";
  public static final String IDENTIFIER = "identifier";
  public static final String IN_COOLDOWN = "in_cooldown";
  public static final String PLAYERS = "players";
  public static final String REMAINING_TIME_SECONDS = "remaining_time_seconds";
  public static final String SCREEN_TIME_REPORT = "screen_time";
  public static final String SERVER_TIME = "server_time";
  public static final String SESSION_REMAINING_SECONDS = "session_remaining_seconds";
  public static final String GAME_ID = "gameId";
  public static final String WEEK = "week";
  public static final String AT_ONCE = "atOnce";
  public static final String FIRST_MISTAKES = "firstMistakes";
  public static final String REPEAT_MISTAKES = "repeatMistakes";
  public static final String ROWS = "rows";
}
