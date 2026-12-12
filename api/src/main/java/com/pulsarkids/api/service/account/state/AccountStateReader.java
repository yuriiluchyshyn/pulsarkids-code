package com.pulsarkids.api.service.account.state;

import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.common.json.Json;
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
import com.pulsarkids.api.data.child.screen.ScreenTimeRow;
import com.pulsarkids.api.model.Currency;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.core.billing.subscription.Allowance;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The save put together again out of the normalised `wk_*` tables (`getState`) — the client gets it as one JSON
 * object. A persisted field added touches the store types and `migrateChild` on the client, and here the table
 * (`db/schema.sql`), its entity, this reader and `AccountStateWriter`.
 */
@Service
@RequiredArgsConstructor
public class AccountStateReader {
  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildSettingsRepository settingsRepo;
  private final ChildStatsRepository statsRepo;
  private final ChildProgressRepository progressRepo;
  private final ChildTreasureRepository treasureRepo;
  private final ChildJournalRepository journalRepo;
  private final MilestoneRepository milestoneRepo;
  private final ScreenTimeRepository screenRepo;
  private final PlanAllowanceService allowances;

  private static <T> Map<String, List<T>> grouped(List<T> rows, java.util.function.Function<T, String> childId) {
    Map<String, List<T>> map = new HashMap<>();
    for (T row : rows) map.computeIfAbsent(childId.apply(row), (key) -> new ArrayList<>()).add(row);
    return map;
  }

  private Map<String, Object> assembleChild(
      Child row, ChildSettings s, ChildStats st, ScreenTimeRow sc, List<ChildProgress> progressRows, List<ChildTreasure> treasureRows, List<Milestone> milestoneRows, ChildJournal journal, int tzOffsetMin, Allowance allowance) {
    if (s == null) s = new ChildSettings();
    // Where the parents may not set the screen time, the child plays by the plan's — and is shown it.
    ScreenTime.Limits limits = allowance.limits(new ScreenTime.Limits(s.getSessionDurationMin(), s.getCooldownMin(), s.getMaxDailyMin()));
    if (st == null) st = new ChildStats();
    if (sc == null) sc = new ScreenTimeRow();

    Map<String, Object> progress = new LinkedHashMap<>();
    for (ChildProgress p : progressRows) progress.put(p.getId().moduleId() + ":" + p.getId().subId(), p.getStep());

    // What the gauge shows before a game opens. The row holds the day the child
    // last played: a new day (in the child's own time zone) starts with a full
    // tank, and the time away has already given some of today's tank back. The
    // row itself is updated by the next /session/start.
    long now = System.currentTimeMillis();
    ScreenTime.State rested = ScreenTime.refillIfRested(
        ScreenTime.peek(
            new ScreenTime.State(sc.getDayKey(), sc.getMinutesUsedToday(), sc.getSessionElapsedMs(), sc.getCooldownUntil(), sc.getLastSessionEndedAt(), sc.getLastHeartbeatAt()),
            now,
            tzOffsetMin),
        limits,
        now);

    Map<String, Object> profile = Json.map(Fields.NAME, row.getName(), AccountFields.NICKNAME, row.getNickname() == null ? "" : row.getNickname(), AccountFields.HAS_PIN, row.getPinHash() != null);
    profile.put(Fields.EMAIL, row.getEmail() == null ? "" : row.getEmail());
    profile.put(AccountFields.PASSWORD, row.getPassword() == null ? "" : row.getPassword());
    // Not known — the field is not there at all (the client tells that from null).
    if (row.getBirthYear() != null) profile.put(AccountFields.BIRTH_YEAR, row.getBirthYear());
    if (row.getBirthMonth() != null) profile.put(AccountFields.BIRTH_MONTH, row.getBirthMonth());
    profile.put(AccountFields.GENDER, row.getGender());

    Map<String, Object> settings = Json.map(
        AccountFields.SOUND_ON, s.isSoundOn(),
        AccountFields.VOICE_ON, s.isVoiceOn(),
        AccountFields.SHOW_TEXT, s.isShowText(),
        AccountFields.COMPANION_SPEED, s.getCompanionSpeed(),
        AccountFields.CELEBRATION, s.getCelebration(),
        AccountFields.GAME_MODE, s.getGameMode(),
        AccountFields.MIN_TASKS_PER_LEVEL, s.getMinTasksPerLevel(),
        AccountFields.CHOICES_GRID_SIZE, s.getChoicesGridSize(),
        AccountFields.TTS_BUTTONS, s.isTtsButtons(),
        Fields.COUNTRY, s.getCountry(),
        AccountFields.FUN_FACTS, s.isFunFacts(),
        Fields.CURRENCY, s.getCurrency() == null ? Currency.DEFAULT.wire() : s.getCurrency());
    if (s.getCurrencyChosen() != null) settings.put(AccountFields.CURRENCY_CHOSEN, s.getCurrencyChosen());
    settings.put(AccountFields.GAME_LANG, s.getGameLang());
    settings.put(AccountFields.VOICE_LANG, s.getVoiceLang());
    settings.put(AccountFields.HIDDEN_GAMES, s.getHiddenGames() != null && s.getHiddenGames().isArray() ? s.getHiddenGames() : Json.array());
    settings.put(AccountFields.VOICE, s.getVoice() != null && !s.getVoice().isNull() ? s.getVoice() : Json.object());
    settings.put(Fields.TIME_CONTROL, Json.map(
        AccountFields.SESSION_DURATION_MINUTES, limits.sessionMin(),
        AccountFields.COOLDOWN_MINUTES, limits.cooldownMin(),
        AccountFields.MAX_DAILY_MINUTES, limits.maxDailyMin()));

    List<String> treasures = new ArrayList<>();
    for (ChildTreasure t : treasureRows) treasures.add(t.getId().treasureKey());
    List<Map<String, Object>> milestones = new ArrayList<>();
    for (Milestone m : milestoneRows) milestones.add(Json.map(Fields.ID, m.getId().milestoneId(), Fields.AMOUNT, m.getAmount(), AccountFields.REWARD, m.getReward()));

    return Json.map(
        Fields.ID, row.getId(),
        AccountFields.PROFILE, profile,
        AccountFields.THEME_ID, row.getThemeId(),
        AccountFields.ARTIFACTS, st.getArtifacts(),
        AccountFields.TASKS_COMPLETED, st.getTasksCompleted(),
        AccountFields.HINTS_SURFACED, st.getHintsSurfaced(),
        Fields.PROGRESS, progress,
        AccountFields.TREASURES, treasures,
        AccountFields.MILESTONES, milestones,
        AccountFields.SETTINGS, settings,
        AccountFields.JOURNALS, journal != null && journal.getJournals() != null && journal.getJournals().isObject() ? journal.getJournals() : Json.object(),
        AccountFields.SCREEN_TIME, Json.map(
            Fields.DAY_KEY, rested.dayKey(),
            Fields.MINUTES_USED_TODAY, Json.tidy(rested.minutesUsedToday()),
            Fields.SESSION_ELAPSED_MS, Json.tidy(rested.sessionElapsedMs()),
            // Never running on load: the client opens a segment via /session/start.
            AccountFields.SESSION_STARTED_AT, null,
            AccountFields.COOLDOWN_UNTIL, rested.cooldownUntil(),
            // How long the child has been away: the screen goes on giving the tank back from here.
            Fields.RESTED_MS, ScreenTime.restedMs(rested, now),
            Fields.LAST_SESSION_ENDED_AT, sc.getLastSessionEndedAt()));
  }

