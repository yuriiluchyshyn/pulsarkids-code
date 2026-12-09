package com.pulsarkids.api.site.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.marketing.LinkMode;
import com.pulsarkids.api.service.marketing.links.VisitService;
import com.pulsarkids.api.site.SiteRoutes;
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
 * An arrival on the site by one of the owner's links (`website/src/scripts/visit.ts`):
 *
 *   POST /api/site/visits  { link, via?, lang?, referrer? }  → { ok }
 *
 * Counted only when the link exists (`/admin/links`); always a site arrival,
 * whatever the body says. The game counts its trial games at `POST /api/health`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(SiteRoutes.VISITS)
public class SiteVisitsController extends ApiController {
  private final VisitService visits;

  @PostMapping
  public ResponseEntity<Object> arrive(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Marketing.Visit raw = Marketing.cleanVisit(body);
    Marketing.Visit visit = new Marketing.Visit(raw.link(), LinkMode.SITE, raw.via(), raw.lang(), raw.referrer(), null);
    visits.arrive(visit, Requests.clientIp(request), Requests.country(request), Requests.userAgent(request));
    return ok(Fields.OK, true);
  }
}
