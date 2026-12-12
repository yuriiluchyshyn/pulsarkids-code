package com.pulsarkids.api.service.account.state;

import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.service.account.AccountService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.account.Journal;
import com.pulsarkids.api.core.child.Pins;
import com.pulsarkids.api.core.child.ScreenTime;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.progress.ChildJournal;
import com.pulsarkids.api.data.child.progress.ChildJournalRepository;
import com.pulsarkids.api.data.child.progress.ChildProgress;
import com.pulsarkids.api.data.child.progress.ChildProgressRepository;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.profile.ChildSettings;
import com.pulsarkids.api.data.child.profile.ChildSettingsRepository;
import com.pulsarkids.api.data.child.progress.ChildStats;
import com.pulsarkids.api.data.child.progress.ChildStatsRepository;
import com.pulsarkids.api.data.child.progress.ChildTreasure;
import com.pulsarkids.api.data.child.progress.ChildTreasureRepository;
import com.pulsarkids.api.data.child.progress.Milestone;
import com.pulsarkids.api.data.child.progress.MilestoneRepository;
import com.pulsarkids.api.data.child.screen.ScreenTimeRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Currency;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Gender;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.core.billing.subscription.Allowance;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import com.pulsarkids.api.service.i18n.Messages;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The save the client sends as one JSON object, taken apart into the normalised `wk_*` tables — the whole save
 * (`save`), or one game's play (`saveGame`); a save made on an older version is refused (`StateConflict`).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AccountStateWriter {
  /**
   * Treasure keys the parents set in the cabinet (interface tips, the microphone): the cabinet's save writes only
   * these of a child's treasures, a game's save keeps them as they are. Every other key is the child's play.
   */
  private static final Set<String> PARENT_FLAGS = Set.of("tips:on", "mic:on");

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildSettingsRepository settingsRepo;
  private final ChildStatsRepository statsRepo;
  private final ChildProgressRepository progressRepo;
  private final ChildTreasureRepository treasureRepo;
  private final ChildJournalRepository journalRepo;
  private final MilestoneRepository milestoneRepo;
  private final ScreenTimeRepository screenRepo;
  private final Messages messages;
  private final PlanAllowanceService allowances;

  /** What a save answers: when it was saved (ISO) and the save's new version. */
  public record Saved(String updatedAt, long version) {}

  /** A save made from an older copy than the server's (another tab or device saved since): `version` is the server's. */
  public static final class StateConflict extends RuntimeException {
    private final long version;

    public StateConflict(long version) {
      super("the save is at version " + version);
      this.version = version;
    }

    public long version() {
      return version;
    }
  }

  /** The save's version as it is now (0 for an unknown account). Read BEFORE the save itself, so a copy is never newer than its version says. */
  @Transactional(readOnly = true)
  public long stateVersion(int userId) {
    return parents.stateVersionOf(userId).orElse(0L);
  }

  /**
   * The cabinet's save (`cabinet` true) or a save of a game older than the save's kinds (false, taken whole as
   * before). The cabinet's save writes the family — the children listed, their profiles, settings and goals — and
   * never the play of a child already saved: progress, stars, treasures, journals, theme stay the server's
   * (docs/specs/features/one-game-session.feature, «Кабінет батьків ніколи не змінює прогрес дитини»). Only the
   * steps the parents moved themselves (`steps`: `{ childId: { "module:sub": step } }`) change a child's progress.
   *
   * Taken only when made from the version the server holds now (`expected`; null — any): two cabinet tabs cannot
   * put back each other's edits; `StateConflict` says which version the server has, nothing is changed. Every save
   * is logged with what it carried, so a lost progress can be traced (26.11.2026: a forgotten cabinet tab put a
   * child's 104 tasks back to 0).
   */
  @Transactional
  public Saved save(int userId, JsonNode state, Long expected, boolean cabinet, JsonNode steps, Lang lang) {
    if (parents.bumpStateVersion(userId, expected) == 0) {
      long now = stateVersion(userId);
      log.info("[state] account {} save refused: made from v{}, the server has v{}", userId, expected, now);
      throw new StateConflict(now);
    }
    String at = writeState(userId, state, lang, cabinet, steps);
    long version = stateVersion(userId);
    int kids = 0;
    int tasks = 0;
    int stepsSent = 0;
    JsonNode list = Json.at(state, Fields.CHILDREN);
    if (list.isArray()) {
      for (JsonNode c : list) {
        kids += 1;
        tasks += SaveValues.whole(c.get(AccountFields.TASKS_COMPLETED), 0);
        JsonNode progress = c.get(Fields.PROGRESS);
        if (progress != null && progress.isObject()) stepsSent += progress.size();
      }
    }
    log.info("[state] account {} {} saved v{} (from {}): {} child(ren), {} tasks, {} progress keys, steps moved {}",
        userId, cabinet ? "cabinet" : "unversioned copy", version, expected == null ? "any version" : "v" + expected, kids, tasks, stepsSent,
        steps == null || steps.isMissingNode() ? "{}" : steps);
    return new Saved(at, version);
  }

  /** A save of a game older than the save's kinds: the whole family, as before (`save` with `cabinet` false). */
  @Transactional
  public String saveState(int userId, JsonNode state, Lang lang) {
    return writeState(userId, state, lang, false, null);
  }

  /**
   * Replace a parent's save by decomposing the client blob into tables. Returns when it was saved (ISO). `lang` is
   * the language of the request — what a child without a name is called in. `cabinet`: the play of a child already
   * saved is kept (see `save`), `steps` moves single steps.
   *
   * A child's id is made by the browser, so it proves nothing: a save may only
   * name children that are new or already this account's. One that names a
   * child of ANOTHER account is refused whole (`CHILD_ID_TAKEN`) and changes
   * nothing — it used to move that child, with its progress and its login,
   * over to the account that sent it.
   */
  private String writeState(int userId, JsonNode state, Lang lang, boolean cabinet, JsonNode steps) {
    JsonNode list = Json.at(state, Fields.CHILDREN);
    List<JsonNode> kids = new ArrayList<>();
    Set<String> childIds = new LinkedHashSet<>();
    if (list.isArray()) {
      for (JsonNode c : list) {
        String id = SaveValues.str(Json.at(c, Fields.ID), "").strip();
        // A child without an id cannot be kept; one listed twice is kept once.
        if (!id.isEmpty() && childIds.add(id)) kids.add(c);
      }
    }

    if (!childIds.isEmpty() && children.existsByIdInAndParentIdNot(childIds, userId)) throw new HttpError(ApiError.CHILD_ID_TAKEN);

    // The plan's room for children: a save that ADDS a child beyond it is refused whole. A save that only edits or
    // removes (an account that had more before the limit, or before a plan went down) is never refused for it.
    // What the plan allows besides: where the parents may not set goals or the screen time, what they send of those is ignored.
    Allowance allowance = allowances.allowanceOf(userId);
    Integer limit = allowance.children();
    if (limit != null && childIds.size() > limit) {
      Set<String> kept = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(userId).stream().map(Child::getId).collect(Collectors.toSet());
      if (!kept.containsAll(childIds)) throw new HttpError(ApiError.CHILD_LIMIT, Map.of(AccountFields.LIMIT, limit));
    }

    // The cabinet's save keeps the play of every child already saved; a child it adds is saved whole.
    Set<String> keepPlay = cabinet
        ? children.findByParentIdOrderBySortIndexAscCreatedAtAsc(userId).stream().map(Child::getId).collect(Collectors.toSet())
        : Set.of();

    // The children the save no longer lists are gone — before anything is loaded.
    if (childIds.isEmpty()) children.deleteAllOf(userId);
    else children.deleteOthers(userId, childIds);

    Parent parent = parents.findById(userId).orElse(null);
    if (parent != null) {
      parent.setActiveChildId(Json.text(Json.at(state, AccountFields.ACTIVE_CHILD_ID)));
      // Not chosen yet (null) — the column keeps what it had.
      String parentLang = SaveValues.langCode(Json.at(state, AccountFields.PARENT_LANG));
      if (parentLang != null) parent.setLang(parentLang);
      // The family's country, as the parent set it in the account's settings; absent — the column keeps what it had.
      String parentCountry = AccountService.countryCode(Json.at(state, AccountFields.PARENT_COUNTRY));
      if (parentCountry != null) parent.setCountry(parentCountry);
    }

    int index = 0;
    for (JsonNode c : kids) {
      String id = SaveValues.str(c.get(Fields.ID), "").strip();
      JsonNode p = Json.at(c, AccountFields.PROFILE);
      JsonNode s = Json.at(c, AccountFields.SETTINGS);
      JsonNode tc = Json.at(s, Fields.TIME_CONTROL);

      Child child = children.findById(id).orElseGet(() -> {
        Child made = new Child();
        made.setId(id);
        return made;
      });
      child.setParentId(userId);
      child.setSortIndex(index);
      child.setName(SaveValues.str(p.get(Fields.NAME), messages.of(Text.CHILD_DEFAULT_NAME, lang)));
      child.setNickname(SaveValues.lowerOrNull(p.get(AccountFields.NICKNAME)));
      child.setEmail(SaveValues.lowerOrNull(p.get(Fields.EMAIL)));
      // The PIN only ever comes in: a new one is hashed, none sent — the one kept stays.
      String pin = SaveValues.str(p.get(Fields.PIN), "");
      if (SaveValues.bool(p.get(AccountFields.CLEAR_PIN), false)) child.setPinHash(null);
      else if (Pins.isValid(pin) && !Pins.matches(pin, child.getPinHash())) child.setPinHash(Pins.hash(pin));
      child.setPassword(SaveValues.str(p.get(AccountFields.PASSWORD), ""));
      child.setGender(SaveValues.str(p.get(AccountFields.GENDER), Gender.GIRL.wire()));
      child.setBirthYear(SaveValues.wholeOrNull(p.get(AccountFields.BIRTH_YEAR)));
      child.setBirthMonth(SaveValues.wholeOrNull(p.get(AccountFields.BIRTH_MONTH)));
      // The theme is the child's choice in the game: the cabinet's save keeps it.
      if (!keepPlay.contains(id)) child.setThemeId(Json.present(c.get(AccountFields.THEME_ID)) ? c.get(AccountFields.THEME_ID).asText() : null);
      // The child must be in its table before the rows that point at it.
      children.saveAndFlush(child);

      ChildSettings settings = settingsRepo.findById(id).orElseGet(() -> {
        ChildSettings made = new ChildSettings();
        made.setChildId(id);
        return made;
      });
      settings.setSoundOn(SaveValues.bool(s.get(AccountFields.SOUND_ON), true));
      settings.setVoiceOn(SaveValues.bool(s.get(AccountFields.VOICE_ON), true));
      settings.setShowText(SaveValues.bool(s.get(AccountFields.SHOW_TEXT), true));
      settings.setCompanionSpeed(SaveValues.str(s.get(AccountFields.COMPANION_SPEED), Defaults.COMPANION_SPEED));
      settings.setCelebration(SaveValues.str(s.get(AccountFields.CELEBRATION), Defaults.CELEBRATION));
      settings.setGameMode(SaveValues.str(s.get(AccountFields.GAME_MODE), Defaults.GAME_MODE));
      settings.setMinTasksPerLevel(SaveValues.whole(s.get(AccountFields.MIN_TASKS_PER_LEVEL), Defaults.MIN_TASKS_PER_LEVEL));
      settings.setChoicesGridSize(SaveValues.whole(s.get(AccountFields.CHOICES_GRID_SIZE), Defaults.CHOICES_GRID_SIZE));
      settings.setVoice(Json.present(s.get(AccountFields.VOICE)) ? s.get(AccountFields.VOICE) : Json.object());
      ScreenTime.Limits asked = allowance.limits(new ScreenTime.Limits(
          SaveValues.whole(tc.get(AccountFields.SESSION_DURATION_MINUTES), Defaults.SESSION_MINUTES),
          SaveValues.whole(tc.get(AccountFields.COOLDOWN_MINUTES), Defaults.COOLDOWN_MINUTES),
          SaveValues.whole(tc.get(AccountFields.MAX_DAILY_MINUTES), Defaults.MAX_DAILY_MINUTES)));
      settings.setSessionDurationMin(asked.sessionMin());
      settings.setCooldownMin(asked.cooldownMin());
      settings.setMaxDailyMin(asked.maxDailyMin());
      settings.setTtsButtons(SaveValues.bool(s.get(AccountFields.TTS_BUTTONS), true));
      settings.setCountry(AccountService.countryCode(s.get(Fields.COUNTRY)));
      settings.setFunFacts(SaveValues.bool(s.get(AccountFields.FUN_FACTS), true));
      settings.setCurrency(Wire.of(Currency.class, s.get(Fields.CURRENCY), Currency.DEFAULT).wire());
      settings.setGameLang(SaveValues.langCode(s.get(AccountFields.GAME_LANG)));
      settings.setVoiceLang(SaveValues.langCode(s.get(AccountFields.VOICE_LANG)));
      ArrayNode hidden = Json.array();
      JsonNode hiddenGames = s.get(AccountFields.HIDDEN_GAMES);
      if (hiddenGames != null && hiddenGames.isArray()) {
        for (JsonNode game : hiddenGames) {
          if (game.isTextual() && hidden.size() < Defaults.MAX_HIDDEN_GAMES) hidden.add(game.textValue());
        }
      }
      settings.setHiddenGames(hidden);
      JsonNode chosen = s.get(AccountFields.CURRENCY_CHOSEN);
      settings.setCurrencyChosen(chosen != null && chosen.isBoolean() ? chosen.booleanValue() : null);
      settingsRepo.save(settings);

      // Play time is server-owned (see ScreenTimeService): a save only makes sure
      // the row exists and never overwrites what the server has counted.
      screenRepo.insertIfAbsent(id);

      if (keepPlay.contains(id)) {
        writeParentFlags(id, c);
        moveSteps(id, Json.at(steps, id));
      } else {
        writePlay(id, c, false);
      }

      // The family's goals are the parents' to set only where the plan gives them that; otherwise the goals stay as they were.
      if (allowance.goals()) {
        milestoneRepo.deleteOf(id);
        List<Milestone> milestones = new ArrayList<>();
        JsonNode milestonesNode = c.get(AccountFields.MILESTONES);
        if (milestonesNode != null && milestonesNode.isArray()) {
          int m = 0;
          for (JsonNode ms : milestonesNode) {
            int place = m++;
            String milestoneId = SaveValues.str(Json.at(ms, Fields.ID), "");
            if (milestoneId.isEmpty()) continue;
            int amount = SaveValues.whole(Json.at(ms, Fields.AMOUNT), 1);
            milestones.add(new Milestone(id, milestoneId, amount == 0 ? 1 : amount, SaveValues.str(Json.at(ms, AccountFields.REWARD), ""), place));
          }
        }
        milestoneRepo.saveAll(milestones);
      }

      index += 1;
    }

    return Json.iso(Instant.now());
  }

  /**
   * A game's save: the play of the one child whose game this tab holds (`GameSessionService`) — theme, stars,
   * progress, treasures (the parents' flags stay the server's), journals, the sound settings the child switches in
   * the game, and which child plays. Nothing of the family: no child is added, removed or renamed, no goal or limit
   * changed. A child the account does not have is not saved (false).
   */
  @Transactional
  public boolean saveGame(int userId, String childId, JsonNode state) {
    Child child = children.findById(childId).filter((c) -> c.getParentId() == userId).orElse(null);
    if (child == null) return false;
    JsonNode c = null;
    for (JsonNode each : Json.at(state, Fields.CHILDREN)) if (childId.equals(Json.text(Json.at(each, Fields.ID)))) c = each;
    if (c == null) return false;
    child.setThemeId(Json.present(c.get(AccountFields.THEME_ID)) ? c.get(AccountFields.THEME_ID).asText() : null);
    children.save(child);
    JsonNode s = Json.at(c, AccountFields.SETTINGS);
    settingsRepo.findById(childId).ifPresent((settings) -> {
      settings.setSoundOn(SaveValues.bool(s.get(AccountFields.SOUND_ON), settings.isSoundOn()));
      settings.setVoiceOn(SaveValues.bool(s.get(AccountFields.VOICE_ON), settings.isVoiceOn()));
      settings.setShowText(SaveValues.bool(s.get(AccountFields.SHOW_TEXT), settings.isShowText()));
      settings.setTtsButtons(SaveValues.bool(s.get(AccountFields.TTS_BUTTONS), settings.isTtsButtons()));
      settingsRepo.save(settings);
    });
    screenRepo.insertIfAbsent(childId);
    writePlay(childId, c, true);
    String active = Json.text(Json.at(state, AccountFields.ACTIVE_CHILD_ID));
    if (active != null && children.findById(active).filter((k) -> k.getParentId() == userId).isPresent()) {
      parents.findById(userId).ifPresent((parent) -> parent.setActiveChildId(active));
    }
    log.info("[state] account {} game of {} saved: {} tasks, {} progress keys", userId, childId,
        SaveValues.whole(c.get(AccountFields.TASKS_COMPLETED), 0), Json.at(c, Fields.PROGRESS).size());
    return true;
  }

  /** A child's play, as a save carries it (theme aside): stars, progress, treasures, journals. `keepFlags`: the parents' treasure flags stay the server's. */
  private void writePlay(String id, JsonNode c, boolean keepFlags) {
    children.lock(id); // two saves of one child at once (two tabs, a save and its retry) take turns
    ChildStats stats = statsRepo.findById(id).orElseGet(() -> {
      ChildStats made = new ChildStats();
      made.setChildId(id);
      return made;
    });
    stats.setArtifacts(SaveValues.whole(c.get(AccountFields.ARTIFACTS), 0));
    stats.setTasksCompleted(SaveValues.whole(c.get(AccountFields.TASKS_COMPLETED), 0));
    stats.setHintsSurfaced(SaveValues.whole(c.get(AccountFields.HINTS_SURFACED), 0));
    statsRepo.save(stats);

    progressRepo.deleteOf(id);
    List<ChildProgress> progress = new ArrayList<>();
    JsonNode progressNode = c.get(Fields.PROGRESS);
    if (progressNode != null && progressNode.isObject()) {
      for (Map.Entry<String, JsonNode> entry : progressNode.properties()) {
        int colon = entry.getKey().indexOf(':');
        if (colon <= 0) continue;
        int step = SaveValues.whole(entry.getValue(), 1);
        progress.add(new ChildProgress(id, entry.getKey().substring(0, colon), entry.getKey().substring(colon + 1), step == 0 ? 1 : step));
      }
    }
    progressRepo.saveAll(progress);

    Set<String> treasureKeys = new LinkedHashSet<>();
    if (keepFlags) {
      for (String key : treasureRepo.keysOf(id)) if (PARENT_FLAGS.contains(key)) treasureKeys.add(key);
    }
    treasureRepo.deleteOf(id);
    JsonNode treasuresNode = c.get(AccountFields.TREASURES);
    if (treasuresNode != null && treasuresNode.isArray()) {
      for (JsonNode t : treasuresNode) {
        if (t.isTextual() && !t.textValue().isEmpty() && !(keepFlags && PARENT_FLAGS.contains(t.textValue()))) treasureKeys.add(t.textValue());
      }
    }
    treasureRepo.saveAll(treasureKeys.stream().map((key) -> new ChildTreasure(id, key)).toList());

    // The journals: written only when they changed, as most saves are of something else. A save
    // without the field is from a game older than the journals, and must not wipe them.
    JsonNode journals = Journal.sanitize(c.get(AccountFields.JOURNALS));
    ChildJournal journal = c.has(AccountFields.JOURNALS) ? journalRepo.findById(id).orElse(null) : null;
    if (c.has(AccountFields.JOURNALS) && (journal == null ? !journals.isEmpty() : !journals.equals(journal.getJournals()))) {
      if (journal == null) {
        journal = new ChildJournal();
        journal.setChildId(id);
      }
      journal.setJournals(journals);
      journal.setUpdatedAt(Instant.now());
      journalRepo.save(journal);
    }
  }

  /** The cabinet's save of a child already saved: of its treasures, only the parents' flags (`PARENT_FLAGS`) as sent. */
  private void writeParentFlags(String id, JsonNode c) {
    Set<String> sent = new LinkedHashSet<>();
    for (JsonNode t : Json.at(c, AccountFields.TREASURES)) if (t.isTextual() && PARENT_FLAGS.contains(t.textValue())) sent.add(t.textValue());
    Set<String> keys = new LinkedHashSet<>();
    for (String key : treasureRepo.keysOf(id)) if (!PARENT_FLAGS.contains(key)) keys.add(key);
    keys.addAll(sent);
    treasureRepo.deleteOf(id);
    treasureRepo.saveAll(keys.stream().map((key) -> new ChildTreasure(id, key)).toList());
  }

  /** The steps the parents moved in the cabinet: `{ "module:sub": step }`, each set as it says. */
  private void moveSteps(String id, JsonNode moved) {
    if (moved == null || !moved.isObject()) return;
    for (Map.Entry<String, JsonNode> entry : moved.properties()) {
      int colon = entry.getKey().indexOf(':');
      if (colon <= 0) continue;
      int step = SaveValues.whole(entry.getValue(), 1);
      progressRepo.setStep(id, entry.getKey().substring(0, colon), entry.getKey().substring(colon + 1), step == 0 ? 1 : step);
    }
  }
}
