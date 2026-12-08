package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.mail.service.DigestService;
import com.pulsarkids.api.mail.service.InactiveService;
import com.pulsarkids.api.mail.service.LockedGamesLetter;
import com.pulsarkids.api.mail.service.MailOutbox;
import com.pulsarkids.api.mail.service.ProgrammeLetters;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The mail module's clock — only where `MAIL_SENDING=on` (production): every minute the outbox is handed to Brevo,
 * every ten minutes the digests, the letters of closed games and of the information programmes that are due, every hour the warnings to accounts
 * nobody opens. The engagement letters are timed by Brevo's automation (`BrevoSync`, `EngagementService.forBrevo`).
 */
@Slf4j
@Lazy(false)
@Component
@RequiredArgsConstructor
public class MailJobs {
  private final MailOutbox outbox;
  private final DigestService digests;
  private final LockedGamesLetter lockedGames;
  private final InactiveService inactive;
  private final ProgrammeLetters programmes;

  @Scheduled(initialDelay = 120_000, fixedDelay = 60_000)
  public void dispatch() {
    if (!MailOutbox.sendingOn()) return;
    try {
      outbox.dispatch(Instant.now());
    } catch (RuntimeException err) {
      log.error("[mail] dispatch failed: {}", err.getMessage());
    }
  }

  @Scheduled(initialDelay = 180_000, fixedDelay = 600_000)
  public void digests() {
    if (!MailOutbox.sendingOn()) return;
    try {
      digests.ensureBases();
      digests.pass(Instant.now());
    } catch (RuntimeException err) {
      log.error("[mail] digests failed: {}", err.getMessage());
    }
  }

  @Scheduled(initialDelay = 240_000, fixedDelay = 600_000)
  public void lockedGames() {
    if (!MailOutbox.sendingOn()) return;
    try {
      lockedGames.pass(Instant.now());
    } catch (RuntimeException err) {
      log.error("[mail] closed games failed: {}", err.getMessage());
    }
  }

  @Scheduled(initialDelay = 300_000, fixedDelay = 3_600_000)
  public void inactive() {
    if (!MailOutbox.sendingOn()) return;
    try {
      inactive.pass(Instant.now());
    } catch (RuntimeException err) {
      log.error("[mail] inactive accounts failed: {}", err.getMessage());
    }
  }

  @Scheduled(initialDelay = 270_000, fixedDelay = 600_000)
  public void programmes() {
    if (!MailOutbox.sendingOn()) return;
    try {
      programmes.pass(Instant.now());
    } catch (RuntimeException err) {
      log.error("[mail] information programmes failed: {}", err.getMessage());
    }
  }
}
