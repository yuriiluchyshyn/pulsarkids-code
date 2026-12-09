package com.pulsarkids.api.mail.service.programmes;

import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.mail.service.notices.NoticeService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Inactive;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.data.MailLetter;
import com.pulsarkids.api.mail.data.MailLetterRepository;
import com.pulsarkids.api.mail.model.programmes.InactiveState;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.account.AccountErasureService;
import com.pulsarkids.api.service.i18n.Messages;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Accounts nobody opens (docs/specs/features/inactive-accounts.feature): a letter after 23 months, the whole erasure
 * after 24 and 30 days after the letter. Only an account surely on the free plan — Stripe out of reach or paying
 * switched off means «leave it». Off until the owner switches it on (`wk_settings`, row `inactive`).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class InactiveService {
  public static final String SETTING = "inactive";
  private static final String SINCE = "since";
  /** At most this many deleted in one pass: a mistake must not empty the database. */
  private static final int DELETED_A_PASS = 5;

  private final ParentRepository parents;
  private final MailLetterRepository letters;
  private final MailEntryRepository journal;
  private final MailOutbox outbox;
  private final AccountErasureService erasure;
  private final EngagementPerks perks;
  private final SettingsService siteSettings;
  private final Messages messages;
  private final TransactionTemplate tx;

  public record Programme(boolean on, Instant since) {}

  public Programme programme() {
    JsonNode kept = siteSettings.setting(SETTING);
    String since = Json.text(Json.at(kept, SINCE));
    return new Programme(Json.at(kept, Fields.ENABLED).asBoolean(false), since == null ? null : Instant.parse(since));
  }

  public Programme switchTo(boolean on, Instant now) {
    Programme was = programme();
    if (was.on() == on) return was;
    Instant since = on ? now : was.since();
    ObjectNode value = Json.object().put(Fields.ENABLED, on);
    if (since != null) value.put(SINCE, since.toString());
    siteSettings.setSetting(SETTING, value);
    return new Programme(on, since);
  }

  private static Instant seenOf(Parent parent) {
    Instant seen = parent.getLastSeenAt();
    return seen == null || seen.isBefore(parent.getCreatedAt()) ? parent.getCreatedAt() : seen;
  }

  private Inactive.Warning warningOf(Parent parent) {
    MailLetter last = tx.execute((status) -> letters.findFirstByParentIdAndKindOrderByIdDesc(parent.getId(), MailKind.INACTIVE.wire()).orElse(null));
    if (last == null) return null;
    boolean returned = Boolean.TRUE.equals(tx.execute((status) -> journal.existsByParentIdAndKindAndStatusAndResendIdNotNullAndCreatedAtAfter(
        parent.getId(), MailKind.INACTIVE.wire(), MailStatus.FAILED.wire(), last.getCreatedAt())));
    return new Inactive.Warning(Wire.of(MailStatus.class, last.getStatus()), last.getCreatedAt(), last.getSentAt(), returned);
  }

  private InactiveState stateOf(Parent parent, Instant now) {
    // A demo is not warned: unused, it is deleted after 30 days (`DemoService.sweep`).
    return parent.isDisabled() || !parent.isConfirmed() ? InactiveState.ACTIVE : Inactive.stateOf(seenOf(parent), warningOf(parent), now);
  }

  /** One pass of the scheduler; answers how many accounts were deleted. */
  public synchronized int pass(Instant now) {
    if (!programme().on()) return 0;
    int deleted = 0;
    for (Parent parent : tx.execute((status) -> parents.findAll())) {
      try {
        InactiveState state = stateOf(parent, now);
        if (state != InactiveState.WARN && state != InactiveState.DELETE) continue;
        if (!perks.free(parent.getId())) continue;
        if (state == InactiveState.WARN) warn(parent, now);
        else if (deleted < DELETED_A_PASS && delete(parent.getId(), now)) deleted++;
      } catch (RuntimeException err) {
        log.error("[inactive] account {}: {}", parent.getId(), err.getMessage());
      }
    }
    return deleted;
  }

  /** Looked at afresh: the family may have come back since the pass began. */
  private boolean delete(int parentId, Instant now) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null || stateOf(parent, now) != InactiveState.DELETE) return false;
    boolean gone = erasure.eraseAll(parentId);
    log.info("[inactive] account {} deleted: not opened since {}", parentId, seenOf(parent));
    return gone;
  }

  private void warn(Parent parent, Instant now) {
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    String day = NoticeService.day(Inactive.deleteAt(seenOf(parent), now), lang);
    String subject = messages.text(MailText.INACTIVE_SUBJECT.getKey(), lang);
    String body = messages.text(MailText.INACTIVE_BODY.getKey(), lang, day);
    String keep = messages.text(MailText.INACTIVE_KEEP.getKey(), lang);
    outbox.queue(MailOutbox.Letter.ofTemplate(MailKind.INACTIVE, parent.getId(), parent.getEmail(), lang, subject, body + "\n\n" + keep,
        MailTemplate.INACTIVE, Map.of("TITLE", MailHtml.escape(subject), "BODY", MailHtml.escape(body), "KEEP", MailHtml.escape(keep), "CABINET_URL", MailLinks.cabinet(),
        MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId()))));
  }

  /** The owner sends the letter that did not arrive once more. */
  public void again(int parentId, Instant now) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null) throw new HttpError(ApiError.PARENT_NOT_FOUND);
    if (stateOf(parent, now) != InactiveState.UNDELIVERED) throw new HttpError(ApiError.INVALID_REQUEST);
    warn(parent, now);
  }

  /** The accounts not opened for 23 months, with what comes next. */
  public Map<String, Object> overview(Instant now) {
    Programme programme = programme();
    List<Map<String, Object>> rows = new ArrayList<>();
    for (Parent parent : tx.execute((status) -> parents.findAll())) {
      Inactive.Warning warning = warningOf(parent);
      InactiveState state = stateOf(parent, now);
      if (state == InactiveState.ACTIVE) continue;
      Instant told = warning == null ? null : warning.sentAt();
      boolean counts = state == InactiveState.WARNED || state == InactiveState.DELETE;
      rows.add(Json.map(MailFields.PARENT_ID, parent.getId(), MailFields.ADDRESS, parent.getEmail(), MailFields.STATUS, state.wire(),
          MailFields.LAST_AT, Json.iso(seenOf(parent)), MailFields.SENT_AT, counts ? Json.iso(told) : null,
          MailFields.DUE_AT, counts ? Json.iso(Inactive.deleteAt(seenOf(parent), told)) : null,
          MailFields.KEPT, !perks.free(parent.getId())));
    }
    return Json.map(Fields.ENABLED, programme.on(), MailFields.SINCE, Json.iso(programme.since()), MailFields.ROWS, rows);
  }
}
