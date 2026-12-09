package com.pulsarkids.api.service.child;

import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.data.child.Child;
import com.pulsarkids.api.data.child.ChildRepository;
import com.pulsarkids.api.data.plans.GameLockRepository;
import com.pulsarkids.api.data.account.ParentRepository;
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
 * request, `web/session/SessionCutoffFilter`) and lets every game of the family go.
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
  /** The same for each child that was signed out everywhere on its own. */
  private final Map<String, Instant> childCutoffs = new ConcurrentHashMap<>();

  /** Is this child one of the account's? */
  public boolean isOwn(int parentId, String childId) {
    if (childId == null || childId.isBlank()) return false;
    return children.findById(childId).map(Child::getParentId).filter((p) -> p == parentId).isPresent();
  }

  /** Whether this session may play as the child: the parents — any child of theirs, a child — itself. */
  public boolean mayPlay(Auth.User user, String childId) {
    return isOwn((int) user.id(), childId) && (user.childId() == null || user.childId().equals(childId));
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

  /**
   * One child's «Вийти на всіх пристроях», from the child's profile in the cabinet: every game
   * of that child — on any phone, tablet or computer — ends and goes back to the login; the progress is saved. The
   * parents' cabinet and the other children are not touched.
   */
  @Transactional
  public Instant endChildSessions(int parentId, String childId) {
    Instant from = Instant.ofEpochMilli(System.currentTimeMillis());
    children.endSessionsBefore(childId, parentId, from);
    int games = locks.releaseChild(childId);
    childCutoffs.put(childId, from);
    log.info("[sessions] child {} of account {} signed out everywhere ({} game(s) let go)", childId, parentId, games);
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

  /** Was a child's token issued at `issuedAtMs` ended by that child's own «Вийти на всіх пристроях» (`web/session/ChildCutoffFilter`)? */
  public boolean isChildEnded(String childId, long issuedAtMs) {
    Instant own = childCutoffs.computeIfAbsent(childId, (id) -> {
      schema.ensure();
      return children.sessionsFromOf(id).orElse(Instant.EPOCH);
    });
    return issuedAtMs < own.toEpochMilli();
  }
}
