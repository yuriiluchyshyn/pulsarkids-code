package com.pulsarkids.api.service;

import com.pulsarkids.api.data.entity.Child;
import com.pulsarkids.api.data.repo.ChildRepository;
import com.pulsarkids.api.data.repo.GameLockRepository;
import com.pulsarkids.api.data.repo.ParentRepository;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * One game of a child at a time, and «Вийти на всіх пристроях» (docs/specs/features/one-game-session.feature).
 *
 * A child's game is held by one browser tab: the tab takes it when it opens the child's game, says it is still there
 * every 20 s, and lets it go when it leaves. Another tab (another device, a second tab of the same browser) cannot
 * take it while the holder is there; a holder silent for `QUIET_SECONDS` has lost it. A tab that does not hold its
 * child's game saves nothing of the child's play (`AccountService.saveGame`).
 *
 * Signing out everywhere ends every session token of the family issued before that moment (checked on every
 * request, `config/SessionCutoffFilter`) and lets every game of the family go.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GameSessionService {
  /** How long a silent tab keeps a child's game — the owner, 26.11.2026. */
  public static final int QUIET_SECONDS = 60;

  private final GameLockRepository locks;
  private final ChildRepository children;
  private final ParentRepository parents;
  private final SchemaService schema;
  /** Since when each account's tokens are taken (empty — always); read once per account, kept up to date here. */
  private final Map<Integer, Instant> cutoffs = new ConcurrentHashMap<>();

  /** Is this child one of the account's? */
  public boolean isOwn(int parentId, String childId) {
    if (childId == null || childId.isBlank()) return false;
    return children.findById(childId).map(Child::getParentId).filter((p) -> p == parentId).isPresent();
  }

  /** Take or keep the child's game for this tab; false — another tab has it. */
  @Transactional
  public boolean claim(String childId, String sessionId) {
    return locks.claim(childId, sessionId, QUIET_SECONDS) > 0;
  }

  @Transactional
  public void release(String childId, String sessionId) {
    locks.release(childId, sessionId);
  }

  /** «Вийти на всіх пристроях»: answers the moment tokens are taken from (a new token for this device is signed after it). */
  @Transactional
  public Instant endAllSessions(int parentId) {
    Instant from = Instant.ofEpochMilli(System.currentTimeMillis());
    parents.endSessionsBefore(parentId, from);
    int games = locks.releaseAllOf(parentId);
    cutoffs.put(parentId, from);
    log.info("[sessions] account {} signed out everywhere ({} game(s) let go)", parentId, games);
    return from;
  }

  /** Was a token of this account issued at `issuedAtMs` (epoch ms, `Auth.issuedAtOf`) ended by «Вийти на всіх пристроях»? */
  public boolean isEnded(int parentId, long issuedAtMs) {
    Instant from = cutoffs.computeIfAbsent(parentId, (id) -> {
      schema.ensure();
      return parents.sessionsFromOf(id).orElse(Instant.EPOCH);
    });
    return issuedAtMs < from.toEpochMilli();
  }
}