  /**
   * Load a parent's whole save, reassembled into the client blob (or null for
   * an unknown account). `tzOffsetMin` is the device's `Date#getTimezoneOffset()`:
   * it says which day it is for the child. `onlyChild` — a child's session: its own profile and no one else's.
   */
  @Transactional(readOnly = true)
  public Map<String, Object> getState(int userId, int tzOffsetMin, String onlyChild) {
    Parent parent = parents.findById(userId).orElse(null);
    if (parent == null) return null;

    List<Child> rows = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(userId).stream().filter((c) -> onlyChild == null || c.getId().equals(onlyChild)).toList();
    List<Map<String, Object>> assembled = new ArrayList<>();
    if (!rows.isEmpty()) {
      Allowance allowance = allowances.allowanceOf(userId);
      List<String> ids = rows.stream().map((c) -> c.getId()).toList();
      Map<String, ChildSettings> settings = new HashMap<>();
      for (ChildSettings s : settingsRepo.findAllById(ids)) settings.put(s.getChildId(), s);
      Map<String, ChildStats> stats = new HashMap<>();
      for (ChildStats s : statsRepo.findAllById(ids)) stats.put(s.getChildId(), s);
      Map<String, ScreenTimeRow> screen = new HashMap<>();
      for (ScreenTimeRow s : screenRepo.findAllById(ids)) screen.put(s.getChildId(), s);
      Map<String, List<ChildProgress>> progress = grouped(progressRepo.findOf(ids), (p) -> p.getId().childId());
      Map<String, List<ChildTreasure>> treasures = grouped(treasureRepo.findOf(ids), (t) -> t.getId().childId());
      Map<String, List<Milestone>> milestones = grouped(milestoneRepo.findOf(ids), (m) -> m.getId().childId());
      Map<String, ChildJournal> journals = new HashMap<>();
      for (ChildJournal j : journalRepo.findAllById(ids)) journals.put(j.getChildId(), j);

      for (Child row : rows) {
        assembled.add(assembleChild(
            row,
            settings.get(row.getId()),
            stats.get(row.getId()),
            screen.get(row.getId()),
            progress.getOrDefault(row.getId(), List.of()),
            treasures.getOrDefault(row.getId(), List.of()),
            milestones.getOrDefault(row.getId(), List.of()),
            journals.get(row.getId()),
            tzOffsetMin,
            allowance));
      }
    }
    Map<String, Object> state = Json.map(Fields.CHILDREN, assembled, AccountFields.ACTIVE_CHILD_ID, onlyChild == null ? parent.getActiveChildId() : onlyChild, AccountFields.PARENT_LANG, parent.getLang());
    // Where the account signed up from — only when known: the save keeps its shape otherwise.
    if (parent.getCountry() != null) state.put(AccountFields.PARENT_COUNTRY, parent.getCountry());
    state.put(AccountFields.CHILD_WIZARD_OFF, parent.isChildWizardOff());
    state.put(AccountFields.PLAN_OFFER_OFF, parent.isPlanOfferOff());
    state.put(AccountFields.LOGINS, parent.getLogins());
    // A demo account: the cabinet asks to confirm the address before paying.
    state.put(AccountFields.CONFIRMED, parent.isConfirmed());
    // A demo's first week: every game until then (`PlanAllowanceService.allowanceOf`), the badge counts the days.
    Instant demoUntil = parent.isConfirmed() ? null : allowances.demoFullGamesUntilOf(parent);
    if (demoUntil != null) state.put(AccountFields.DEMO_FULL_GAMES_UNTIL, demoUntil.toString());
    return state;
  }
}
