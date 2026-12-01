package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Mail;
import com.pulsarkids.api.core.PlanPerks;
import com.pulsarkids.api.data.entity.Child;
import com.pulsarkids.api.data.entity.ChildProgress;
import com.pulsarkids.api.data.entity.ChildStats;
import com.pulsarkids.api.data.entity.Milestone;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ChildProgressRepository;
import com.pulsarkids.api.data.repo.ChildRepository;
import com.pulsarkids.api.data.repo.ChildStatsRepository;
import com.pulsarkids.api.data.repo.MilestoneRepository;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.DigestBase;
import com.pulsarkids.api.mail.data.DigestBaseRepository;
import com.pulsarkids.api.mail.data.DigestLog;
import com.pulsarkids.api.mail.data.DigestLogRepository;
import com.pulsarkids.api.mail.model.DigestSubject;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.Messages;
import com.pulsarkids.api.service.SchemaService;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The weekly digest (spec v2.0 part 1): on Friday at 18:30 in the parent's time zone, one letter per account with a
 * block for every child — what the child did since the last digest (`wk_digest_base`), by galaxy. A week with nothing
 * done gets a short, calm letter (no guilt, no «misses you»). One letter a week (`wk_digest_log`); it is a
 * template in Resend, handed over from 17:30 and sent by Resend at its hour. Rules: `mail/core/Digest`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DigestService {
  private static final String JOIN = ", ";
  /** The template's alias in Resend, by language (`pulsar-kids-mail-templates/resend/digest.<lang>.html`). */
  private static final String TEMPLATE = "digest-";

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final ChildProgressRepository progress;
  private final MilestoneRepository milestones;
  private final DigestBaseRepository bases;
  private final DigestLogRepository logs;
  private final MailSender sender;
  private final Messages messages;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final PlanPerks perks;

  /** What children have now, by child id. */
  private Map<String, Digest.Snapshot> snapshots(Collection<String> childIds) {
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

  private static DigestBase baseOf(String childId, Digest.Snapshot now, Instant at) {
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
    schema.ensure();
    return tx.execute((status) -> {
      List<String> missing = bases.childrenWithoutBase();
      if (missing.isEmpty()) return 0;
      Instant now = Instant.now();
      snapshots(missing).forEach((id, snap) -> bases.save(baseOf(id, snap, now)));
      return missing.size();
    });
  }

  /** A child's part of a letter. */
  private record ChildWeek(Child child, Digest.Week week, Milestone goal) {}

  /** The letter of an account for the week since its children's bases, or empty when no child has ever played. */
  private Optional<Made> compose(Parent parent, List<ChildWeek> weeks, String to, MailKind kind) {
    List<ChildWeek> told = weeks.stream().filter((w) -> w.week().everPlayed()).toList();
    if (told.isEmpty()) return Optional.empty();
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    boolean quiet = told.stream().allMatch((w) -> w.week().quiet());
    String names = told.stream().map((w) -> w.child().getName()).collect(Collectors.joining(JOIN));
    String subject = quiet ? messages.text(MailText.DIGEST_SUBJECT_QUIET.getKey(), lang) : messages.text(MailText.DIGEST_SUBJECT.getKey(), lang, names);
    if (kind == MailKind.PREVIEW) subject = messages.text(MailText.PREVIEW_PREFIX.getKey(), lang, parent.getEmail()) + subject;

    StringBuilder body = new StringBuilder();
    for (ChildWeek w : told) {
      List<String> lines = new ArrayList<>();
      lines.add(w.child().getName());
      Digest.Week week = w.week();
      if (week.quiet()) {
        lines.add(messages.text(MailText.DIGEST_QUIET_CHILD.getKey(), lang, w.child().getName()));
      } else {
        lines.add(messages.text(MailText.DIGEST_TASKS.getKey(), lang, String.valueOf(week.tasks())));
        if (week.artifacts() > 0) lines.add(messages.text(MailText.DIGEST_ARTIFACTS.getKey(), lang, String.valueOf(week.artifacts())));
        for (Map.Entry<DigestSubject, Integer> s : week.steps().entrySet()) {
          lines.add(messages.text(MailText.DIGEST_STEPS.getKey(), lang, messages.text(s.getKey().textKey(), lang), String.valueOf(s.getValue())));
        }
        if (week.newGames() > 0) lines.add(messages.text(MailText.DIGEST_NEW_GAMES.getKey(), lang, String.valueOf(week.newGames())));
      }
      if (w.goal() != null) lines.add(messages.text(MailText.DIGEST_GOAL.getKey(), lang, w.goal().getReward(), String.valueOf(w.goal().getAmount())));
      String block = MailHtml.escape(String.join("\n", lines));
      // A template's variable holds so much; a family with more children than fit reads of the first ones.
      if (body.length() + block.length() + 2 > Mail.MAX_VARIABLE) break;
      if (!body.isEmpty()) body.append("\n\n");
      body.append(block);
    }
    Map<String, String> variables = Map.of(
        "INTRO", messages.text((quiet ? MailText.DIGEST_INTRO_QUIET : MailText.DIGEST_INTRO).getKey(), lang),
        "BODY", body.toString(),
        "CABINET_URL", MailLinks.cabinet(),
        "MANAGE_URL", MailLinks.manage(parent.getId()));
    return Optional.of(new Made(kind, to, TEMPLATE + lang.wire(), variables, subject,
        kind == MailKind.PREVIEW ? Map.of() : MailOutbox.oneClickHeaders(MailLinks.oneClick(parent.getId(), MailKind.DIGEST))));
  }

  /** A digest as Resend is given it: its template and what fills it. */
  private record Made(MailKind kind, String to, String template, Map<String, String> variables, String subject, Map<String, String> headers) {}

  private void send(Made made, Instant at) {
    sender.sendTemplate(made.kind(), made.to(), made.template(), made.variables(), made.subject(), made.variables().get("INTRO") + "\n\n" + made.variables().get("BODY"), made.headers(), at);
  }

  /** Each child's week since its base (a child with no base yet counts from nothing it has not got now — an empty week). */
  private List<ChildWeek> weeksOf(int parentId) {
    List<Child> kids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId);
    if (kids.isEmpty()) return List.of();
    List<String> ids = kids.stream().map(Child::getId).toList();
    Map<String, Digest.Snapshot> now = snapshots(ids);
    Map<String, DigestBase> base = bases.findByChildIdIn(ids).stream().collect(Collectors.toMap(DigestBase::getChildId, Function.identity()));
    Map<String, Milestone> goal = new HashMap<>();
    for (Milestone m : milestones.findOf(ids)) goal.putIfAbsent(m.getId().childId(), m);
    List<ChildWeek> out = new ArrayList<>();
    for (Child kid : kids) {
      Digest.Snapshot current = now.get(kid.getId());
      Digest.Snapshot before = base.containsKey(kid.getId()) ? snapshotOf(base.get(kid.getId())) : current;
      out.add(new ChildWeek(kid, Digest.between(before, current), goal.get(kid.getId())));
    }
    return out;
  }

  /**
   * One pass of the scheduler: every account that wants the digest, whose Friday evening it is and whose week has no
   * digest yet, gets one; its children's bases move to now. Answers how many letters went.
   */
  public int pass(Instant now) {
    schema.ensure();
    List<Parent> all = tx.execute((status) -> parents.findAll());
    int queued = 0;
    for (Parent parent : all) {
      if (!parent.isDigestEmails() || parent.isDisabled()) continue;
      ZoneId zone = Digest.zoneOf(parent.getTimeZone());
      if (!Digest.due(now, zone)) continue;
      String week = Digest.weekKey(now, zone);
      try {
        Boolean made = tx.execute((status) -> {
          if (logs.existsById(new DigestLog.Key(parent.getId(), week))) return null;
          List<ChildWeek> weeks = weeksOf(parent.getId());
          // The letter is Family's (Basic does not show progress): the week still closes, so a later upgrade tells only its own week.
          Optional<Made> letter = perks.progress(parent.getId()) ? compose(parent, weeks, parent.getEmail(), MailKind.DIGEST) : Optional.empty();
          List<String> ids = weeks.stream().map((w) -> w.child().getId()).toList();
          snapshots(ids).forEach((id, snap) -> bases.save(baseOf(id, snap, now)));
          logs.save(new DigestLog(parent.getId(), week, now));
          // Last: a letter Resend refused leaves the week open, and the next pass tries again.
          letter.ifPresent((digest) -> send(digest, Digest.sendAt(now, zone)));
          return letter.isPresent();
        });
        if (Boolean.TRUE.equals(made)) queued++;
      } catch (RuntimeException err) {
        log.error("[mail] digest of account {} not made: {}", parent.getId(), err.getMessage());
      }
    }
    if (queued > 0) log.info("[mail] {} weekly digests handed to Resend", queued);
    return queued;
  }

  /**
   * The owner looks at an account's digest as it would be now: mailed to the owner's mailbox (`FEEDBACK_TO`), the
   * week left alone. Answers false when there is nothing to tell or nowhere to send it.
   */
  public boolean preview(int parentId) {
    schema.ensure();
    String owner = Mail.ownerMailbox();
    if (owner.isEmpty()) return false;
    return Boolean.TRUE.equals(tx.execute((status) -> parents.findById(parentId)
        .flatMap((parent) -> compose(parent, weeksOf(parentId), owner, MailKind.PREVIEW))
        .map((letter) -> {
          send(letter, null);
          return true;
        }).orElse(false)));
  }
}
