package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.GameLock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GameLockRepository extends JpaRepository<GameLock, String> {
  /**
   * Take a child's game for a tab, or keep it: taken when nobody holds it, when this tab does, or when the tab that
   * holds it has been silent for `quietSeconds`. One statement, so two devices never both get it. Answers 0 when
   * another tab holds the game.
   */
  @Modifying
  @Query(
      value = "INSERT INTO wk_game_locks (child_id, session_id, seen_at) VALUES (:childId, :sessionId, now()) "
          + "ON CONFLICT (child_id) DO UPDATE SET session_id = EXCLUDED.session_id, seen_at = now() "
          + "WHERE wk_game_locks.session_id = EXCLUDED.session_id OR wk_game_locks.seen_at <= now() - make_interval(secs => :quietSeconds)",
      nativeQuery = true)
  int claim(@Param("childId") String childId, @Param("sessionId") String sessionId, @Param("quietSeconds") int quietSeconds);

  /** The tab let the game go (it signed out, chose another child or the page was left). */
  @Modifying
  @Query(value = "DELETE FROM wk_game_locks WHERE child_id = :childId AND session_id = :sessionId", nativeQuery = true)
  int release(@Param("childId") String childId, @Param("sessionId") String sessionId);

  /** One child's game let go, whoever holds it (that child's «Вийти на всіх пристроях»). */
  @Modifying
  @Query(value = "DELETE FROM wk_game_locks WHERE child_id = :childId", nativeQuery = true)
  int releaseChild(@Param("childId") String childId);

  /** Every game of a family let go (`Вийти на всіх пристроях`). */
  @Modifying
  @Query(value = "DELETE FROM wk_game_locks WHERE child_id IN (SELECT id FROM wk_children WHERE parent_id = :parentId)", nativeQuery = true)
  int releaseAllOf(@Param("parentId") int parentId);
}
