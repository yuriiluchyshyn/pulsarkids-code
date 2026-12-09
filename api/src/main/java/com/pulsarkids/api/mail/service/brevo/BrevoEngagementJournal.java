package com.pulsarkids.api.mail.service.brevo;

import static com.pulsarkids.api.mail.service.brevo.BrevoSyncWords.NONE;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.service.engagement.EngagementService;
import com.pulsarkids.api.model.Wire;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Where a family is in the engagement letters: what Brevo says of its contact, the letters the server itself sent
 * before Brevo took them over, and a letter given up in the journal.
 */
@Slf4j
@Component
@RequiredArgsConstructor
class BrevoEngagementJournal {
  /** Why a letter of the programme was given up, as the journal («Пошта») shows it. */
  static final String NO_CODES = "no_promo_codes: Stripe gave no personal codes after " + (EngagementService.CODE_RETRIES + 1)
      + " tries; to try again, set ENGAGEMENT_LETTER_STATUS of the contact in Brevo to day_7_code_needed";

  private final TransactionTemplate tx;
  private final BrevoLists lists;
  private final MailEntryRepository journal;

  /** Where a contact Brevo has is in the engagement letters: its status and its engagement list. */
  EngagementService.Contact contactOf(JsonNode contact) {
    if (contact == null) return EngagementService.Contact.NONE;
    EngagementStatus status = Wire.of(EngagementStatus.class, contact.path("attributes").get(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name()));
    Set<Long> in = new HashSet<>();
    contact.path("listIds").forEach((id) -> in.add(id.asLong()));
    EngagementStep list = null;
    for (EngagementStep step : EngagementStep.values()) if (in.contains(lists.id(BrevoList.of(step)))) list = step;
    int tries = contact.path("attributes").path(BrevoAttribute.ENGAGEMENT_CODE_TRIES.name()).asInt(0);
    return new EngagementService.Contact(status, list, tries);
  }

  /**
   * The engagement letters the server itself sent before Brevo's automations took them over: they stand in the journal
   * (`wk_mail_log`, kinds `engagement_N`), and Brevo has no status for those families. The last one per account (all
   * accounts, or just `parent`); a migration — no letter of the programme enters the journal any more.
   */
  Map<Integer, EngagementStep> sentBefore(Integer parent) {
    List<String> kinds = java.util.Arrays.stream(EngagementStep.values()).map((step) -> step.getKind().wire()).toList();
    List<Object[]> rows = parent == null ? journal.sentOf(kinds)
        : journal.findByParentIdAndKindInOrderByCreatedAtAsc(parent, kinds).stream()
            .filter((e) -> MailStatus.SENT.wire().equals(e.getStatus()) && MailDirection.OUT.wire().equals(e.getDirection()))
            .map((e) -> new Object[] {e.getParentId(), e.getKind()}).toList();
    Map<Integer, EngagementStep> last = new java.util.HashMap<>();
    for (Object[] row : rows) {
      Integer id = (Integer) row[0];
      EngagementStep step = EngagementStep.of((String) row[1]);
      if (step != null && (last.get(id) == null || step.ordinal() > last.get(id).ordinal())) last.put(id, step);
    }
    return last;
  }

  /** The letter `step` is given up for want of codes: a failed row in the journal, so the owner sees it in «Пошта». */
  void gaveUp(Parent parent, EngagementStep step) {
    try {
      tx.executeWithoutResult((status) -> {
        com.pulsarkids.api.mail.data.MailEntry entry = new com.pulsarkids.api.mail.data.MailEntry();
        entry.setDirection(MailDirection.OUT.wire());
        entry.setKind(step.getKind().wire());
        entry.setAddress(parent.getEmail().toLowerCase(Locale.ROOT));
        entry.setParentId(parent.getId());
        entry.setSubject(BrevoList.of(step).getTitle());
        entry.setStatus(MailStatus.FAILED.wire());
        entry.setError(NO_CODES);
        journal.save(entry);
      });
    } catch (RuntimeException err) {
      log.error("[engagement] account {}: the given-up letter of {} is not in the journal: {}", parent.getId(), step.wire(), err.getMessage());
    }
  }

  /** A contact with no status and no list whose last letter the server sent before the switch: it goes on after that letter. */
  static EngagementService.Contact carried(EngagementService.Contact contact, EngagementStep before) {
    if (before == null || contact.status() != null || contact.list() != null) return contact;
    return new EngagementService.Contact(EngagementStatus.sent(before), null);
  }
}
