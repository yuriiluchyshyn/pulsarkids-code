package com.pulsarkids.api.support;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * The Stripe sandbox for the tests of paying: plans, codes and gifts are Stripe's alone, so
 * what they do can only be checked against Stripe itself. The key is the sandbox's — `STRIPE_SANDBOX_KEY`, else
 * `STRIPE_SECRET_KEY` of `game/.env.local` — and only a sandbox key (`sk_test_`/`rk_test_`) is ever taken. With none
 * the tests of paying are skipped; what they make in Stripe they delete. `-Dtests.stripe=off` skips them too: a quick
 * run of the changes only (scripts/test.sh --scope changed) that touched nothing of paying leaves Stripe's network out.
 */
public final class StripeSandbox {
  private static final String ENV = "STRIPE_SANDBOX_KEY";
  private static final String LOCAL = "STRIPE_SECRET_KEY=";

  private StripeSandbox() {}

  /** The sandbox's secret key, or null. */
  public static String key() {
    if ("off".equals(System.getProperty("tests.stripe"))) return null;
    String key = System.getenv(ENV);
    if (key == null || key.isBlank()) key = fromLocal();
    return key != null && (key.startsWith("sk_test_") || key.startsWith("rk_test_")) ? key : null;
  }

  private static String fromLocal() {
    Path file = Path.of("..", "game", ".env.local");
    if (!Files.isRegularFile(file)) return null;
    try {
      for (String line : Files.readAllLines(file)) {
        if (line.startsWith(LOCAL)) return line.substring(LOCAL.length()).strip().replaceAll("^[\"']|[\"']$", "");
      }
    } catch (IOException err) {
      return null;
    }
    return null;
  }
}
