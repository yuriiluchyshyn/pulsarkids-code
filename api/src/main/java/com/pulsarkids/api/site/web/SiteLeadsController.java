package com.pulsarkids.api.site.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.site.SiteRoutes;
import com.pulsarkids.api.site.service.SheetLeadService;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A parent's address, left on the site to print the worksheets (`website/src/scripts/sheet-gate.ts`):
 *
 *   POST /api/site/leads  { email, lang?, page?, source?, link?, trap? }  → { ok }
 *
 * 400 `invalid_email` for what is not an address; anything else answers `{ ok: true }`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(SiteRoutes.LEADS)
public class SiteLeadsController extends ApiController {
  private final SheetLeadService leads;

  @PostMapping
  public ResponseEntity<Object> leave(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    leads.leave(body, Requests.clientIp(request), Requests.country(request));
    return ok(Fields.OK, true);
  }
}
