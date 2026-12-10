package com.pulsarkids.api.support;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.geo.GeoIp;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Map;

/**
 * The service's surroundings for the business specifications (BddTest) and the browser tests (E2eServer): a
 * PostgreSQL of its own, started from a jar (never the production database, no Docker), and every outside service
 * switched off — no Auth0, no Resend, no Google, no lookup of a visitor's country.
 */
public final class TestEnv {
  /** The owner's key in the tests (`x-admin-key`); the browser tests send the same one (game/e2e). */
  public static final String ADMIN_KEY = "e2e-admin-key";

  private static EmbeddedPostgres postgres;

  private TestEnv() {}

  /** Starts the database once per JVM and points the service at it. */
  public static synchronized void start() {
    if (postgres != null) return;
    try {
      postgres = EmbeddedPostgres.builder().start();
    } catch (IOException e) {
      throw new UncheckedIOException("embedded PostgreSQL did not start", e);
    }
    Runtime.getRuntime().addShutdownHook(new Thread(TestEnv::stop));
    Env.set("DATABASE_URL", "postgres://postgres:postgres@localhost:" + postgres.getPort() + "/postgres");
    Env.set("JWT_SECRET", "bdd-secret");
    Env.set("ADMIN_KEY", ADMIN_KEY);
    Env.set("VITE_AUTH0_DOMAIN", "");
    Env.set("VITE_AUTH0_CLIENT_ID", "");
    Env.set("BREVO_API_KEY", "");
    Env.set("FEEDBACK_FROM", "");
    Env.set("PARENTS_URL", "");
    GeoIp.fix(Map.of());
  }

  private static synchronized void stop() {
    if (postgres == null) return;
    try {
      postgres.close();
    } catch (IOException ignored) {
      // the JVM is going away anyway
    }
    postgres = null;
  }
}
