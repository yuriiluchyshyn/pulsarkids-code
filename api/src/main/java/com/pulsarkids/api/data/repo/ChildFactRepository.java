package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.ChildFact;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChildFactRepository extends JpaRepository<ChildFact, ChildFact.Key> {
  @Query("SELECT f FROM ChildFact f WHERE f.id.childId IN :childIds ORDER BY f.toldAt DESC, f.id.factId")
  List<ChildFact> of(@Param("childIds") Collection<String> childIds);

  @Modifying
  @Query(value = "INSERT INTO wk_child_facts (child_id, fact_id, game_id) VALUES (:childId, :factId, :gameId) "
      + "ON CONFLICT (child_id, fact_id) DO UPDATE SET told_at = now()", nativeQuery = true)
  void tell(@Param("childId") String childId, @Param("factId") String factId, @Param("gameId") String gameId);

  @Modifying
  @Query("DELETE FROM ChildFact f WHERE f.id.childId IN :childIds")
  void forget(@Param("childIds") Collection<String> childIds);
}
