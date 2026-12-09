package com.pulsarkids.api.core.account;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

class ConsolesTest {
  @Test
  void anAuth0UserIsFoundByTenantRegionAndTheBase64OfItsId() {
    // base64("auth0|abc") = "YXV0aDB8YWJj"
    assertEquals("https://manage.auth0.com/dashboard/us/dev-7l08kilgmxhlt387/users/YXV0aDB8YWJj", Consoles.auth0User("dev-7l08kilgmxhlt387.us.auth0.com", "auth0|abc"));
    assertEquals("https://manage.auth0.com/dashboard/eu/pulsar/users/YXV0aDB8YWJj", Consoles.auth0User("pulsar.eu.auth0.com", "auth0|abc"));
    assertEquals("https://manage.auth0.com/dashboard/us/pulsar/users/YXV0aDB8YWJj", Consoles.auth0User("pulsar.auth0.com", "auth0|abc"));
    assertNull(Consoles.auth0User("auth.pulsarkids.com", "auth0|abc"), "a custom domain names no tenant");
    assertNull(Consoles.auth0User("pulsar.us.auth0.com", null));
  }

  @Test
  void aStripeCustomerIsOnItsSideOfStripe() {
    assertEquals("https://dashboard.stripe.com/acct_1/test/customers/cus_9", Consoles.stripeCustomer("acct_1", true, "cus_9"));
    assertEquals("https://dashboard.stripe.com/acct_1/customers/cus_9", Consoles.stripeCustomer("acct_1", false, "cus_9"));
    assertEquals("https://dashboard.stripe.com/test/customers/cus_9", Consoles.stripeCustomer(null, true, "cus_9"));
    assertNull(Consoles.stripeCustomer("acct_1", true, null));
  }
}
