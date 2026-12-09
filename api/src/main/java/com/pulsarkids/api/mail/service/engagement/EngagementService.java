package com.pulsarkids.api.mail.service.engagement;

import static com.pulsarkids.api.mail.service.engagement.EngagementWords.MANAGE_URL;

import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.progress.ChildStats;
import com.pulsarkids.api.data.child.progress.ChildStatsRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.engagement.EngagementBlock;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.model.Lang;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The engagement programme (docs/specs/features/engagement-letters.feature): five letters to a family on the free
 * plan, each in two wordings: for a family that plays and for one that has not begun. Brevo times and sends them: a
 * chain of automations «Залучення · день N», one a letter, each started by its own list; `forBrevo` decides who may get
 * them, writes each letter's words into the contact (`EngagementLetter`) and puts a family into the list of its next
 * letter. Where a family is lives only in Brevo (`EngagementStatus`). The server sends none of them itself.
 * The switch for everyone — `EngagementProgramme`; plans, numbers and personal codes — `core/perks/EngagementPerks`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EngagementService {
  /** How many more times the personal codes are tried after the first failure (a pass of `BrevoSync` each, 10 min apart). */
  public static final int CODE_RETRIES = 5;

  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final EngagementLetter letter;
  private final EngagementProgramme engagementProgramme;

  private int tasksOf(int parentId) {
    List<String> ids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map(Child::getId).toList();
    return stats.findAllById(ids).stream().mapToInt(ChildStats::getTasksCompleted).sum();
  }

  /**
   * What Brevo has of a family's contact: where it is in the letters (`ENGAGEMENT_LETTER_STATUS`, null — not begun) and
   * the engagement list it is in (null — none).
   */
  public record Contact(EngagementStatus status, EngagementStep list, int codeTries) {
    public static final Contact NONE = new Contact(null, null, 0);

    public Contact(EngagementStatus status, EngagementStep list) {
      this(status, list, 0);
    }
  }

  /**
   * What the server gives Brevo: `member` — may get the letters; `list` — the engagement list the contact must be in
   * (null — none: left all of them); `attributes` — the letters' words, and the new status when the server moved it;
   * `gaveUp` — the letter given up on just now for want of codes (null — none): the journal records it.
   */
  public record ForBrevo(boolean member, EngagementStep list, Map<String, Object> attributes, EngagementStep gaveUp) {
    public ForBrevo(boolean member, EngagementStep list, Map<String, Object> attributes) {
      this(member, list, attributes, null);
    }
  }

  /**
   * Who belongs in the engagement letters and where (`docs/specs/features/engagement-letters.feature`): Brevo's chain of
   * automations times and sends them (scripts/brevo-workflow.mjs); the server decides who may get them
   * (`Engagement.blocked`, the free plan), writes their words into the contact and puts a family into the list of its
   * next letter when it is in none — a new one into day 0's, one that came back (the programme on again, a plan given
   * up) into the one after its status. The letters of days 7 and 14 carry personal codes from Stripe: they are made and
   * written only when one of those letters is next; without them the family is held (`DAY_7_NO_CODE`, an error in the
   * log) and tried again on the next passes, `CODE_RETRIES` times; then the letter is given up (`DAY_7_CODE_FAILED`, a
   * failed row in the journal).
   */
  public ForBrevo forBrevo(Parent parent, boolean free, Contact contact, Instant now) {
    Engagement.Programme programme = engagementProgramme.programme();
    Engagement.Account account = letter.account(parent);
    Map<String, Object> out = new LinkedHashMap<>();
    if (!free || Engagement.blocked(programme, account) != null) return new ForBrevo(false, null, out);
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    int tasks = tasksOf(parent.getId());
    for (EngagementStep step : List.of(EngagementStep.DAY_0, EngagementStep.DAY_1, EngagementStep.DAY_3)) letter.words(out, parent, step, lang, now, tasks);
    out.put(MANAGE_URL, MailLinks.manage(parent.getId()));
    EngagementStatus status = contact.status();
    EngagementStep list = contact.list() != null ? contact.list() : status == null ? EngagementStep.DAY_0 : status.getNext();
    if (list != EngagementStep.DAY_7 && list != EngagementStep.DAY_14) return new ForBrevo(true, list, out);
    if (contact.list() == null && status != null && status.gaveUp()) return new ForBrevo(true, null, out);
    Map<String, Object> offers = new LinkedHashMap<>();
    boolean made = letter.words(offers, parent, EngagementStep.DAY_7, lang, now, tasks) && letter.words(offers, parent, EngagementStep.DAY_14, lang, now, tasks);
    if (made) out.putAll(offers);
    if (contact.list() != null) return new ForBrevo(true, list, out);
    if (!made) {
      int tries = status == EngagementStatus.noCode(list) ? contact.codeTries() + 1 : 1;
      out.put(BrevoAttribute.ENGAGEMENT_CODE_TRIES.name(), tries);
      if (tries > CODE_RETRIES) {
        log.error("[engagement] account {}: no personal codes for the letter of {} after {} tries — the letter is given up", parent.getId(), list.wire(), tries);
        out.put(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name(), EngagementStatus.failed(list).wire());
        return new ForBrevo(true, null, out, list);
      }
      // The error is logged once, when the family gets held; the retries after it only note themselves.
      if (tries == 1) log.error("[engagement] account {}: no personal codes for the letter of {} — it waits, {} more tries", parent.getId(), list.wire(), CODE_RETRIES);
      else log.info("[engagement] account {}: still no personal codes for the letter of {} (try {})", parent.getId(), list.wire(), tries);
      out.put(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name(), EngagementStatus.noCode(list).wire());
      return new ForBrevo(true, null, out);
    }
    out.put(BrevoAttribute.ENGAGEMENT_CODE_TRIES.name(), 0);
    out.put(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name(), EngagementStatus.waiting(list).wire());
    return new ForBrevo(true, list, out);
  }

  /** Why the account gets no letters of the programme, or null — for the list of the mailing. The plan is not asked here. */
  public EngagementBlock blockOf(Engagement.Programme programme, Parent parent) {
    return Engagement.blocked(new Engagement.Programme(true, programme.since(), programme.euDiscounts()), letter.account(parent));
  }
}
