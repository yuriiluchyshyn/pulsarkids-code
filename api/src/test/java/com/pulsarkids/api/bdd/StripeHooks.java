package com.pulsarkids.api.bdd;

import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.support.StripeSandbox;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import org.junit.jupiter.api.Assumptions;

/**
 * A scenario tagged @stripe is about paying, and plans live in Stripe alone (the owner, 2026-11-24): it runs against
 * Stripe's sandbox (`StripeSandbox`), and is skipped where there is no sandbox key. The steps of such a scenario delete
 * the accounts they made — and with them what they made in Stripe.
 */
public class StripeHooks {
  @Before(value = "@stripe", order = 1)
  public void sandbox() {
    String key = StripeSandbox.key();
    Assumptions.assumeTrue(key != null, "no Stripe sandbox key: a scenario of paying is skipped");
    Env.set("STRIPE_SECRET_KEY", key);
  }

  @After(value = "@stripe", order = 1)
  public void noSandbox() {
    Env.set("STRIPE_SECRET_KEY", null);
  }
}
