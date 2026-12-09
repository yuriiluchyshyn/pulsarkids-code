package com.pulsarkids.api.mail.service.digest;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.progress.ChildFactRepository;
import com.pulsarkids.api.data.child.progress.ChildProgress;
import com.pulsarkids.api.data.child.progress.ChildProgressRepository;
import com.pulsarkids.api.data.child.progress.ChildStats;
import com.pulsarkids.api.data.child.progress.ChildStatsRepository;
import com.pulsarkids.api.data.child.progress.Milestone;
import com.pulsarkids.api.data.child.progress.MilestoneRepository;
import com.pulsarkids.api.data.speech.TaskQualityRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine;
import com.pulsarkids.api.mail.data.digest.DigestBase;
import com.pulsarkids.api.mail.data.digest.DigestBaseRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * What each child did in a week: its base (`wk_digest_base`), what it has now, the tasks' quality, its goal and the
 * facts told.
 */
@Component
@RequiredArgsConstructor
public class DigestWeeks {
  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final ChildProgressRepository progress;
  private final MilestoneRepository milestones;
  private final DigestBaseRepository bases;
  private final TaskQualityRepository quality;
  private final ChildFactRepository facts;
  private final TransactionTemplate tx;

  /** What children have now, by child id. */
  Map<String, Digest.Snapshot> snapshots(Collection<String> childIds) {
    Map<String, ChildStats> statsOf = stats.findAllById(childIds).stream().collect(Collectors.toMap(ChildStats::getChildId, Function.identity()));
    Map<String, Map<String, Integer>> steps = new HashMap<>();
    for (ChildProgress row : progress.findOf(childIds)) {
      ChildProgress.Key key = row.getId();
      if (!Digest.isPathStep(key.moduleId(), key.subId())) continue;
      steps.computeIfAbsent(key.childId(), (k) -> new HashMap<>()).put(Digest.stepKey(key.moduleId(), key.subId()), row.getStep());
    }
    Map<String, Digest.Snapshot> out = new HashMap<>();
    for (String id : childIds) {
      ChildStats s = statsOf.get(id);
      out.put(id, new Digest.Snapshot(s == null ? 0 : s.getTasksCompleted(), s == null ? 0 : s.getArtifacts(), steps.getOrDefault(id, Map.of())));
    }
    return out;
  }

  private static Digest.Snapshot snapshotOf(DigestBase base) {
    Map<String, Integer> steps = new HashMap<>();
    JsonNode kept = base.getSteps();
    if (kept != null) {
      for (Iterator<Map.Entry<String, JsonNode>> it = kept.fields(); it.hasNext(); ) {
        Map.Entry<String, JsonNode> e = it.next();
        if (e.getValue().isInt()) steps.put(e.getKey(), e.getValue().intValue());
      }
    }
    return new Digest.Snapshot(base.getTasksCompleted(), base.getArtifacts(), steps);
  }

  static DigestBase baseOf(String childId, Digest.Snapshot now, Instant at) {
    DigestBase base = new DigestBase();
    base.setChildId(childId);
    base.setTakenAt(at);
    base.setTasksCompleted(now.tasks());
    base.setArtifacts(now.artifacts());
    ObjectNode steps = Json.object();
    now.steps().forEach(steps::put);
    base.setSteps(steps);
    return base;
  }

  /** Every child with no base gets one now, so its first digest tells what was done from here on. */
  public int ensureBases() {
    return tx.execute((status) -> {
      List<String> missing = bases.childrenWithoutBase();
      if (missing.isEmpty()) return 0;
      Instant now = Instant.now();
      snapshots(missing).forEach((id, snap) -> bases.save(baseOf(id, snap, now)));
      return missing.size();
    });
  }

  /** Each child's week since its base (a child with no base yet counts from nothing it has not got now — an empty week). */
  List<ChildWeek> weeksOf(int parentId, String week) {
    List<Child> kids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId);
    if (kids.isEmpty()) return List.of();
    List<String> ids = kids.stream().map(Child::getId).toList();
    Map<String, Digest.Snapshot> now = snapshots(ids);
    Map<String, DigestBase> base = bases.findByChildIdIn(ids).stream().collect(Collectors.toMap(DigestBase::getChildId, Function.identity()));
    Map<String, Milestone> goal = new HashMap<>();
    for (Milestone m : milestones.findOf(ids)) goal.putIfAbsent(m.getId().childId(), m);
    Map<String, List<DigestNarrativeEngine.Played>> played = new HashMap<>();
    for (String id : ids) {
      played.put(id, quality.since(id, week).stream().map((row) -> new DigestNarrativeEngine.Played(row.getId().gameId(), row.getAtOnce(), row.getFirstMistakes(), row.getRepeatMistakes())).toList());
    }
    Map<String, List<String>> told = facts.of(ids).stream().collect(Collectors.groupingBy((fact) -> fact.getId().childId(), Collectors.mapping((fact) -> fact.getId().factId(), Collectors.toList())));
    List<ChildWeek> out = new ArrayList<>();
    for (Child kid : kids) {
      Digest.Snapshot current = now.get(kid.getId());
      Digest.Snapshot before = base.containsKey(kid.getId()) ? snapshotOf(base.get(kid.getId())) : current;
      out.add(new ChildWeek(kid, Digest.between(before, current), goal.get(kid.getId()), current, Digest.moved(before, current), played.get(kid.getId()), told.getOrDefault(kid.getId(), List.of())));
    }
    return out;
  }
}
