package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Brevo's webhooks carry no signature: each is set up with our secret in its address (`?token=`, `BREVO_WEBHOOK_TOKEN`)
 * and a call without it is refused. Compared in constant time.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class WebhookToken {
  /** Whether the webhooks can be called at all: the secret is set. */
  public static boolean configured() {
    return !Env.get(Vars.BREVO_WEBHOOK_TOKEN, "").isBlank();
  }

  public static boolean valid(String token) {
    String secret = Env.get(Vars.BREVO_WEBHOOK_TOKEN, "");
    return !secret.isBlank() && token != null && MessageDigest.isEqual(secret.getBytes(StandardCharsets.UTF_8), token.getBytes(StandardCharsets.UTF_8));
  }
}
