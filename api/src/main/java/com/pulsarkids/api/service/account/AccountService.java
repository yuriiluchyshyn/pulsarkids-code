package com.pulsarkids.api.service.account;

import com.pulsarkids.api.service.billing.SubscriptionService;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.service.marketing.MarketingService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.child.Activity;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.child.Pins;
import com.pulsarkids.api.core.child.ScreenTime;
import com.pulsarkids.api.core.account.Source;
import com.pulsarkids.api.core.account.Journal;
import com.pulsarkids.api.data.child.Child;
import com.pulsarkids.api.data.child.ChildJournal;
import com.pulsarkids.api.data.child.ChildProgress;
import com.pulsarkids.api.data.child.ChildSettings;
import com.pulsarkids.api.data.child.ChildStats;
import com.pulsarkids.api.data.child.ChildTreasure;
import com.pulsarkids.api.data.child.Milestone;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.ScreenTimeRow;
import com.pulsarkids.api.data.child.ChildJournalRepository;
import com.pulsarkids.api.data.child.ChildProgressRepository;
import com.pulsarkids.api.data.child.ChildRepository;
import com.pulsarkids.api.data.child.ChildSettingsRepository;
import com.pulsarkids.api.data.child.ChildStatsRepository;
import com.pulsarkids.api.data.child.ChildTreasureRepository;
import com.pulsarkids.api.data.child.MilestoneRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.ScreenTimeRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.billing.ConsentBasis;
import com.pulsarkids.api.model.Currency;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Gender;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.HttpError;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Parent accounts, their children and the save.
 *
 * The client sends the save as one JSON object; here it is taken apart into
 * the normalised `wk_*` tables (`saveState`) and put together again
 * (`getState`). Adding a persisted field therefore touches the store types and
 * `migrateChild` on the client, and here the table (`db/schema.sql`), its entity
 * and both of those methods.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AccountService {
  private static final java.util.regex.Pattern COUNTRY_CODE = java.util.regex.Pattern.compile("^[a-z]{2}$");
  private final ParentRepository parents;
  private final org.springframework.context.ApplicationEventPublisher events;
  private final ChildRepository children;
  private final ChildSettingsRepository settingsRepo;
  private final ChildStatsRepository statsRepo;
  private final ChildProgressRepository progressRepo;
  private final ChildTreasureRepository treasureRepo;
  private final ChildJournalRepository journalRepo;
  private final MilestoneRepository milestoneRepo;
  private final ScreenTimeRepository screenRepo;
  private final Messages messages;
  private final SubscriptionService subscriptions;
  private final MarketingService marketing;

  // ---------------------------------------------------------------------------
  // Accounts
  // ---------------------------------------------------------------------------

  /** An account's address, or null for one that is not there. */
  @Transactional(readOnly = true)
  public String emailOf(int parentId) {
    return parents.findById(parentId).map(Parent::getEmail).orElse(null);
  }

  /** When an account was made, or null for one that is not there. */
  @Transactional(readOnly = true)
  public java.time.Instant createdAt(int parentId) {
    return parents.findById(parentId).map(Parent::getCreatedAt).orElse(null);
  }

  /** The account that owns this mailbox, however the address was typed (or null). */
  @Transactional(readOnly = true)
  public Parent findParentByEmail(String email) {
    return parents.findByMailbox(Emails.key(email), Emails.normalise(email)).orElse(null);
  }

  /**
   * Create the account for a mailbox. Safe against a double submit: if another
   * request created it a moment ago, that account is returned instead.
   * `source` is where the parent came from, when the browser knew (or null).
   */
  @Transactional
  public Parent createParent(String email, Source source) {
    Parent parent = insertParent(email, source);
    // Made by a sign-in: the address is proved (Auth0 lets in only a verified one).
    if (parent != null && !parent.isConfirmed()) {
      parent.setConfirmedAt(Instant.now());
      parents.save(parent);
    }
    return parent;
  }

  /**
   * A demo account (`email-demo-access.feature`): made from the address typed on the site, NOT confirmed — it plays on
   * the free plan, pays nothing and is deleted after 30 days unused, until the parents sign in through Auth0.
   */
  @Transactional
  public Parent createDemoParent(String email, Source source) {
    return insertParent(email, source);
  }

  /** The sign-up's answer about tips and offers in a request's body (`mailOffers`); null — the form had no tick. */
  public static Boolean mailOffersOf(JsonNode body) {
    JsonNode answer = Json.at(body, Fields.MAIL_OFFERS);
    return answer.isBoolean() ? answer.booleanValue() : null;
  }

  /**
   * What the sign-up said about letters: «don't want letters» left unticked is the consent to tips and offers, kept
   * with its moment and basis; ticked — tips, offers and news off. The report on the child is a letter of the service
   * and stays. Null — the form had no tick: the cabinet asks later.
   */
  @Transactional
  public void signupLetters(Parent parent, Boolean offers) {
    if (parent == null || offers == null) return;
    parent.setOfferConsentAt(offers ? Instant.now() : null);
    parent.setOfferConsentBasis(offers ? ConsentBasis.SIGNUP.wire() : null);
    parents.save(parent);
    events.publishEvent(new LettersAnswered(parent, offers));
  }

  /** The sign-up's answer about tips, offers and news: the mail module puts it in Brevo's lists (`MailSubscriptions`). */
  public record LettersAnswered(Parent parent, boolean offers) {}

  /** The demo account's address is proved now (Auth0): it stays with its children and play. True — it was a demo. */
  @Transactional
  public boolean confirm(Parent parent) {
    if (parent == null || parent.isConfirmed()) return false;
    parent.setConfirmedAt(Instant.now());
    parents.save(parent);
    return true;
  }

  /** Whether the account's address is proved (a demo's is not). */
  @Transactional(readOnly = true)
  public boolean isConfirmed(int parentId) {
    return parents.findById(parentId).map(Parent::isConfirmed).orElse(false);
  }

  private Parent insertParent(String email, Source source) {
    parents.insertIfAbsent(
        Emails.normalise(email),
        Emails.key(email),
        source == null ? null : source.source(),
        source == null ? null : source.medium(),
        source == null ? null : source.campaign(),
        source == null ? null : source.link());
    return parents.findByMailbox(Emails.key(email), Emails.normalise(email)).orElse(null);
  }

  /**
   * The country the parent signs up from (`GeoIp`): kept once — the first sign-in after it was unknown — and never
   * changed by later trips. A child's country is this one until the parent chooses another in the cabinet.
   */
  @Transactional
  public void rememberCountry(Parent parent, String country) {
    String code = countryCode(country == null ? null : Json.MAPPER.getNodeFactory().textNode(country));
    if (parent == null || parent.getCountry() != null || code == null) return;
    parent.setCountry(code);
    parents.save(parent);
  }

  /**
   * The language of a new account — the one the parent signed up in — so the cabinet, the digests and the letters
   * speak it from the start, on any device. Kept only while none is set: a choice made in the cabinet wins.
   */
  @Transactional
  public void rememberLang(Parent parent, com.pulsarkids.api.model.Lang lang) {
    if (parent == null || lang == null || parent.getLang() != null) return;
    parent.setLang(lang.wire());
    parents.save(parent);
  }

  /** A country code as stored: two latin letters, lower case; anything else — null. */
  static String countryCode(com.fasterxml.jackson.databind.JsonNode node) {
    if (node == null || !node.isTextual()) return null;
    String code = node.asText().strip().toLowerCase(java.util.Locale.ROOT);
    return COUNTRY_CODE.matcher(code).matches() ? code : null;
  }

  /** Admin: remove an account with all its children and their data. False for an unknown account. */
  @Transactional
  public boolean deleteParent(int parentId) {
    if (!parents.existsById(parentId)) return false;
    // The children's tables cascade from wk_children, and wk_children from wk_parents.
    parents.deleteById(parentId);
    return true;
  }

  /** Is a child nickname free across all accounts? `exceptParentId` (may be null) is not counted. */
  @Transactional(readOnly = true)
  public boolean isNicknameAvailable(String nickname, Integer exceptParentId) {
    String nick = nickname.strip().toLowerCase();
    return exceptParentId == null ? !children.nicknameTaken(nick) : !children.nicknameTakenByOther(nick, exceptParentId);
  }

  /**
   * The children a Family that ended was set to take with it, deleted for good with everything
   * of theirs (the tables cascade): `ids` null — every child (no plan after it); else those ids (down to Basic). As the
   * privacy policy says, deleting a child removes its data at once. Returns how many went.
   */
  @Transactional
  public int deleteChildren(int parentId, Collection<String> ids) {
    int deleted = ids == null ? children.deleteAllOf(parentId) : ids.isEmpty() ? 0 : children.deleteSome(parentId, ids);
    parents.findById(parentId).ifPresent((parent) -> {
      if (parent.getActiveChildId() != null && !children.existsByIdAndParentId(parent.getActiveChildId(), parentId)) parent.setActiveChildId(null);
    });
    return deleted;
  }

  /** The cards of «Хто грає?»: who plays in this family — no play, no settings. */
  @Transactional(readOnly = true)
  public List<Map<String, Object>> players(int parentId) {
    return children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map((c) -> Json.map(
        Fields.ID, c.getId(), Fields.NAME, c.getName(), Fields.NICKNAME, c.getNickname() == null ? "" : c.getNickname(),
        Fields.GENDER, c.getGender(), Fields.THEME_ID, c.getThemeId(), Fields.HAS_PIN, c.getPinHash() != null)).toList();
  }

  /** Whether this child profile belongs to this parent account. */
  @Transactional(readOnly = true)
  public boolean ownsChild(int parentId, String childId) {
    return children.existsByIdAndParentId(childId, parentId);
  }

  // ---------------------------------------------------------------------------
  // The save: out of the tables
  // ---------------------------------------------------------------------------

  private static <T> Map<String, List<T>> grouped(List<T> rows, java.util.function.Function<T, String> childId) {
    Map<String, List<T>> map = new HashMap<>();
    for (T row : rows) map.computeIfAbsent(childId.apply(row), (key) -> new ArrayList<>()).add(row);
    return map;
  }

  private Map<String, Object> assembleChild(
      Child row, ChildSettings s, ChildStats st, ScreenTimeRow sc, List<ChildProgress> progressRows, List<ChildTreasure> treasureRows, List<Milestone> milestoneRows, ChildJournal journal, int tzOffsetMin, SubscriptionService.Allowance allowance) {
    // Where the parents may not set the screen time, the child plays by the plan's — and is shown it.
    ScreenTime.Limits limits = allowance.limits(new ScreenTime.Limits(s.getSessionDurationMin(), s.getCooldownMin(), s.getMaxDailyMin()));
    if (s == null) s = new ChildSettings();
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

    Map<String, Object> profile = Json.map(Fields.NAME, row.getName(), Fields.NICKNAME, row.getNickname() == null ? "" : row.getNickname(), Fields.HAS_PIN, row.getPinHash() != null);
    profile.put(Fields.EMAIL, row.getEmail() == null ? "" : row.getEmail());
    profile.put(Fields.PASSWORD, row.getPassword() == null ? "" : row.getPassword());
    // Not known — the field is not there at all (the client tells that from null).
    if (row.getBirthYear() != null) profile.put(Fields.BIRTH_YEAR, row.getBirthYear());
    if (row.getBirthMonth() != null) profile.put(Fields.BIRTH_MONTH, row.getBirthMonth());
    profile.put(Fields.GENDER, row.getGender());

    Map<String, Object> settings = Json.map(
        Fields.SOUND_ON, s.isSoundOn(),
        Fields.VOICE_ON, s.isVoiceOn(),
        Fields.SHOW_TEXT, s.isShowText(),
        Fields.COMPANION_SPEED, s.getCompanionSpeed(),
        Fields.CELEBRATION, s.getCelebration(),
        Fields.GAME_MODE, s.getGameMode(),
        Fields.MIN_TASKS_PER_LEVEL, s.getMinTasksPerLevel(),
        Fields.CHOICES_GRID_SIZE, s.getChoicesGridSize(),
        Fields.TTS_BUTTONS, s.isTtsButtons(),
        Fields.COUNTRY, s.getCountry(),
        Fields.FUN_FACTS, s.isFunFacts(),
        Fields.CURRENCY, s.getCurrency() == null ? Currency.DEFAULT.wire() : s.getCurrency());
    if (s.getCurrencyChosen() != null) settings.put(Fields.CURRENCY_CHOSEN, s.getCurrencyChosen());
    settings.put(Fields.GAME_LANG, s.getGameLang());
    settings.put(Fields.VOICE_LANG, s.getVoiceLang());
    settings.put(Fields.HIDDEN_GAMES, s.getHiddenGames() != null && s.getHiddenGames().isArray() ? s.getHiddenGames() : Json.array());
    settings.put(Fields.VOICE, s.getVoice() != null && !s.getVoice().isNull() ? s.getVoice() : Json.object());
    settings.put(Fields.TIME_CONTROL, Json.map(
        Fields.SESSION_DURATION_MINUTES, limits.sessionMin(),
        Fields.COOLDOWN_MINUTES, limits.cooldownMin(),
        Fields.MAX_DAILY_MINUTES, limits.maxDailyMin()));

    List<String> treasures = new ArrayList<>();
    for (ChildTreasure t : treasureRows) treasures.add(t.getId().treasureKey());
    List<Map<String, Object>> milestones = new ArrayList<>();
    for (Milestone m : milestoneRows) milestones.add(Json.map(Fields.ID, m.getId().milestoneId(), Fields.AMOUNT, m.getAmount(), Fields.REWARD, m.getReward()));

    return Json.map(
        Fields.ID, row.getId(),
        Fields.PROFILE, profile,
        Fields.THEME_ID, row.getThemeId(),
        Fields.ARTIFACTS, st.getArtifacts(),
        Fields.TASKS_COMPLETED, st.getTasksCompleted(),
        Fields.HINTS_SURFACED, st.getHintsSurfaced(),
        Fields.PROGRESS, progress,
        Fields.TREASURES, treasures,
        Fields.MILESTONES, milestones,
        Fields.SETTINGS, settings,
        Fields.JOURNALS, journal != null && journal.getJournals() != null && journal.getJournals().isObject() ? journal.getJournals() : Json.object(),
        Fields.SCREEN_TIME, Json.map(
            Fields.DAY_KEY, rested.dayKey(),
            Fields.MINUTES_USED_TODAY, Json.tidy(rested.minutesUsedToday()),
            Fields.SESSION_ELAPSED_MS, Json.tidy(rested.sessionElapsedMs()),
            // Never running on load: the client opens a segment via /session/start.
            Fields.SESSION_STARTED_AT, null,
            Fields.COOLDOWN_UNTIL, rested.cooldownUntil(),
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
      SubscriptionService.Allowance allowance = subscriptions.allowanceOf(userId);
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
    Map<String, Object> state = Json.map(Fields.CHILDREN, assembled, Fields.ACTIVE_CHILD_ID, onlyChild == null ? parent.getActiveChildId() : onlyChild, Fields.PARENT_LANG, parent.getLang());
    // Where the account signed up from — only when known: the save keeps its shape otherwise.
    if (parent.getCountry() != null) state.put(Fields.PARENT_COUNTRY, parent.getCountry());
    state.put(Fields.CHILD_WIZARD_OFF, parent.isChildWizardOff());
    state.put(Fields.PLAN_OFFER_OFF, parent.isPlanOfferOff());
    state.put(Fields.LOGINS, parent.getLogins());
    // A demo account: the cabinet asks to confirm the address before paying.
    state.put(Fields.CONFIRMED, parent.isConfirmed());
    // A demo's first week: every game until then (`SubscriptionService.allowanceOf`), the badge counts the days.
    Instant demoUntil = parent.isConfirmed() ? null : subscriptions.demoFullGamesUntilOf(parent);
    if (demoUntil != null) state.put(Fields.DEMO_FULL_GAMES_UNTIL, demoUntil.toString());
    return state;
  }

  // ---------------------------------------------------------------------------
  // The save: into the tables
  // ---------------------------------------------------------------------------

  private static String str(JsonNode node, String fallback) {
    return Json.present(node) ? node.asText() : fallback;
  }

  private static boolean bool(JsonNode node, boolean fallback) {
    return node != null && node.isBoolean() ? node.booleanValue() : fallback;
  }

  private static int whole(JsonNode node, int fallback) {
    if (!Json.present(node)) return fallback;
    double value = Json.number(node);
    return Double.isNaN(value) || Double.isInfinite(value) ? fallback : (int) Math.round(value);
  }

  private static Integer wholeOrNull(JsonNode node) {
    if (!Json.present(node)) return null;
    double value = Json.number(node);
    return Double.isNaN(value) || Double.isInfinite(value) ? null : (int) Math.round(value);
  }

  /** A non-empty text, trimmed and lower-cased, or null. */
  private static String lowerOrNull(JsonNode node) {
    String text = Json.present(node) ? node.asText().strip().toLowerCase() : "";
    return text.isEmpty() ? null : text;
  }

  /** The code of a language of ours, or null. */
  private static String langCode(JsonNode node) {
    Lang lang = Wire.of(Lang.class, node);
    return lang == null ? null : lang.getCode();
  }

  /**
   * Treasure keys the parents set in the cabinet (interface tips, the microphone): the cabinet's save writes only
   * these of a child's treasures, a game's save keeps them as they are. Every other key is the child's play.
   */
  private static final Set<String> PARENT_FLAGS = Set.of("tips:on", "mic:on");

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
        tasks += whole(c.get(Fields.TASKS_COMPLETED), 0);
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
        String id = str(Json.at(c, Fields.ID), "").strip();
        // A child without an id cannot be kept; one listed twice is kept once.
        if (!id.isEmpty() && childIds.add(id)) kids.add(c);
      }
    }

    if (!childIds.isEmpty() && children.existsByIdInAndParentIdNot(childIds, userId)) throw new HttpError(ApiError.CHILD_ID_TAKEN);

    // The plan's room for children: a save that ADDS a child beyond it is refused whole. A save that only edits or
    // removes (an account that had more before the limit, or before a plan went down) is never refused for it.
    // What the plan allows besides: where the parents may not set goals or the screen time, what they send of those is ignored.
    SubscriptionService.Allowance allowance = subscriptions.allowanceOf(userId);
    Integer limit = allowance.children();
    if (limit != null && childIds.size() > limit) {
      Set<String> kept = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(userId).stream().map(Child::getId).collect(Collectors.toSet());
      if (!kept.containsAll(childIds)) throw new HttpError(ApiError.CHILD_LIMIT, Map.of(Fields.LIMIT, limit));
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
      parent.setActiveChildId(Json.text(Json.at(state, Fields.ACTIVE_CHILD_ID)));
      // Not chosen yet (null) — the column keeps what it had.
      String parentLang = langCode(Json.at(state, Fields.PARENT_LANG));
      if (parentLang != null) parent.setLang(parentLang);
      // The family's country, as the parent set it in the account's settings; absent — the column keeps what it had.
      String parentCountry = countryCode(Json.at(state, Fields.PARENT_COUNTRY));
      if (parentCountry != null) parent.setCountry(parentCountry);
    }

    int index = 0;
    for (JsonNode c : kids) {
      String id = str(c.get(Fields.ID), "").strip();
      JsonNode p = Json.at(c, Fields.PROFILE);
      JsonNode s = Json.at(c, Fields.SETTINGS);
      JsonNode tc = Json.at(s, Fields.TIME_CONTROL);

      Child child = children.findById(id).orElseGet(() -> {
        Child made = new Child();
        made.setId(id);
        return made;
      });
      child.setParentId(userId);
      child.setSortIndex(index);
      child.setName(str(p.get(Fields.NAME), messages.of(Text.CHILD_DEFAULT_NAME, lang)));
      child.setNickname(lowerOrNull(p.get(Fields.NICKNAME)));
      child.setEmail(lowerOrNull(p.get(Fields.EMAIL)));
      // The PIN only ever comes in: a new one is hashed, none sent — the one kept stays.
      String pin = str(p.get(Fields.PIN), "");
      if (bool(p.get(Fields.CLEAR_PIN), false)) child.setPinHash(null);
      else if (Pins.isValid(pin) && !Pins.matches(pin, child.getPinHash())) child.setPinHash(Pins.hash(pin));
      child.setPassword(str(p.get(Fields.PASSWORD), ""));
      child.setGender(str(p.get(Fields.GENDER), Gender.GIRL.wire()));
      child.setBirthYear(wholeOrNull(p.get(Fields.BIRTH_YEAR)));
      child.setBirthMonth(wholeOrNull(p.get(Fields.BIRTH_MONTH)));
      // The theme is the child's choice in the game: the cabinet's save keeps it.
      if (!keepPlay.contains(id)) child.setThemeId(Json.present(c.get(Fields.THEME_ID)) ? c.get(Fields.THEME_ID).asText() : null);
      // The child must be in its table before the rows that point at it.
      children.saveAndFlush(child);

      ChildSettings settings = settingsRepo.findById(id).orElseGet(() -> {
        ChildSettings made = new ChildSettings();
        made.setChildId(id);
        return made;
      });
      settings.setSoundOn(bool(s.get(Fields.SOUND_ON), true));
      settings.setVoiceOn(bool(s.get(Fields.VOICE_ON), true));
      settings.setShowText(bool(s.get(Fields.SHOW_TEXT), true));
      settings.setCompanionSpeed(str(s.get(Fields.COMPANION_SPEED), Defaults.COMPANION_SPEED));
      settings.setCelebration(str(s.get(Fields.CELEBRATION), Defaults.CELEBRATION));
      settings.setGameMode(str(s.get(Fields.GAME_MODE), Defaults.GAME_MODE));
      settings.setMinTasksPerLevel(whole(s.get(Fields.MIN_TASKS_PER_LEVEL), Defaults.MIN_TASKS_PER_LEVEL));
      settings.setChoicesGridSize(whole(s.get(Fields.CHOICES_GRID_SIZE), Defaults.CHOICES_GRID_SIZE));
      settings.setVoice(Json.present(s.get(Fields.VOICE)) ? s.get(Fields.VOICE) : Json.object());
      ScreenTime.Limits asked = allowance.limits(new ScreenTime.Limits(
          whole(tc.get(Fields.SESSION_DURATION_MINUTES), Defaults.SESSION_MINUTES),
          whole(tc.get(Fields.COOLDOWN_MINUTES), Defaults.COOLDOWN_MINUTES),
          whole(tc.get(Fields.MAX_DAILY_MINUTES), Defaults.MAX_DAILY_MINUTES)));
      settings.setSessionDurationMin(asked.sessionMin());
      settings.setCooldownMin(asked.cooldownMin());
      settings.setMaxDailyMin(asked.maxDailyMin());
      settings.setTtsButtons(bool(s.get(Fields.TTS_BUTTONS), true));
      settings.setCountry(countryCode(s.get(Fields.COUNTRY)));
      settings.setFunFacts(bool(s.get(Fields.FUN_FACTS), true));
      settings.setCurrency(Wire.of(Currency.class, s.get(Fields.CURRENCY), Currency.DEFAULT).wire());
      settings.setGameLang(langCode(s.get(Fields.GAME_LANG)));
      settings.setVoiceLang(langCode(s.get(Fields.VOICE_LANG)));
      ArrayNode hidden = Json.array();
      JsonNode hiddenGames = s.get(Fields.HIDDEN_GAMES);
      if (hiddenGames != null && hiddenGames.isArray()) {
        for (JsonNode game : hiddenGames) {
          if (game.isTextual() && hidden.size() < Defaults.MAX_HIDDEN_GAMES) hidden.add(game.textValue());
        }
      }
      settings.setHiddenGames(hidden);
      JsonNode chosen = s.get(Fields.CURRENCY_CHOSEN);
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
        JsonNode milestonesNode = c.get(Fields.MILESTONES);
        if (milestonesNode != null && milestonesNode.isArray()) {
          int m = 0;
          for (JsonNode ms : milestonesNode) {
            int place = m++;
            String milestoneId = str(Json.at(ms, Fields.ID), "");
            if (milestoneId.isEmpty()) continue;
            int amount = whole(Json.at(ms, Fields.AMOUNT), 1);
            milestones.add(new Milestone(id, milestoneId, amount == 0 ? 1 : amount, str(Json.at(ms, Fields.REWARD), ""), place));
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
    child.setThemeId(Json.present(c.get(Fields.THEME_ID)) ? c.get(Fields.THEME_ID).asText() : null);
    children.save(child);
    JsonNode s = Json.at(c, Fields.SETTINGS);
    settingsRepo.findById(childId).ifPresent((settings) -> {
      settings.setSoundOn(bool(s.get(Fields.SOUND_ON), settings.isSoundOn()));
      settings.setVoiceOn(bool(s.get(Fields.VOICE_ON), settings.isVoiceOn()));
      settings.setShowText(bool(s.get(Fields.SHOW_TEXT), settings.isShowText()));
      settings.setTtsButtons(bool(s.get(Fields.TTS_BUTTONS), settings.isTtsButtons()));
      settingsRepo.save(settings);
    });
    screenRepo.insertIfAbsent(childId);
    writePlay(childId, c, true);
    String active = Json.text(Json.at(state, Fields.ACTIVE_CHILD_ID));
    if (active != null && children.findById(active).filter((k) -> k.getParentId() == userId).isPresent()) {
      parents.findById(userId).ifPresent((parent) -> parent.setActiveChildId(active));
    }
    log.info("[state] account {} game of {} saved: {} tasks, {} progress keys", userId, childId,
        whole(c.get(Fields.TASKS_COMPLETED), 0), Json.at(c, Fields.PROGRESS).size());
    return true;
  }

  /** A child's play, as a save carries it (theme aside): stars, progress, treasures, journals. `keepFlags`: the parents' treasure flags stay the server's. */
  private void writePlay(String id, JsonNode c, boolean keepFlags) {
    ChildStats stats = statsRepo.findById(id).orElseGet(() -> {
      ChildStats made = new ChildStats();
      made.setChildId(id);
      return made;
    });
    stats.setArtifacts(whole(c.get(Fields.ARTIFACTS), 0));
    stats.setTasksCompleted(whole(c.get(Fields.TASKS_COMPLETED), 0));
    stats.setHintsSurfaced(whole(c.get(Fields.HINTS_SURFACED), 0));
    statsRepo.save(stats);

    progressRepo.deleteOf(id);
    List<ChildProgress> progress = new ArrayList<>();
    JsonNode progressNode = c.get(Fields.PROGRESS);
    if (progressNode != null && progressNode.isObject()) {
      for (Map.Entry<String, JsonNode> entry : progressNode.properties()) {
        int colon = entry.getKey().indexOf(':');
        if (colon <= 0) continue;
        int step = whole(entry.getValue(), 1);
        progress.add(new ChildProgress(id, entry.getKey().substring(0, colon), entry.getKey().substring(colon + 1), step == 0 ? 1 : step));
      }
    }
    progressRepo.saveAll(progress);

    Set<String> treasureKeys = new LinkedHashSet<>();
    if (keepFlags) {
      for (String key : treasureRepo.keysOf(id)) if (PARENT_FLAGS.contains(key)) treasureKeys.add(key);
    }
    treasureRepo.deleteOf(id);
    JsonNode treasuresNode = c.get(Fields.TREASURES);
    if (treasuresNode != null && treasuresNode.isArray()) {
      for (JsonNode t : treasuresNode) {
        if (t.isTextual() && !t.textValue().isEmpty() && !(keepFlags && PARENT_FLAGS.contains(t.textValue()))) treasureKeys.add(t.textValue());
      }
    }
    treasureRepo.saveAll(treasureKeys.stream().map((key) -> new ChildTreasure(id, key)).toList());

    // The journals: written only when they changed, as most saves are of something else. A save
    // without the field is from a game older than the journals, and must not wipe them.
    JsonNode journals = Journal.sanitize(c.get(Fields.JOURNALS));
    ChildJournal journal = c.has(Fields.JOURNALS) ? journalRepo.findById(id).orElse(null) : null;
    if (c.has(Fields.JOURNALS) && (journal == null ? !journals.isEmpty() : !journals.equals(journal.getJournals()))) {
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
    for (JsonNode t : Json.at(c, Fields.TREASURES)) if (t.isTextual() && PARENT_FLAGS.contains(t.textValue())) sent.add(t.textValue());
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
      int step = whole(entry.getValue(), 1);
      progressRepo.setStep(id, entry.getKey().substring(0, colon), entry.getKey().substring(colon + 1), step == 0 ? 1 : step);
    }
  }

  // ---------------------------------------------------------------------------
  // Admin
  // ---------------------------------------------------------------------------

  /** The parent signed in once more. */
  @Transactional
  public void countLogin(int parentId) {
    parents.countLogin(parentId);
  }

  /** The parent's «never show again» of the first child's wizard; kept with the account, on every device. */
  @Transactional
  public void setChildWizardOff(int parentId, boolean off) {
    parents.findById(parentId).ifPresent(parent -> parent.setChildWizardOff(off));
  }

  /** The parent's «never show again» of the window of plans that opens by itself; kept with the account, on every device. */
  @Transactional
  public void setPlanOfferOff(int parentId, boolean off) {
    parents.findById(parentId).ifPresent(parent -> parent.setPlanOfferOff(off));
  }

  /** The account was just seen — its game or cabinet loaded or saved its state (`Activity`). */
  @Transactional
  public void markSeen(int parentId) {
    Instant now = Instant.now();
    parents.markSeen(parentId, now, now.minusMillis(Activity.SEEN_EVERY_MS));
  }

  /** Every account with its children, their progress and who is here now, newest first. */
  @Transactional(readOnly = true)
  public List<Map<String, Object>> listAccounts() {
    long now = System.currentTimeMillis();
    Map<String, ChildStats> stats = new HashMap<>();
    for (ChildStats s : statsRepo.findAll()) stats.put(s.getChildId(), s);
    Map<String, ScreenTimeRow> screen = new HashMap<>();
    for (ScreenTimeRow s : screenRepo.findAll()) screen.put(s.getChildId(), s);
    Map<String, Map<String, Object>> progressByChild = new HashMap<>();
    for (ChildProgress p : progressRepo.findAll()) {
      progressByChild.computeIfAbsent(p.getId().childId(), (key) -> new LinkedHashMap<>()).put(p.getId().moduleId() + ":" + p.getId().subId(), p.getStep());
    }

    Map<Integer, List<Map<String, Object>>> childrenByParent = new HashMap<>();
    for (Child c : children.findAllByOrderByParentIdAscSortIndexAscCreatedAtAsc()) {
      ChildStats st = stats.getOrDefault(c.getId(), new ChildStats());
      ScreenTimeRow sc = screen.getOrDefault(c.getId(), new ScreenTimeRow());
      childrenByParent.computeIfAbsent(c.getParentId(), (key) -> new ArrayList<>()).add(Json.map(
          Fields.ID, c.getId(),
          Fields.NAME, c.getName(),
          Fields.NICKNAME, c.getNickname() == null ? "" : c.getNickname(),
          Fields.GENDER, c.getGender(),
          Fields.BIRTH_YEAR, c.getBirthYear(),
          Fields.BIRTH_MONTH, c.getBirthMonth(),
          Fields.THEME_ID, c.getThemeId(),
          Fields.CREATED_AT, Json.iso(c.getCreatedAt()),
          Fields.ARTIFACTS, st.getArtifacts(),
          Fields.TASKS_COMPLETED, st.getTasksCompleted(),
          Fields.HINTS_SURFACED, st.getHintsSurfaced(),
          Fields.PLAYED_TODAY_MINUTES, Json.tidy(sc.getMinutesUsedToday() + sc.getSessionElapsedMs() / 60_000.0),
          Fields.PLAYED_DAY, sc.getDayKey() == null ? "" : sc.getDayKey(),
          Fields.LAST_SESSION_ENDED_AT, sc.getLastSessionEndedAt(),
          Fields.LAST_PLAYED_AT, Activity.lastPlayedAt(sc.getLastHeartbeatAt(), sc.getLastSessionEndedAt()),
          Fields.PLAYING, Activity.isPlaying(sc.getLastHeartbeatAt(), now),
          Fields.PROGRESS, progressByChild.getOrDefault(c.getId(), Map.of())));
    }

    List<Map<String, Object>> accounts = new ArrayList<>();
    for (Parent p : parents.findAllByOrderByCreatedAtDesc()) {
      List<Map<String, Object>> kids = childrenByParent.getOrDefault(p.getId(), List.of());
      boolean playing = kids.stream().anyMatch((kid) -> Boolean.TRUE.equals(kid.get(Fields.PLAYING)));
      accounts.add(Json.map(
          Fields.ID, p.getId(),
          Fields.EMAIL, p.getEmail(),
          Fields.CREATED_AT, Json.iso(p.getCreatedAt()),
          // Null — a demo not confirmed yet; well after `createdAt` — a demo confirmed later (`accountKind` in the admin).
          Fields.CONFIRMED_AT, Json.iso(p.getConfirmedAt()),
          // NULL key = an older row that shares its mailbox with another account.
          Fields.DUPLICATE_MAILBOX, p.getEmailKey() == null,
          Fields.DISABLED, p.isDisabled(),
          Fields.LAST_SEEN_AT, Json.iso(p.getLastSeenAt()),
          Fields.ONLINE, playing || Activity.isOnline(p.getLastSeenAt(), now),
          Fields.PLAYING, playing,
          Fields.SPEECH_OFF, p.isTtsOff(),
          Fields.SPEECH_KEY_ID, p.getTtsKeyId(),
          // The channel that brought the account; null for one registered without a label.
          Fields.SIGNUP, p.getSignupSource() == null || p.getSignupSource().isEmpty()
              ? null
              : Json.map(Fields.SOURCE, p.getSignupSource(), Fields.MEDIUM, p.getSignupMedium(), Fields.CAMPAIGN, p.getSignupCampaign(), Fields.LINK, p.getSignupLink()),
          Fields.CHILDREN, kids));
    }
    return accounts;
  }

  /** Switch the cloud voice on/off for one account. False for an unknown account. */
  @Transactional
  public boolean setSpeechOff(int parentId, boolean off) {
    Parent parent = parents.findById(parentId).orElse(null);
    if (parent == null) return false;
    parent.setTtsOff(off);
    return true;
  }

  /**
   * Admin: switch an account off or back on. A switched-off account keeps
   * everything it has, but nobody signs in to it and its save is out of reach
   * (`requireEnabled`). False for an unknown account.
   */
  @Transactional
  public boolean setDisabled(int parentId, boolean disabled) {
    Parent parent = parents.findById(parentId).orElse(null);
    if (parent == null) return false;
    parent.setDisabled(disabled);
    return true;
  }

  /** Refuses an account the owner switched off: 403 `account_disabled`. */
  @Transactional(readOnly = true)
  public void requireEnabled(int parentId) {
    if (parents.findById(parentId).map(Parent::isDisabled).orElse(false)) throw new HttpError(ApiError.ACCOUNT_DISABLED);
  }
}
