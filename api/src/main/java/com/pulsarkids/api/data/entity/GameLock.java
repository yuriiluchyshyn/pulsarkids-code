package com.pulsarkids.api.data.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/** The browser tab that holds a child's game (`GameSessionService`); one per child. */
@Getter
@Setter
@Entity
@Table(name = "wk_game_locks")
public class GameLock {
  @Id
  private String childId;
  /** Made by the tab (kept in its `sessionStorage`, so a reload is the same tab). */
  private String sessionId;
  /** When the tab last said it is still there. */
  private Instant seenAt;
}
