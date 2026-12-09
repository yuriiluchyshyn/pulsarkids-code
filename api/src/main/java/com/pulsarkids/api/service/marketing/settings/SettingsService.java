package com.pulsarkids.api.service.marketing.settings;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.BooleanNode;
import com.fasterxml.jackson.databind.node.TextNode;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.data.marketing.Setting;
import com.pulsarkids.api.data.marketing.SettingRepository;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingMode;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The owner's settings (`wk_settings`): the paid mode and since when it is on, which Stripe the families pay through,
 * the demo's minutes. Each running instance reads them at most every few seconds.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SettingsService {
  /**
   * The paid mode is read at most this often by one running instance. Vercel runs
   * several instances at once and a save reaches only one of them, so the others
   * learn it within this — kept short, the switch is pressed and looked at.
   */
  private static final long PAID_MODE_TTL_MS = 10_000;
  /**
   * When the paid mode was first switched on (ISO instant), written once and never moved by switching it off and on
   * again: every account made before it is a founder and stays free for ever (`GiftSource.FOUNDER`). Unset — paying was
   * never switched on, and every account is free anyway.
   */
  public static final String PAID_SINCE_KEY = "paid_since";
  /** Which Stripe the paid mode uses: `test` (the sandbox — the default) or `live` (real money). */
  public static final String STRIPE_MODE_KEY = "stripe_mode";
  /**
   * The paid mode — off until the owner switches it on (`/admin/settings`). Off,
   * Pulsar Kids is wholly free and nothing of paying is seen anywhere: no page of
   * prices, no links to it, no plans served, no limit, no paywall. Every paid
   * feature asks `paidModeOn()` first.
   */
  public static final String PAID_MODE_KEY = "paid_mode";
  public static final String DEMO_MINUTES_KEY = "demo_minutes";

  private final SettingRepository settings;
  private final TransactionTemplate tx;

  private volatile Boolean paidMode;

  private volatile long paidModeAt;

  private volatile Instant paidSinceKept;

  private volatile long paidSinceAt;

  private volatile BillingMode stripeMode;

  private volatile long stripeModeAt;

  /** One setting of the product, or null when it was never set. */
  @Transactional(readOnly = true)
  public JsonNode setting(String key) {
    return settings.findById(key).map((row) -> row.getValue()).orElse(null);
  }

  @Transactional
  public void setSetting(String key, JsonNode value) {
    Setting row = settings.findById(key).orElseGet(() -> {
      Setting made = new Setting();
      made.setKey(key);
      return made;
    });
    row.setValue(value);
    row.setUpdatedAt(Instant.now());
    settings.save(row);
  }

  /** How long the trial game lasts, in minutes — the owner's setting, or the default. */
  public int demoMinutes() {
    Integer minutes = Marketing.cleanDemoMinutes(tx.execute((status) -> settings.findById(DEMO_MINUTES_KEY).map((row) -> row.getValue()).orElse(null)));
    return minutes == null ? Marketing.DEMO_MINUTES_DEFAULT : minutes;
  }

  /**
   * Whether the paid mode is on, for the site and the game: read at most every
   * `PAID_MODE_TTL_MS`; never throws — with the database out of reach everything
   * stays free, as it is until the owner switches the mode on.
   */
  public boolean paidModeOn() {
    Boolean kept = paidMode;
    if (kept != null && System.currentTimeMillis() - paidModeAt < PAID_MODE_TTL_MS) return kept;
    try {
      boolean on = paidModeStored();
      paidMode = on;
      paidModeAt = System.currentTimeMillis();
      return on;
    } catch (Exception err) {
      log.error("[billing] paid mode not read: {}", err.getMessage());
      return false;
    }
  }

  /**
   * The paid mode as the database has it this moment, never a cached copy — what
   * the admin panel shows: an instance that has not yet re-read the switch must
   * not show the owner the old value just after they saved the new one.
   */
  public boolean paidModeStored() {
    JsonNode value = tx.execute((status) -> settings.findById(PAID_MODE_KEY).map((row) -> row.getValue()).orElse(null));
    return value != null && value.isBoolean() && value.booleanValue();
  }

  /**
   * Which Stripe — the sandbox or real money — the clients pay through now: read
   * like the paid mode (at most every `PAID_MODE_TTL_MS`), the sandbox until the
   * owner chooses production, and the sandbox with the database out of reach.
   */
  public BillingMode stripeMode() {
    BillingMode kept = stripeMode;
    if (kept != null && System.currentTimeMillis() - stripeModeAt < PAID_MODE_TTL_MS) return kept;
    try {
      BillingMode mode = stripeModeStored();
      stripeMode = mode;
      stripeModeAt = System.currentTimeMillis();
      return mode;
    } catch (Exception err) {
      log.error("[billing] Stripe mode not read: {}", err.getMessage());
      return kept != null ? kept : BillingMode.TEST;
    }
  }

  /** The Stripe mode as the database has it this moment — what the admin panel shows. */
  public BillingMode stripeModeStored() {
    JsonNode value = tx.execute((status) -> settings.findById(STRIPE_MODE_KEY).map((row) -> row.getValue()).orElse(null));
    return Wire.of(BillingMode.class, value, BillingMode.TEST);
  }

  /** The owner chose the sandbox or production: this instance knows it at once, the others within `PAID_MODE_TTL_MS`. */
  public void setStripeMode(BillingMode mode) {
    setSetting(STRIPE_MODE_KEY, TextNode.valueOf(mode.wire()));
    stripeMode = mode;
    stripeModeAt = System.currentTimeMillis();
  }

  /** The owner switched the paid mode on or off: this instance knows it at once, the others within `PAID_MODE_TTL_MS`. */
  public void setPaidMode(boolean on) {
    if (on && paidSince() == null) setSetting(PAID_SINCE_KEY, TextNode.valueOf(Instant.now().toString()));
    setSetting(PAID_MODE_KEY, BooleanNode.valueOf(on));
    paidMode = on;
    paidModeAt = System.currentTimeMillis();
    paidSinceAt = 0;
  }

  /** When the paid mode was first switched on, or null (`PAID_SINCE_KEY`); read at most every `PAID_MODE_TTL_MS`. */
  public Instant paidSince() {
    if (paidSinceAt > 0 && System.currentTimeMillis() - paidSinceAt < PAID_MODE_TTL_MS) return paidSinceKept;
    JsonNode value = tx.execute((status) -> settings.findById(PAID_SINCE_KEY).map((row) -> row.getValue()).orElse(null));
    Instant since = null;
    if (value != null && value.isTextual()) {
      try {
        since = Instant.parse(value.textValue());
      } catch (RuntimeException err) {
        log.error("[billing] paid_since is not an instant: {}", value.textValue());
      }
    }
    paidSinceKept = since;
    paidSinceAt = System.currentTimeMillis();
    return since;
  }
}
