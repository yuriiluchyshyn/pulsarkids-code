package com.pulsarkids.api.mail.service.letters;

import com.pulsarkids.api.core.child.Activity;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.screen.ScreenTimeRepository;
import com.pulsarkids.api.mail.core.Activation;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.mail.service.delivery.MailSender;
import com.pulsarkids.api.mail.service.engagement.EngagementLetter;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.service.marketing.analytics.AnalyticsService;
import java.time.Instant;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The two activation letters (`mail/core/Activation`, docs/specs/features/activation-letters.feature), a pass every
 * minute (`asyncjobs/MailJobs`): an account with no child 15 minutes after it began — the cabinet with the child's
 * wizard open; a first child who has not played 15 minutes after it was made — the child's first game. Only confirmed
 * accounts that want tips (`MailSwitch.OFFERS`) and whose consent is enough (`Engagement.consented`); each letter once
 * an account — the journal (`wk_mail_log`) says which went.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ActivationLetters {
  static final String BUTTON_URL = "BUTTON_URL";
  static final String CHILD_NAME = "CHILD_NAME";
  /** The longest a letter of the night waits for the morning (21:30 → 09:00). */
  private static final java.time.Duration NIGHT = java.time.Duration.ofHours(12);
  private static final Set<String> KINDS = Set.of(MailKind.NO_CHILD_REMINDER.wire(), MailKind.CHILD_NO_FIRST_GAME.wire());

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ScreenTimeRepository screenTime;
  private final MailEntryRepository journal;
  private final MailSwitches switches;
  private final MailSender sender;
  private final Messages messages;
  private final TransactionTemplate tx;
  private final AnalyticsService analytics;

  /** One pass; answers how many letters went. */
  public int pass(Instant now) {
    // Only families whose letter may still be fresh: begun, or with a child made, within the wait, a night and two days.
    Instant since = now.minus(Activation.FRESH).minus(Activation.WAIT).minus(NIGHT);
    Map<Integer, Parent> candidates = new LinkedHashMap<>();
    tx.execute((status) -> {
      parents.findByCreatedAtAfterOrConfirmedAtAfter(since, since).forEach((parent) -> candidates.put(parent.getId(), parent));
      for (Integer id : children.parentsWithChildSince(since)) parents.findById(id).ifPresent((parent) -> candidates.put(id, parent));
      return null;
    });
    if (candidates.isEmpty()) return 0;
    Map<Integer, Set<String>> sent = new LinkedHashMap<>();
    for (Object[] row : journal.sentOf(KINDS)) sent.computeIfAbsent((Integer) row[0], (id) -> new HashSet<>()).add((String) row[1]);
    int count = 0;
    for (Parent parent : candidates.values()) {
      try {
        if (tell(parent, sent.getOrDefault(parent.getId(), Set.of()), now)) count++;
      } catch (MailSwitches.Unavailable err) {
        log.error("[activation] Brevo out of reach, the letters wait: {}", err.getMessage());
        return count;
      } catch (RuntimeException err) {
        log.error("[activation] account {}: {}", parent.getId(), err.getMessage());
      }
    }
    return count;
  }

  /** The family as the rules see it. */
  Activation.Family familyOf(Parent parent, List<Child> kids, Set<String> sent) {
    Engagement.Account account = EngagementLetter.accountOf(parent, true);
    Instant firstChild = kids.stream().map(Child::getCreatedAt).filter(Objects::nonNull).min(Comparator.naturalOrder()).orElse(null);
    boolean played = kids.stream().anyMatch(this::played);
    return new Activation.Family(account.createdAt(), parent.getLastSeenAt(), firstChild, played, account.zone(),
        sent.contains(MailKind.NO_CHILD_REMINDER.wire()), sent.contains(MailKind.CHILD_NO_FIRST_GAME.wire()));
  }

  private boolean played(Child kid) {
    return tx.execute((status) -> screenTime.findById(kid.getId())
        .map((row) -> Activity.lastPlayedAt(row.getLastHeartbeatAt(), row.getLastSessionEndedAt()) != null).orElse(false));
  }

  private boolean tell(Parent parent, Set<String> sent, Instant now) {
    if (parent.getEmail() == null || parent.isDisabled() || !parent.isConfirmed()) return false;
    if (!Engagement.consented(EngagementLetter.accountOf(parent, true))) return false;
    List<Child> kids = tx.execute((status) -> children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parent.getId()));
    MailKind due = Activation.due(familyOf(parent, kids, sent), now);
    if (due == null || !switches.on(parent, MailSwitch.OFFERS)) return false;
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    Map<String, String> variables = new LinkedHashMap<>();
    String subject;
    String text;
    MailTemplate template;
    if (due == MailKind.NO_CHILD_REMINDER) {
      template = MailTemplate.NO_CHILD_REMINDER;
      variables.put(BUTTON_URL, MailLinks.noChild());
      subject = messages.text(MailText.NO_CHILD_SUBJECT.getKey(), lang);
      text = messages.text(MailText.NO_CHILD_TEXT.getKey(), lang);
    } else {
      Child first = kids.stream().filter((kid) -> kid.getCreatedAt() != null).min(Comparator.comparing(Child::getCreatedAt)).orElseThrow();
      template = MailTemplate.CHILD_NO_FIRST_GAME;
      variables.put(CHILD_NAME, MailHtml.escape(first.getName()));
      variables.put(BUTTON_URL, MailLinks.firstGame(first.getId(), first.getNickname()));
      subject = messages.text(MailText.FIRST_GAME_SUBJECT.getKey(), lang, first.getName());
      text = messages.text(MailText.FIRST_GAME_TEXT.getKey(), lang, first.getName());
    }
    variables.put(MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId()));
    variables.put(MailTemplate.LANG, lang.wire());
    sender.sendTemplate(due, parent.getEmail(), template.getBrevoName(), variables, subject, text,
        MailOutbox.oneClickHeaders(MailLinks.oneClick(parent.getId(), due)), null);
    analytics.activationEmailSent(parent.getEmail(),
        due == MailKind.NO_CHILD_REMINDER ? MailLinks.NO_CHILD_CAMPAIGN : MailLinks.FIRST_GAME_CAMPAIGN);
    return true;
  }
}
