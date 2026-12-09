package com.pulsarkids.api.support;

import com.pulsarkids.api.App;
import org.springframework.boot.SpringApplication;

/**
 * The real service on a throwaway PostgreSQL, for the browser tests (game/e2e, Playwright-BDD): Playwright starts it
 * with `mvn -q -Pe2e test-compile exec:java` and waits for `/api/health`. The port is PORT, else 4390, so it never
 * meets the developer's own API (4323).
 */
public final class E2eServer {
  private E2eServer() {}

  public static void main(String[] args) {
    TestEnv.start();
    // The scenarios of paying (@stripe) run only with the sandbox's key given — plans live in Stripe alone.
    String sandbox = System.getenv("STRIPE_SANDBOX_KEY");
    if (sandbox != null && (sandbox.startsWith("sk_test_") || sandbox.startsWith("rk_test_"))) com.pulsarkids.api.common.env.Env.set("STRIPE_SECRET_KEY", sandbox);
    String port = System.getenv().getOrDefault("PORT", "4390");
    SpringApplication.run(App.class, "--server.port=" + port);
  }
}
