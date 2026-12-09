package com.pulsarkids.api.mail.service.digest;

import com.pulsarkids.api.mail.service.brevo.BrevoLetters;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.content.FactBook;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.brevo.Mail;
import com.pulsarkids.api.core.perks.PlanPerks;
import com.pulsarkids.api.core.content.TalkBook;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.progress.ChildProgress;
import com.pulsarkids.api.data.child.progress.ChildStats;
import com.pulsarkids.api.data.child.progress.Milestone;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.progress.ChildFactRepository;
import com.pulsarkids.api.data.child.progress.ChildProgressRepository;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.progress.ChildStatsRepository;
import com.pulsarkids.api.data.child.progress.MilestoneRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.speech.TaskQualityRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.digest.DigestBase;
import com.pulsarkids.api.mail.data.digest.DigestBaseRepository;
import com.pulsarkids.api.mail.data.digest.DigestLog;
import com.pulsarkids.api.mail.data.digest.DigestLogRepository;
import com.pulsarkids.api.mail.model.digest.DigestSubject;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Gender;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.i18n.Messages;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The weekly digest (spec v2.0 part 1): on Friday at 18:30 in the parent's time zone, one letter per account with a
 * story of every child (`mail/core/DigestNarrativeEngine`) — what the child did since the last digest (`wk_digest_base`), how
 * the tasks of the ISO week went (`wk_task_quality`) and the facts told (`wk_child_facts`, forgotten once the letter is made). A week with nothing
 * done gets a short, calm letter (no guilt, no «misses you»). One letter a week (`wk_digest_log`): from 18:30 its
 * words go on the family's contact and Brevo's automation «Звіт тижня» sends it (`BrevoLetters`). Rules: `mail/core/Digest`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DigestService {
  private static final String JOIN = ", ";
  private static final String INTRO = "INTRO";
  private static final String STORY = "STORY";
  private static final String FOCUS_TITLE = "FOCUS_TITLE";
  private static final String FOCUS = "FOCUS";
  private static final String TALK = "TALK";
  private static final String NUMBERS = "NUMBERS";

  private final ParentRepository parents;
  private final MailSwitches switches;
  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final ChildProgressRepository progress;
  private final MilestoneRepository milestones;
  private final DigestBaseRepository bases;
  private final DigestLogRepository logs;
  private final TaskQualityRepository quality;
  private final ChildFactRepository facts;
  private final BrevoLetters letters;
  private final Messages messages;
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
    return tx.execute((status) -> {
      List<String> missing = bases.childrenWithoutBase();
      if (missing.isEmpty()) return 0;
      Instant now = Instant.now();
      snapshots(missing).forEach((id, snap) -> bases.save(baseOf(id, snap, now)));
      return missing.size();
    });
  }

  /** A child's part of a letter. */
  private record ChildWeek(Child child, Digest.Week week, Milestone goal, Digest.Snapshot now, Map<String, Integer> moved, List<DigestNarrativeEngine.Played> played, List<String> facts) {}

  private DigestNarrativeEngine.Words wordsIn(Lang lang) {
    return new DigestNarrativeEngine.Words() {
      @Override
      public Lang lang() {
        return lang;
      }

      @Override
      public String say(MailText text, Object... holes) {
        return messages.text(text.getKey(), lang, holes);
      }

      @Override
      public String key(String key, Object... holes) {
        return messages.text(key, lang, holes);
      }

      @Override
      public Optional<TalkBook.Said> talk(String game, int level, String name, int gender, int pick) {
        return TalkBook.say(game, lang, level, name, gender, pick);
      }
    };
  }

  /** The week's counters of a child, a line each: the story is above them. */
  private String numbersOf(ChildWeek w, DigestNarrativeEngine.Words words) {
    Digest.Week week = w.week();
    List<String> lines = new ArrayList<>();
    if (!week.quiet()) {
      lines.add(words.say(MailText.DIGEST_TASKS, String.valueOf(week.tasks())));
      if (week.artifacts() > 0) lines.add(words.say(MailText.DIGEST_ARTIFACTS, String.valueOf(week.artifacts())));
      for (Map.Entry<DigestSubject, Integer> s : week.steps().entrySet()) {
        lines.add(words.say(MailText.DIGEST_STEPS, words.key(s.getKey().textKey()), String.valueOf(s.getValue())));
      }
      if (week.newGames() > 0) lines.add(words.say(MailText.DIGEST_NEW_GAMES, String.valueOf(week.newGames())));
    }
    if (w.goal() != null) lines.add(words.say(MailText.DIGEST_GOAL, w.goal().getReward(), String.valueOf(w.goal().getAmount())));
    return lines.isEmpty() ? "" : String.join("\n", lines);
  }

  /** The letter of an account for the week since its children's bases, or empty when no child has ever played. */
  private Optional<Made> compose(Parent parent, List<ChildWeek> weeks, String to, MailKind kind, String weekKey) {
    List<ChildWeek> told = weeks.stream().filter((w) -> w.week().everPlayed()).toList();
    if (told.isEmpty()) return Optional.empty();
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    DigestNarrativeEngine.Words words = wordsIn(lang);
    boolean quiet = told.stream().allMatch((w) -> w.week().quiet());
    String names = told.stream().map((w) -> w.child().getName()).collect(Collectors.joining(JOIN));
    String subject = quiet ? words.say(MailText.DIGEST_SUBJECT_QUIET) : words.say(MailText.DIGEST_SUBJECT, names);
    if (kind == MailKind.PREVIEW) subject = words.say(MailText.PREVIEW_PREFIX, parent.getEmail()) + subject;

    boolean several = told.size() > 1;
    boolean hard = false;
    Map<String, String> parts = new LinkedHashMap<>();
    for (String part : List.of(STORY, FOCUS, TALK, NUMBERS)) parts.put(part, "");
    for (ChildWeek w : told) {
      DigestNarrativeEngine.Told says = DigestNarrativeEngine.tell(new DigestNarrativeEngine.Input(w.child().getName(), Wire.of(Gender.class, w.child().getGender()), w.week(), w.played(),
          textsOf(w.facts(), lang), w.now().steps(), w.moved(), (long) Objects.hash(w.child().getId(), weekKey)), words);
      Map<String, String> next = new LinkedHashMap<>();
      next.put(STORY, joined(parts.get(STORY), says.story()));
      next.put(FOCUS, joined(parts.get(FOCUS), several ? words.say(MailText.DIGEST_NAMED, w.child().getName(), says.focus()) : says.focus()));
      // A question for dinner about each child who played; a quiet week has one for the whole family.
      boolean asks = quiet ? parts.get(TALK).isEmpty() : !w.week().quiet();
      String question = several && !quiet ? w.child().getName() + "\n" + says.talk() : says.talk();
      next.put(TALK, asks ? joined(parts.get(TALK), question) : parts.get(TALK));
      String numbers = numbersOf(w, words);
      next.put(NUMBERS, numbers.isEmpty() ? parts.get(NUMBERS) : joined(parts.get(NUMBERS), w.child().getName() + "\n" + numbers));
      // A template's variable holds so much; a family with more children than fit reads of the first ones.
      if (next.values().stream().anyMatch((text) -> text.length() > Mail.MAX_VARIABLE)) break;
      parts.putAll(next);
      hard |= says.hard();
    }
    Map<String, String> variables = new LinkedHashMap<>(parts);
    variables.put(INTRO, words.say(quiet ? MailText.DIGEST_INTRO_QUIET : MailText.DIGEST_INTRO));
    variables.put(FOCUS_TITLE, words.say(quiet ? MailText.DIGEST_TITLE_QUIET : hard ? MailText.DIGEST_TITLE_REVIEW : MailText.DIGEST_TITLE_NEXT));
    variables.put("CABINET_URL", MailLinks.cabinet());
    variables.put("MANAGE_URL", MailLinks.manage(parent.getId()));
    return Optional.of(new Made(kind, to, lang, variables, subject));
  }

  /** The text put after what is there, escaped for the letter's HTML, as a paragraph of its own. */
  private static String joined(String before, String text) {
    if (text.isEmpty()) return before;
    return before.isEmpty() ? MailHtml.escape(text) : before + "\n\n" + MailHtml.escape(text);
  }

  private static List<String> textsOf(List<String> ids, Lang lang) {
    Map<String, String> texts = FactBook.texts(ids, lang);
    return ids.stream().map(texts::get).filter(Objects::nonNull).toList();
  }

  /** A digest as Brevo is given it: what fills its template (`MailTemplate.DIGEST`). */
  private record Made(MailKind kind, String to, Lang lang, Map<String, String> variables, String subject) {
    BrevoLetters.Letter letter() {
      return new BrevoLetters.Letter(kind, MailTemplate.DIGEST, to, variables, subject, textOf(this));
    }
  }

  /** The letter's text twin: as the journal keeps it and as a mail client without HTML shows it. */
  private static String textOf(Made made) {
    return Stream.of(INTRO, STORY, FOCUS_TITLE, FOCUS, TALK, NUMBERS).map(made.variables()::get).filter((part) -> !part.isEmpty()).collect(Collectors.joining("\n\n"));
  }

  /** Each child's week since its base (a child with no base yet counts from nothing it has not got now — an empty week). */
  private List<ChildWeek> weeksOf(int parentId, String week) {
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

  /**
   * One pass of the scheduler: every account that wants the digest, whose Friday evening it is and whose week has no
   * digest yet, gets one; its children's bases move to now. Answers how many letters went.
   */
  public int pass(Instant now) {
    List<Parent> all = tx.execute((status) -> parents.findAll());
    int queued = 0;
    for (Parent parent : all) {
      if (parent.isDisabled() || !parent.isConfirmed()) continue;
      try {
        if (!switches.on(parent, MailSwitch.DIGEST)) continue;
      } catch (MailSwitches.Unavailable err) {
        // Brevo out of reach: no report goes without knowing it is wanted; the weeks stay open for the next pass.
        return queued;
      }
      ZoneId zone = Digest.zoneOf(parent.getTimeZone());
      // Brevo's automation sends at once: the letter is handed over from its hour (18:30), not before.
      if (!Digest.due(now, zone) || Digest.sendAt(now, zone) != null) continue;
      String week = Digest.weekKey(now, zone);
      try {
        Boolean made = tx.execute((status) -> {
          if (logs.existsById(new DigestLog.Key(parent.getId(), week))) return null;
          List<ChildWeek> weeks = weeksOf(parent.getId(), week);
          // The letter is Family's (Basic does not show progress): the week still closes, so a later upgrade tells only its own week.
          Optional<Made> letter = perks.progress(parent.getId()) ? compose(parent, weeks, parent.getEmail(), MailKind.DIGEST, week) : Optional.empty();
          List<String> ids = weeks.stream().map((w) -> w.child().getId()).toList();
          snapshots(ids).forEach((id, snap) -> bases.save(baseOf(id, snap, now)));
          if (!ids.isEmpty()) facts.forget(ids);
          logs.save(new DigestLog(parent.getId(), week, now));
          // Last: a letter Brevo did not take leaves the week open, and the next pass tries again.
          if (letter.isPresent() && !letters.hand(letter.get().letter())) throw new IllegalStateException("digest_not_handed");
          return letter.isPresent();
        });
        if (Boolean.TRUE.equals(made)) queued++;
      } catch (RuntimeException err) {
        log.error("[mail] digest of account {} not made: {}", parent.getId(), err.getMessage());
      }
    }
    if (queued > 0) log.info("[mail] {} weekly digests handed to Brevo's automation", queued);
    return queued;
  }

  /**
   * The owner looks at an account's digest as it would be now: mailed to the owner's mailbox (`FEEDBACK_TO`), the
   * week left alone. Answers false when there is nothing to tell or nowhere to send it.
   */
  public boolean preview(int parentId) {
    String owner = Mail.ownerMailbox();
    if (owner.isEmpty()) return false;
    return Boolean.TRUE.equals(tx.execute((status) -> parents.findById(parentId)
        .flatMap((parent) -> {
          String week = Digest.weekKey(Instant.now(), Digest.zoneOf(parent.getTimeZone()));
          return compose(parent, weeksOf(parentId, week), owner, MailKind.PREVIEW, week);
        })
        .map((letter) -> {
          letters.now(letter.letter(), letter.lang(), Map.of());
          return true;
        }).orElse(false)));
  }
}
