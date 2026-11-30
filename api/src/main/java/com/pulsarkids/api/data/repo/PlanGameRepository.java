package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.PlanGame;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface PlanGameRepository extends JpaRepository<PlanGame, PlanGame.Key> {
  @Modifying
  @Query("delete from PlanGame g where g.id.planId = ?1")
  void clear(String planId);
}
