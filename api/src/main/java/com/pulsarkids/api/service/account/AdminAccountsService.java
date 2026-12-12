package com.pulsarkids.api.service.account;

import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.child.Activity;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.progress.ChildProgress;
import com.pulsarkids.api.data.child.progress.ChildProgressRepository;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.progress.ChildStats;
import com.pulsarkids.api.data.child.progress.ChildStatsRepository;
import com.pulsarkids.api.data.child.screen.ScreenTimeRepository;
import com.pulsarkids.api.data.child.screen.ScreenTimeRow;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.billing.subscription.allowance.DemoTerms;
import com.pulsarkids.api.service.demo.DemoService;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The owner's list of accounts, and what the owner switches for one: its voice, or the whole account. */
@Service
@RequiredArgsConstructor
public class AdminAccountsService {
  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildStatsRepository statsRepo;
  private final ChildProgressRepository progressRepo;
  private final ScreenTimeRepository screenRepo;
  private final DemoTerms demoTerms;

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
          AccountFields.NICKNAME, c.getNickname() == null ? "" : c.getNickname(),
          AccountFields.GENDER, c.getGender(),
          AccountFields.BIRTH_YEAR, c.getBirthYear(),
          AccountFields.BIRTH_MONTH, c.getBirthMonth(),
          AccountFields.THEME_ID, c.getThemeId(),
          Fields.CREATED_AT, Json.iso(c.getCreatedAt()),
          AccountFields.ARTIFACTS, st.getArtifacts(),
          AccountFields.TASKS_COMPLETED, st.getTasksCompleted(),
          AccountFields.HINTS_SURFACED, st.getHintsSurfaced(),
          AccountFields.PLAYED_TODAY_MINUTES, Json.tidy(sc.getMinutesUsedToday() + sc.getSessionElapsedMs() / 60_000.0),
          AccountFields.PLAYED_DAY, sc.getDayKey() == null ? "" : sc.getDayKey(),
          Fields.LAST_SESSION_ENDED_AT, sc.getLastSessionEndedAt(),
          AccountFields.LAST_PLAYED_AT, Activity.lastPlayedAt(sc.getLastHeartbeatAt(), sc.getLastSessionEndedAt()),
          AccountFields.PLAYING, Activity.isPlaying(sc.getLastHeartbeatAt(), now),
          Fields.PROGRESS, progressByChild.getOrDefault(c.getId(), Map.of())));
    }

    List<Map<String, Object>> accounts = new ArrayList<>();
    for (Parent p : parents.findAllByOrderByCreatedAtDesc()) {
      List<Map<String, Object>> kids = childrenByParent.getOrDefault(p.getId(), List.of());
      boolean playing = kids.stream().anyMatch((kid) -> Boolean.TRUE.equals(kid.get(AccountFields.PLAYING)));
      accounts.add(Json.map(
          Fields.ID, p.getId(),
          Fields.EMAIL, p.getEmail(),
          Fields.CREATED_AT, Json.iso(p.getCreatedAt()),
          // Null — a demo not confirmed yet; well after `createdAt` — a demo confirmed later (`accountKind` in the admin).
          AccountFields.CONFIRMED_AT, Json.iso(p.getConfirmedAt()),
          // An unconfirmed demo: the day it is deleted if nobody comes back, and the end of its every-game week.
          AccountFields.DEMO_WEEK_ENDS_AT, Json.iso(demoTerms.weekEnd(p)),
          AccountFields.DEMO_ENDS_AT, Json.iso(DemoService.endsAt(p)),
          // NULL key = an older row that shares its mailbox with another account.
          AccountFields.DUPLICATE_MAILBOX, p.getEmailKey() == null,
          AccountFields.DISABLED, p.isDisabled(),
          AccountFields.LAST_SEEN_AT, Json.iso(p.getLastSeenAt()),
          AccountFields.ONLINE, playing || Activity.isOnline(p.getLastSeenAt(), now),
          AccountFields.PLAYING, playing,
          AccountFields.SPEECH_OFF, p.isTtsOff(),
          AccountFields.SPEECH_KEY_ID, p.getTtsKeyId(),
          // The channel that brought the account; null for one registered without a label.
          AccountFields.SIGNUP, p.getSignupSource() == null || p.getSignupSource().isEmpty()
              ? null
              : Json.map(Fields.SOURCE, p.getSignupSource(), AccountFields.MEDIUM, p.getSignupMedium(), Fields.CAMPAIGN, p.getSignupCampaign(), Fields.LINK, p.getSignupLink()),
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
}
