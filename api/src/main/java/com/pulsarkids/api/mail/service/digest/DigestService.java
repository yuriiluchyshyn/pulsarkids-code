package com.pulsarkids.api.mail.service.digest;

import com.pulsarkids.api.core.brevo.Mail;
import com.pulsarkids.api.core.perks.PlanPerks;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.progress.ChildFactRepository;
import com.pulsarkids.api.data.child.progress.ChildProgressRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.data.digest.DigestBaseRepository;
import com.pulsarkids.api.mail.data.digest.DigestLog;
import com.pulsarkids.api.mail.data.digest.DigestLogRepository;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.service.brevo.BrevoLetters;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The weekly digest (spec v2.0 part 1): on Friday at 18:30 in the parent's time zone, one letter per account with a
 * story of every child (`mail/core/DigestNarrativeEngine`) — what the child did since the last digest (`wk_digest_base`), how
 * the tasks of the ISO week went (`wk_task_quality`) and the facts told (`wk_child_facts`, forgotten once the letter is made). A week with nothing
 * done gets a short, calm letter (no guilt, no «misses you»). One letter a week (`wk_digest_log`): from 18:30 its
 * words go on the family's contact and Brevo's automation «Звіт тижня» sends it (`BrevoLetters`). Rules: `mail/core/Digest`. What a
 * week was for each child — `DigestWeeks`; its words — `DigestComposer`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DigestService {
  private final ParentRepository parents;
  private final MailSwitches switches;
  private final ChildProgressRepository progress;
  private final DigestBaseRepository bases;
  private final DigestLogRepository logs;
  private final ChildFactRepository facts;
  private final BrevoLetters letters;
  private final TransactionTemplate tx;
  private final PlanPerks perks;
  private final DigestComposer digestComposer;
  private final DigestWeeks digestWeeks;

  /**
   * One pass of the scheduler: every account that wants the digest, whose Friday evening it is and whose week has no
   * digest yet, gets one; its children's bases move to now. Answers how many letters went.
   */
  public int pass(Instant now) {
    List<Parent> all = tx.execute((status) -> parents.findAll());
    int queued = 0;
    for (Parent parent : all) {
      if (parent.isDisabled() || !parent.isConfirmed()) continue;
      try {
        if (!switches.on(parent, MailSwitch.DIGEST)) continue;
      } catch (MailSwitches.Unavailable err) {
        // Brevo out of reach: no report goes without knowing it is wanted; the weeks stay open for the next pass.
        return queued;
      }
      ZoneId zone = Digest.zoneOf(parent.getTimeZone());
      // Brevo's automation sends at once: the letter is handed over from its hour (18:30), not before.
      if (!Digest.due(now, zone) || Digest.sendAt(now, zone) != null) continue;
      String week = Digest.weekKey(now, zone);
      try {
        Boolean made = tx.execute((status) -> {
          if (logs.existsById(new DigestLog.Key(parent.getId(), week))) return null;
          List<ChildWeek> weeks = digestWeeks.weeksOf(parent.getId(), week);
          // The letter is Family's (Basic does not show progress): the week still closes, so a later upgrade tells only its own week.
          Optional<DigestComposer.Made> letter = perks.progress(parent.getId()) ? digestComposer.compose(parent, weeks, parent.getEmail(), MailKind.DIGEST, week) : Optional.empty();
          List<String> ids = weeks.stream().map((w) -> w.child().getId()).toList();
          digestWeeks.snapshots(ids).forEach((id, snap) -> bases.save(DigestWeeks.baseOf(id, snap, now)));
          if (!ids.isEmpty()) facts.forget(ids);
          logs.save(new DigestLog(parent.getId(), week, now));
          // Last: a letter Brevo did not take leaves the week open, and the next pass tries again.
          if (letter.isPresent() && !letters.hand(letter.get().letter())) throw new IllegalStateException("digest_not_handed");
          return letter.isPresent();
        });
        if (Boolean.TRUE.equals(made)) queued++;
      } catch (RuntimeException err) {
        log.error("[mail] digest of account {} not made: {}", parent.getId(), err.getMessage());
      }
    }
    if (queued > 0) log.info("[mail] {} weekly digests handed to Brevo's automation", queued);
    return queued;
  }

  /**
   * The owner looks at an account's digest as it would be now: mailed to the owner's mailbox (`FEEDBACK_TO`), the
   * week left alone. Answers false when there is nothing to tell or nowhere to send it.
   */
  public boolean preview(int parentId) {
    String owner = Mail.ownerMailbox();
    if (owner.isEmpty()) return false;
    return Boolean.TRUE.equals(tx.execute((status) -> parents.findById(parentId)
        .flatMap((parent) -> {
          String week = Digest.weekKey(Instant.now(), Digest.zoneOf(parent.getTimeZone()));
          return digestComposer.compose(parent, digestWeeks.weeksOf(parentId, week), owner, MailKind.PREVIEW, week);
        })
        .map((letter) -> {
          letters.now(letter.letter(), letter.lang(), Map.of());
          return true;
        }).orElse(false)));
  }
}
