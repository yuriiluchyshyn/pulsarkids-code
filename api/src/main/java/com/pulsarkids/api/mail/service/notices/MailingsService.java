package com.pulsarkids.api.mail.service.notices;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.engagement.EngagementBlock;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.model.notices.Mailing;
import com.pulsarkids.api.mail.service.engagement.EngagementLetter;
import com.pulsarkids.api.mail.service.engagement.EngagementProgramme;
import com.pulsarkids.api.mail.service.engagement.EngagementService;
import com.pulsarkids.api.mail.service.inbox.MailInbox;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.plans.PlanTier;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * «Пошта» → «Розсилки» (docs/specs/features/admin-mailings.feature): which mailings there are and who is subscribed to each.
 * Read only — a family's switches are its own.
 */
@Service
@RequiredArgsConstructor
public class MailingsService {
  public static final int PAGE = 50;

  private final ParentRepository parents;
  private final MailEntryRepository journal;
  private final EngagementProgramme engagementProgramme;
  private final EngagementService engagement;
  private final MailSwitches switches;
  private final EngagementPerks perks;
  private final TransactionTemplate tx;

  private static List<String> kindsOf(Mailing mailing) {
    return switch (mailing) {
      case DIGEST -> List.of(MailKind.DIGEST.wire());
      case ENGAGEMENT -> Arrays.stream(EngagementStep.values()).map((step) -> step.getKind().wire()).toList();
      case NEWS -> List.of(MailKind.MARKETING.wire());
    };
  }

  /** Why the account gets none of the mailing: its switches, consent and plan (`tier` null — not known); null — it does. */
  private EngagementBlock blockOf(Mailing mailing, Engagement.Programme programme, Parent parent, PlanTier tier) {
    if (parent.isDisabled() || !parent.isConfirmed()) return EngagementBlock.DISABLED;
    try {
      return subscribedOrWhy(mailing, programme, parent, tier);
    } catch (MailSwitches.Unavailable err) {
      return EngagementBlock.UNKNOWN;
    }
  }

  private EngagementBlock subscribedOrWhy(Mailing mailing, Engagement.Programme programme, Parent parent, PlanTier tier) {
    return switch (mailing) {
      case DIGEST -> !switches.on(parent, MailSwitch.DIGEST) ? EngagementBlock.OPTED_OUT : tier != null && !perks.report(tier) ? EngagementBlock.NO_REPORT : null;
      case ENGAGEMENT -> {
        EngagementBlock block = engagement.blockOf(programme, parent);
        yield block == null && tier != null && tier != PlanTier.FREE ? EngagementBlock.PAID_PLAN : block;
      }
      case NEWS -> !switches.on(parent, MailSwitch.NEWS) ? EngagementBlock.OPTED_OUT : Engagement.consented(EngagementLetter.accountOf(parent, false)) ? null : EngagementBlock.NO_CONSENT;
    };
  }

  /** The mailings with how many are subscribed. */
  public List<Map<String, Object>> all() {
    Engagement.Programme programme = engagementProgramme.programme();
    Map<Integer, PlanTier> tiers = perks.tiers();
    List<Parent> everyone = tx.execute((status) -> parents.findAll());
    return Arrays.stream(Mailing.values()).map((mailing) -> Json.map(
        MailFields.ID, mailing.wire(),
        MailFields.SUBSCRIBED, everyone.stream().filter((parent) -> blockOf(mailing, programme, parent, tiers.get(parent.getId())) == null).count(),
        MailFields.TOTAL, everyone.size(),
        Fields.ENABLED, mailing == Mailing.DIGEST || (mailing == Mailing.ENGAGEMENT && programme.on()),
        MailFields.SOON, mailing == Mailing.NEWS)).toList();
  }

  /** One page of a mailing's accounts; `who` — a part of the address or the account's number, `subscribed` — null for all. */
  public Map<String, Object> accounts(Mailing mailing, String who, Boolean subscribed, int page) {
    Engagement.Programme programme = engagementProgramme.programme();
    Map<Integer, PlanTier> tiers = perks.tiers();
    String asked = who == null ? "" : who.strip().toLowerCase(Locale.ROOT);
    List<Parent> found = tx.execute((status) -> parents.findAllByOrderByCreatedAtDesc()).stream()
        .filter((parent) -> asked.isEmpty() || parent.getEmail().toLowerCase(Locale.ROOT).contains(asked) || String.valueOf(parent.getId()).equals(asked.replace("#", "")))
        .filter((parent) -> subscribed == null || subscribed == (blockOf(mailing, programme, parent, tiers.get(parent.getId())) == null))
        .toList();
    List<Parent> shown = found.stream().skip((long) (page - 1) * PAGE).limit(PAGE).toList();
    Map<Integer, Object> last = new HashMap<>();
    if (!shown.isEmpty()) {
      tx.execute((status) -> journal.lastOf(shown.stream().map(Parent::getId).toList(), kindsOf(mailing))).forEach((row) -> last.put(((Number) row[0]).intValue(), row[1]));
    }
    List<Map<String, Object>> rows = shown.stream().map((parent) -> {
      EngagementBlock block = blockOf(mailing, programme, parent, tiers.get(parent.getId()));
      return Json.map(
          MailFields.PARENT_ID, parent.getId(),
          MailFields.EMAIL, parent.getEmail(),
          MailFields.LANG, Digest.langOf(parent.getLang(), parent.getCountry()).wire(),
          MailFields.PLAN, tiers.containsKey(parent.getId()) ? tiers.get(parent.getId()).wire() : null,
          MailFields.BLOCK, block == null ? null : block.wire(),
          MailFields.EXISTING, mailing == Mailing.ENGAGEMENT && parent.getOfferConsentAt() == null && EngagementLetter.accountOf(parent, false).existing(),
          MailFields.LAST_AT, Json.iso(MailInbox.asInstant(last.get(parent.getId()))));
    }).toList();
    return Json.map(MailFields.ROWS, rows, MailFields.TOTAL, found.size(), Fields.PAGE, page, MailFields.PAGE_SIZE, PAGE);
  }
}
