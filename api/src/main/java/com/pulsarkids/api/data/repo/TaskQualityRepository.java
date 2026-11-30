package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.TaskQuality;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskQualityRepository extends JpaRepository<TaskQuality, TaskQuality.Key> {
  @Query("SELECT q FROM TaskQuality q WHERE q.id.childId = :childId AND q.id.weekKey >= :from ORDER BY q.id.weekKey, q.id.gameId")
  List<TaskQuality> since(@Param("childId") String childId, @Param("from") String from);

  @Modifying
  @Query(value = "INSERT INTO wk_task_quality (child_id, game_id, week_key, at_once, first_mistakes, repeat_mistakes) "
      + "VALUES (:childId, :gameId, :week, :atOnce, :first, :repeat) ON CONFLICT (child_id, game_id, week_key) DO UPDATE SET "
      + "at_once = wk_task_quality.at_once + :atOnce, first_mistakes = wk_task_quality.first_mistakes + :first, "
      + "repeat_mistakes = wk_task_quality.repeat_mistakes + :repeat", nativeQuery = true)
  void add(@Param("childId") String childId, @Param("gameId") String gameId, @Param("week") String week, @Param("atOnce") int atOnce,
      @Param("first") int first, @Param("repeat") int repeat);
}
