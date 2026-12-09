package com.pulsarkids.api.service.billing.stripe;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.core.billing.Billing;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.stripe.StripeClient;
import com.stripe.exception.StripeException;
import java.security.SecureRandom;
import java.util.EnumMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The way to Stripe (billing spec §6). Stripe has two sides that share
 * nothing — the sandbox (`STRIPE_SECRET_KEY`, …) and real money
 * (`STRIPE_LIVE_SECRET_KEY`, …) — and the owner chooses which the families pay
 * through (`/admin/settings`, `SettingsService.stripeMode`). Every call without
 * a mode is on the chosen side; Stripe's webhooks name their own side (an
 * event's `livemode`), so a subscription of the other side still follows it.
 * One `StripeClient` per side and running instance, made when first needed;
 * without a key that side is simply off — nothing else of the API depends on it.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BillingService {
  private static final SecureRandom RANDOM = new SecureRandom();

  private final SettingsService siteSettings;

  /** One client per side of Stripe, made when first needed. */
  private final Map<BillingMode, StripeClient> clients = new java.util.concurrent.ConcurrentHashMap<>();

  /** The side of Stripe the families pay through now. */
  public BillingMode mode() {
    return siteSettings.stripeMode();
  }

  /** The secret key of a side — only one that really opens that side (a live key is never taken for the sandbox, nor the other way). */
  static String secretKey(BillingMode mode) {
    String key = Env.get(mode == BillingMode.LIVE ? Vars.STRIPE_LIVE_SECRET_KEY : Vars.STRIPE_SECRET_KEY);
    return key == null || key.isBlank() || Billing.modeOf(key.strip()) != mode ? null : key.strip();
  }

  /** The webhook's signing secret of a side, or null. */
  public static String webhookSecret(BillingMode mode) {
    String secret = Env.get(mode == BillingMode.LIVE ? Vars.STRIPE_LIVE_WEBHOOK_SECRET : Vars.STRIPE_WEBHOOK_SECRET);
    return secret == null || secret.isBlank() ? null : secret.strip();
  }

  /** Whether the chosen side has a key. */
  public boolean configured() {
    return configured(mode());
  }

  public boolean configured(BillingMode mode) {
    return secretKey(mode) != null;
  }

  /** The chosen side's client, or null when it has no key. */
  /** The Stripe account each side's key opens (`acct_…`), asked once — for the addresses of Stripe's dashboard. */
  private final java.util.Map<BillingMode, String> accountIds = new java.util.concurrent.ConcurrentHashMap<>();

  /** The id of the Stripe account of a side, or null when Stripe cannot be asked. */
  public String accountId(BillingMode mode) {
    if (!configured(mode)) return null;
    String known = accountIds.get(mode);
    if (known != null) return known;
    try {
      String id = client(mode).v1().accounts().retrieveCurrent().getId();
      accountIds.put(mode, id);
      return id;
    } catch (StripeException err) {
      log.error("[billing] Stripe account ({}) not read: {}", mode.wire(), err.getMessage());
      return null;
    }
  }

  public StripeClient client() {
    return client(mode());
  }

  public StripeClient client(BillingMode mode) {
    if (!configured(mode)) return clients.get(mode);
    return clients.computeIfAbsent(mode, (side) -> new StripeClient(secretKey(side)));
  }

  /** Letters for the label of a checkout in Stripe's Dashboard. */
  public static String randomLetters(int count) {
    StringBuilder out = new StringBuilder(count);
    for (int i = 0; i < count; i++) out.append((char) ('a' + RANDOM.nextInt(26)));
    return out.toString();
  }
}
