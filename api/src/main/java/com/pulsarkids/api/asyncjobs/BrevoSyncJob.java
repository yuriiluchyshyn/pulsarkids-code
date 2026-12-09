package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.mail.service.brevo.BrevoSync;
import com.pulsarkids.api.common.aop.Job;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every ten minutes, where Brevo is on (`BREVO_SYNC=on`): the families' contacts that changed go to Brevo, those of deleted accounts leave it. */
@Lazy(false)
@Component
@RequiredArgsConstructor
public class BrevoSyncJob {
  private final BrevoSync brevo;

  @Job("[brevo] pass")
  @Scheduled(initialDelay = 90_000, fixedDelay = 600_000)
  public void pass() {
    if (!Brevo.on()) return;
    brevo.pass();
  }
}
