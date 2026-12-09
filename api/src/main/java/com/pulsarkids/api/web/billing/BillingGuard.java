package com.pulsarkids.api.web.billing;

import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** The billing addresses answer only while paying is on: Stripe set up and the paid mode switched on. */
@Component
@RequiredArgsConstructor
class BillingGuard {
  private final BillingService billing;
  private final SettingsService siteSettings;

  void requireOn() {
    if (!billing.configured() || !siteSettings.paidModeOn()) throw new HttpError(ApiError.BILLING_OFF);
  }
}
