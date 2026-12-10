package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.mail.service.digest.DigestWeeks;
import com.pulsarkids.api.mail.service.digest.DigestService;
import com.pulsarkids.api.mail.service.programmes.InactiveService;
import com.pulsarkids.api.mail.service.letters.ActivationLetters;
import com.pulsarkids.api.mail.service.letters.LockedGamesLetter;
import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.mail.service.programmes.ProgrammeLetters;
import com.pulsarkids.api.mail.service.programmes.DiscoverLetters;
import com.pulsarkids.api.mail.service.programmes.RhythmLetters;
import java.time.Instant;
import com.pulsarkids.api.common.aop.Job;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The mail module's clock — only where `MAIL_SENDING=on` (production): every minute the outbox is handed to Brevo,
 * every minute the activation letters, every ten minutes the digests, the letters of closed games and of the information programmes and DISCOVER that are due, every hour the warnings to accounts
 * nobody opens. The engagement letters are timed by Brevo's automation (`BrevoSync`, `EngagementService.forBrevo`).
 */
@Slf4j
@Lazy(false)
@Component
@RequiredArgsConstructor
public class MailJobs {
  private final MailOutbox outbox;
  private final DigestService digests;
  private final DigestWeeks digestWeeks;
  private final LockedGamesLetter lockedGames;
  private final InactiveService inactive;
  private final ProgrammeLetters programmes;
  private final DiscoverLetters discover;
  private final RhythmLetters rhythm;
  private final ActivationLetters activation;

  @Job("[mail] dispatch")
  @Scheduled(initialDelay = 120_000, fixedDelay = 60_000)
  public void dispatch() {
    if (!MailOutbox.sendingOn()) return;
    outbox.dispatch(Instant.now());
  }

  /** The activation letters are timed to the minute: 15 minutes without a child, 15 minutes of a child without a game. */
  @Job("[mail] activation")
  @Scheduled(initialDelay = 150_000, fixedDelay = 60_000)
  public void activation() {
    if (!MailOutbox.sendingOn()) return;
    activation.pass(Instant.now());
  }

  @Job("[mail] digests")
  @Scheduled(initialDelay = 180_000, fixedDelay = 600_000)
  public void digests() {
    if (!MailOutbox.sendingOn()) return;
    digestWeeks.ensureBases();
    digests.pass(Instant.now());
  }

  @Job("[mail] closed games")
  @Scheduled(initialDelay = 240_000, fixedDelay = 600_000)
  public void lockedGames() {
    if (!MailOutbox.sendingOn()) return;
    lockedGames.pass(Instant.now());
  }

  @Job("[mail] inactive accounts")
  @Scheduled(initialDelay = 300_000, fixedDelay = 3_600_000)
  public void inactive() {
    if (!MailOutbox.sendingOn()) return;
    inactive.pass(Instant.now());
  }

  /**
   * Three passes in a row, each on its own: one that fails does not keep the next from its turn. The order matters —
   * a letter of the programmes keeps DISCOVER away, and both keep PLAN_RHYTHM away (`Discover.GAP`).
   */
  @Job("[mail] programmes")
  @Scheduled(initialDelay = 270_000, fixedDelay = 600_000)
  public void programmes() {
    if (!MailOutbox.sendingOn()) return;
    step("[mail] information programmes", () -> programmes.pass(Instant.now()));
    step("[mail] DISCOVER", () -> discover.pass(Instant.now()));
    step("[mail] PLAN_RHYTHM", () -> rhythm.pass(Instant.now()));
  }

  /** One step of a job whose steps must not stop each other — logged the way {@link Job} logs a whole job. */
  private static void step(String name, Runnable pass) {
    try {
      pass.run();
    } catch (RuntimeException err) {
      log.error("{} failed: {}", name, err.getMessage());
    }
  }
}
