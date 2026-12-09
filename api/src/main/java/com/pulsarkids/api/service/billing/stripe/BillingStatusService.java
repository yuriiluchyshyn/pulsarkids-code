package com.pulsarkids.api.service.billing.stripe;


import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Billing;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.stripe.StripeClient;
import com.stripe.exception.StripeException;
import com.stripe.model.Account;
import com.stripe.model.checkout.Session;
import com.stripe.param.tax.RegistrationListParams;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Whether paying can work on each side of Stripe — keys, webhook, publishable key, tax — for the owner's settings page
 * and Checkout.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BillingStatusService {
  /** How long whether a side's tax is ready is trusted. */
  private static final long TAX_TTL_MS = 5 * 60_000;

  /** Whether the chosen side's tax is ready, and when that was asked. */
  private volatile Boolean taxReady;
  private volatile BillingMode taxReadyOf;
  private volatile long taxReadyAt;
  /** Stripe's word for settings that are complete. */
  private static final String ACTIVE = "active";

  private final SettingsService siteSettings;
  private final BillingService billing;
  private final CatalogService catalogs;

  /** How a checkout ended: Stripe's `status` (open, complete, expired) and the address the family gave. */
  public Map<String, Object> checkoutStatus(String sessionId) throws StripeException {
    Session session = billing.client().v1().checkout().sessions().retrieve(sessionId);
    String email = session.getCustomerDetails() == null ? null : session.getCustomerDetails().getEmail();
    return Json.map(Fields.STATUS, session.getStatus(), Fields.EMAIL, email);
  }

  /** The chosen side's publishable key the page initialises Stripe.js with — public by design. */
  public String publishableKey() {
    return publishableKey(billing.mode());
  }

  static String publishableKey(BillingMode mode) {
    String key = Env.get(mode == BillingMode.LIVE ? Vars.STRIPE_LIVE_PUBLISHABLE_KEY : Vars.STRIPE_PUBLISHABLE_KEY);
    if (mode == BillingMode.TEST && (key == null || key.isBlank())) key = Env.get(Vars.VITE_STRIPE_PUBLISHABLE_KEY);
    return key == null || key.isBlank() || Billing.modeOf(key.strip()) != mode ? null : key.strip();
  }

  /**
   * Whether Stripe Tax may be switched on: its settings are complete and the
   * account has at least one active registration. Read at most every five minutes.
   */
  public boolean taxReady() {
    BillingMode mode = billing.mode();
    Boolean kept = mode == taxReadyOf ? taxReady : null;
    if (kept != null && System.currentTimeMillis() - taxReadyAt < TAX_TTL_MS) return kept;
    StripeClient client = billing.client();
    boolean ready;
    try {
      ready = ACTIVE.equals(client.v1().tax().settings().retrieve().getStatus())
          && !client.v1().tax().registrations().list(RegistrationListParams.builder().setStatus(RegistrationListParams.Status.ACTIVE).setLimit(1L).build()).getData().isEmpty();
    } catch (StripeException err) {
      log.error("[billing] tax settings not read: {}", err.getMessage());
      ready = false;
    }
    taxReady = ready;
    taxReadyOf = mode;
    taxReadyAt = System.currentTimeMillis();
    return ready;
  }

  /**
   * What the admin panel shows of the connection: which side is chosen, and for
   * each side whether its keys are set, the account its key opens, and how many
   * plans and regions its catalogue has. Never a key.
   */
  public Map<String, Object> status() {
    BillingMode chosen = siteSettings.stripeModeStored();
    Map<String, Object> each = new java.util.LinkedHashMap<>();
    for (BillingMode mode : BillingMode.values()) each.put(mode.wire(), sideStatus(mode));
    @SuppressWarnings("unchecked")
    Map<String, Object> current = (Map<String, Object>) each.get(chosen.wire());
    Map<String, Object> out = new java.util.LinkedHashMap<>(current);
    out.put(Fields.MODE, chosen.wire());
    out.put(Fields.MODES, each);
    return out;
  }

  private Map<String, Object> sideStatus(BillingMode mode) {
    boolean keys = billing.configured(mode);
    Map<String, Object> ready = Json.map(
        BillingFields.SECRET, keys,
        BillingFields.PUBLISHABLE, publishableKey(mode) != null,
        BillingFields.WEBHOOK, BillingService.webhookSecret(mode) != null);
    if (!keys) return Json.map(BillingFields.CONFIGURED, false, Fields.KEYS, ready);
    try {
      Account account = billing.client(mode).v1().accounts().retrieveCurrent();
      String name = account.getSettings() != null && account.getSettings().getDashboard() != null ? account.getSettings().getDashboard().getDisplayName() : null;
      catalogs.readAnew(mode); // the owner asked: read Stripe anew
      Catalog.View view = catalogs.catalog(mode);
      return Json.map(
          BillingFields.CONFIGURED, true,
          Fields.OK, true,
          Fields.KEYS, ready,
          BillingFields.ACCOUNT, Json.map(Fields.ID, account.getId(), Fields.NAME, name, Fields.COUNTRY, account.getCountry()),
          // Real money only once Stripe let the account charge cards (activation done in the Dashboard).
          BillingFields.CHARGES, Boolean.TRUE.equals(account.getChargesEnabled()),
          Fields.PLANS, view.plans().size(),
          Fields.REGIONS, view.regions().stream().map(Catalog.Region::id).toList());
    } catch (StripeException err) {
      log.error("[billing] Stripe ({}) not reached: {}", mode.wire(), err.getMessage());
      return Json.map(BillingFields.CONFIGURED, true, Fields.OK, false, Fields.KEYS, ready, Fields.DETAIL, err.getMessage());
    }
  }

  /** Whether a side can take payments now: its three keys are set. The admin panel refuses to choose one that cannot. */
  public boolean ready(BillingMode mode) {
    return billing.configured(mode) && publishableKey(mode) != null && BillingService.webhookSecret(mode) != null;
  }
}
