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
    String port = System.getenv().getOrDefault("PORT", "4390");
    SpringApplication.run(App.class, "--server.port=" + port);
  }
}
