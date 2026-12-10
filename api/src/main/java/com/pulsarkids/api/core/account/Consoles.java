package com.pulsarkids.api.core.account;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The addresses of an account in the dashboards the owner works in — Auth0's (who signs in) and Stripe's (who pays) —
 * for the two buttons of a row on /admin. Pure: the ids come from the services.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Consoles {
  private static final String AUTH0_DASHBOARD = "https://manage.auth0.com/dashboard/";
  private static final String AUTH0_HOST = ".auth0.com";
  /** Auth0's tenants of the US have no region in their domain (`tenant.auth0.com`). */
  private static final String AUTH0_DEFAULT_REGION = "us";
  private static final String STRIPE_DASHBOARD = "https://dashboard.stripe.com/";
  private static final String STRIPE_TEST = "test/";
  private static final String STRIPE_CUSTOMERS = "customers/";
  private static final String SLASH = "/";
  private static final String DOT = "\\.";

  /**
   * A user's page in Auth0's dashboard: `manage.auth0.com/dashboard/<region>/<tenant>/users/<base64 of the user id>`,
   * from the Management API's domain (`dev-7l08….us.auth0.com`). Null when the domain is not Auth0's own (a custom
   * domain names no tenant) or nothing is known.
   */
  public static String auth0User(String mgmtDomain, String userId) {
    if (mgmtDomain == null || userId == null || userId.isBlank() || !mgmtDomain.endsWith(AUTH0_HOST)) return null;
    String[] parts = mgmtDomain.substring(0, mgmtDomain.length() - AUTH0_HOST.length()).split(DOT);
    if (parts.length == 0 || parts[0].isBlank() || parts.length > 2) return null;
    String region = parts.length == 2 ? parts[1] : AUTH0_DEFAULT_REGION;
    String id = Base64.getEncoder().encodeToString(userId.getBytes(StandardCharsets.UTF_8));
    return AUTH0_DASHBOARD + region + SLASH + parts[0] + "/users/" + URLEncoder.encode(id, StandardCharsets.UTF_8);
  }

  /** A customer's page in Stripe's dashboard, on the side it is of (`test` — the sandbox); null without a customer. */
  public static String stripeCustomer(String accountId, boolean test, String customerId) {
    if (customerId == null || customerId.isBlank()) return null;
    String account = accountId == null || accountId.isBlank() ? "" : accountId + SLASH;
    return STRIPE_DASHBOARD + account + (test ? STRIPE_TEST : "") + STRIPE_CUSTOMERS + customerId;
  }
}
