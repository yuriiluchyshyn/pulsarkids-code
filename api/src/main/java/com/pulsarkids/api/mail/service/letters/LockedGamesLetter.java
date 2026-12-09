package com.pulsarkids.api.mail.service.letters;

import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.mail.service.delivery.MailSender;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.core.plans.LockedGames;
import com.pulsarkids.api.core.perks.PlanPerks;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.plans.LockedInterest;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.plans.LockedInterestRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.i18n.Messages;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The evening letter (19:00–20:00 where the parent is): one for the account, with every closed game its children touched
 * three times or more, the most touched first (`core/plans/LockedGames`, docs/specs/features/locked-games.feature). A game the
 * plan opened meanwhile is left out; what was told is counted from nothing again.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LockedGamesLetter {
  /** The template's name in Brevo, by language (`pulsar-kids-mail-templates/email-templates/<lang>/locked-games.html`). */

  private final LockedInterestRepository interest;
  private final ParentRepository parents;
  private final MailSwitches switches;
  private final ChildRepository children;
  private final MailSender sender;
  private final Messages messages;
  private final TransactionTemplate tx;
  private final PlanPerks perks;

  /** One pass of the scheduler; answers how many letters went. */
  public int pass(Instant now) {
    int sent = 0;
    for (Integer parentId : tx.execute((status) -> interest.parentsWith(LockedGames.TOUCHES))) {
      try {
        if (Boolean.TRUE.equals(tx.execute((status) -> parents.findById(parentId).map((parent) -> tell(parent, now)).orElse(false)))) sent++;
      } catch (MailSwitches.Unavailable err) {
        return sent;
      } catch (RuntimeException err) {
        log.error("[mail] closed games of account {} not told: {}", parentId, err.getMessage());
      }
    }
    return sent;
  }

  private boolean tell(Parent parent, Instant now) {
    if (parent.isDisabled() || !parent.isConfirmed() || !LockedGames.evening(now, Digest.zoneOf(parent.getTimeZone()))) return false;
    if (!switches.on(parent, MailSwitch.LOCKED_GAMES)) return false;
    Map<String, Child> kids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parent.getId()).stream().collect(Collectors.toMap(Child::getId, (kid) -> kid));
    List<LockedInterest> rows = interest.findOf(kids.keySet());
    if (rows.stream().anyMatch((row) -> LockedGames.toldThisEvening(row.getNotifiedAt(), now))) return false;
    List<LockedInterest> told = rows.stream()
        .filter((row) -> LockedGames.told(row.getClickCount(), row.getNotifiedAt(), now))
        .filter((row) -> !perks.open(parent.getId(), row.getId().gameId()))
        .sorted(Comparator.comparingInt(LockedInterest::getClickCount).reversed())
        .toList();
    if (told.isEmpty()) return false;
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    List<String> lines = new ArrayList<>();
    for (LockedInterest row : told) {
      lines.add(messages.text(MailText.LOCKED_LINE.getKey(), lang, GameIndex.title(row.getId().gameId(), lang), kids.get(row.getId().childId()).getName(), String.valueOf(row.getClickCount())));
    }
    String games = String.join("\n", lines);
    String plans = MailLinks.plansFor(told.stream().map((row) -> row.getId().gameId()).distinct().toList());
    // Sent at once, not sent: what is told is marked told only when Brevo took the letter (a refusal is tried on the next pass).
    sender.sendTemplate(MailKind.LOCKED_GAMES, parent.getEmail(), MailTemplate.LOCKED_GAMES.getBrevoName(),
        Map.of("GAMES", MailHtml.escape(games), "PLANS_URL", plans, "MANAGE_URL", MailLinks.manage(parent.getId()), MailTemplate.LANG, lang.wire()),
        messages.text(MailText.LOCKED_SUBJECT.getKey(), lang), games,
        MailOutbox.oneClickHeaders(MailLinks.oneClick(parent.getId(), MailKind.LOCKED_GAMES)), null);
    for (LockedInterest row : told) {
      row.setNotifiedAt(now);
      row.setClickCount(0);
      interest.save(row);
    }
    return true;
  }
}
