package com.pulsarkids.api.referral.web;

import com.pulsarkids.api.referral.ReferralFields;
import com.pulsarkids.api.referral.ReferralRoutes;
import com.pulsarkids.api.referral.service.ReferralService;
import com.pulsarkids.api.http.ApiController;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public: what an invitation link says → GET /api/referrals/invite?ref=tok_… → { valid, expired, childName }.
 * The parents' sign-in page shows it as a banner; the first call notes that the link was opened.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(ReferralRoutes.INVITE)
public class ReferralInviteController extends ApiController {
  private final ReferralService referrals;

  @GetMapping
  public ResponseEntity<Object> invite(@RequestParam(name = ReferralFields.REF, required = false) String ref) {
    return ok(referrals.invite(ref));
  }
}
