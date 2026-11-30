package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.LockedInterest;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LockedInterestRepository extends JpaRepository<LockedInterest, LockedInterest.Key> {
  @Query("SELECT i FROM LockedInterest i WHERE i.id.childId IN :childIds")
  List<LockedInterest> findOf(@Param("childIds") Collection<String> childIds);

  @Modifying
  @Query(value = "INSERT INTO wk_blurred_game_interest (child_id, game_id, click_count) VALUES (:childId, :gameId, 1) "
      + "ON CONFLICT (child_id, game_id) DO UPDATE SET click_count = wk_blurred_game_interest.click_count + 1, last_clicked_at = now()", nativeQuery = true)
  void touch(@Param("childId") String childId, @Param("gameId") String gameId);

  /** The accounts with a game touched at least so many times. */
  @Query("SELECT DISTINCT c.parentId FROM Child c, LockedInterest i WHERE i.id.childId = c.id AND i.clickCount >= :atLeast")
  List<Integer> parentsWith(@Param("atLeast") int atLeast);
}
