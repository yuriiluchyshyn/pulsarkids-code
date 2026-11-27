package com.pulsarkids.api.referral.web;

import com.pulsarkids.api.referral.ReferralRoutes;
import com.pulsarkids.api.referral.service.ReferralService;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: «Запрошення» → GET /api/admin/referrals → { counts: { total, sent, clicked, completed, claimed, expired, conversion }, referrals: [...] }.
 * Requires `x-admin-key`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(ReferralRoutes.ADMIN)
public class AdminReferralsController extends ApiController {
  private final ReferralService referrals;
  private final HttpServletRequest request;

  @GetMapping
  public ResponseEntity<Object> read() {
    Requests.requireAdmin(request);
    return ok(referrals.admin());
  }
}
