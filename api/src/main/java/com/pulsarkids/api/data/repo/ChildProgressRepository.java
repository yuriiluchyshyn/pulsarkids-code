package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.ChildProgress;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChildProgressRepository extends JpaRepository<ChildProgress, ChildProgress.Key> {
  @Query("SELECT p FROM ChildProgress p WHERE p.id.childId IN :childIds")
  List<ChildProgress> findOf(@Param("childIds") Collection<String> childIds);

  @Modifying
  @Query("DELETE FROM ChildProgress p WHERE p.id.childId = :childId")
  int deleteOf(@Param("childId") String childId);

  /** One step of one game set (the parents moved it in the cabinet), whatever was there. */
  @Modifying
  @Query(
      value = "INSERT INTO wk_child_progress (child_id, module_id, sub_id, step) VALUES (:childId, :moduleId, :subId, :step) "
          + "ON CONFLICT (child_id, module_id, sub_id) DO UPDATE SET step = EXCLUDED.step",
      nativeQuery = true)
  int setStep(@Param("childId") String childId, @Param("moduleId") String moduleId, @Param("subId") String subId, @Param("step") int step);
}
