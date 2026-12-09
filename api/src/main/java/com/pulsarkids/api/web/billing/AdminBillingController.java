package com.pulsarkids.api.web.billing;
import com.pulsarkids.api.service.billing.stripe.BillingStatusService;
import com.pulsarkids.api.common.aop.AdminOnly;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.ApiController;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: the connection to Stripe →
 *   GET /api/admin/billing  → { configured, ok?, mode?, account?: { id, name, country }, prices?: { expected, found, missing }, detail? }
 * `configured: false` — no `STRIPE_SECRET_KEY`; `ok: false` — Stripe refused the key or was out of reach
 * (`detail` says why). Requires `x-admin-key`.
 */
@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_BILLING)
public class AdminBillingController extends ApiController {
  private final BillingStatusService billingStatus;

  @GetMapping
  public ResponseEntity<Object> status() {
    return ok(billingStatus.status());
  }
}
