package com.pulsarkids.api.service.child;

import com.pulsarkids.api.model.child.ChildFields;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.time.Weeks;
import com.pulsarkids.api.core.content.FactBook;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.progress.ChildFactRepository;
import com.pulsarkids.api.data.plans.LockedInterestRepository;
import com.pulsarkids.api.data.speech.TaskQuality;
import com.pulsarkids.api.data.speech.TaskQualityRepository;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import com.pulsarkids.api.service.perks.DigestWanted;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/** What a child does that only the parents are told: closed games touched, how the tasks went, the facts told. */
@Service
@RequiredArgsConstructor
public class ActivityService {
  /** How many weeks of the tasks' quality the cabinet shows. */
  private static final int WEEKS = 8;

  private final LockedInterestRepository interest;
  private final TaskQualityRepository quality;
  private final ChildFactRepository facts;
  private final ParentRepository parents;
  private final DigestWanted digest;
  private final PlanAllowanceService allowances;
  private final TransactionTemplate tx;

  /** A child touched a closed game; one that is open in the plan is not counted. */
  public void touched(int parentId, String childId, String gameId) {
    if (!GameIndex.has(gameId) || allowances.allowanceOf(parentId).open(gameId)) return;
    tx.executeWithoutResult((status) -> interest.touch(childId, gameId));
  }

  /** Tasks done in one go of a game: without a mistake, with a first one, and the mistakes after it. */
  public void played(int parentId, String childId, String gameId, int atOnce, int first, int repeat) {
    String week = Weeks.key(Instant.now(), zoneOf(parentId));
    tx.executeWithoutResult((status) -> quality.add(childId, gameId, week, atOnce, first, repeat));
  }

  /** Facts told to a child, by the ids the game gives them; kept only where a weekly letter will retell them. */
  public void told(int parentId, String childId, String gameId, Collection<String> ids) {
    List<String> known = ids.stream().map(FactBook::kept).flatMap(Optional::stream).distinct().sorted().toList();
    if (known.isEmpty() || !allowances.allowanceOf(parentId).progress()) return;
    tx.executeWithoutResult((status) -> {
      if (!parents.findById(parentId).map(digest::digest).orElse(false)) return;
      known.forEach((id) -> facts.tell(childId, id, gameId));
    });
  }

  public List<Map<String, Object>> qualityOf(int parentId, String childId) {
    String from = Weeks.key(Instant.now().minus(java.time.Duration.ofDays(7L * (WEEKS - 1))), zoneOf(parentId));
    List<TaskQuality> rows = tx.execute((status) -> quality.since(childId, from));
    return rows.stream().map((row) -> Json.map(
        Fields.GAME, row.getId().gameId(),
        ChildFields.WEEK, row.getId().weekKey(),
        ChildFields.AT_ONCE, row.getAtOnce(),
        ChildFields.FIRST_MISTAKES, row.getFirstMistakes(),
        ChildFields.REPEAT_MISTAKES, row.getRepeatMistakes())).toList();
  }

  private java.time.ZoneId zoneOf(int parentId) {
    return Weeks.zoneOf(tx.execute((status) -> parents.findById(parentId).map(Parent::getTimeZone).orElse(null)));
  }
}
