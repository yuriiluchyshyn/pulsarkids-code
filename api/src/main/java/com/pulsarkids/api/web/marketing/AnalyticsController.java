package com.pulsarkids.api.web.marketing;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.marketing.Analytics;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.service.marketing.analytics.AnalyticsService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * What the game counts, on its way to Google Analytics (`../docs/architecture/website-code-implementation/analytics.md`):
 *
 *   POST /api/events  { client, session, events: [{ name, params, at }] }  → 204
 *
 * `client` is the device's own random id (`game/src/core/app/device.ts`), sent
 * on as a keyed hash; only the events and details on the lists pass
 * (`Analytics`). The body is read whatever its type: a closing page sends it
 * as plain text (`navigator.sendBeacon`). No session is asked — the trial game
 * is counted too — so one address is held to a limit (`AnalyticsService.allowed`).
 * The answer is always empty: nothing to wait for.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.EVENTS)
public class AnalyticsController extends ApiController {
  private final AnalyticsService analytics;

  @PostMapping(consumes = MediaType.ALL_VALUE)
  public ResponseEntity<Void> collect(HttpServletRequest request, @RequestBody(required = false) String body) {
    if (!analytics.allowed(Requests.clientIp(request))) return ResponseEntity.noContent().build();
    JsonNode json;
    try {
      json = Json.parse(body == null ? "" : body);
    } catch (IllegalArgumentException err) {
      return ResponseEntity.noContent().build();
    }
    analytics.forward(Analytics.read(json, System.currentTimeMillis()), Requests.country(request));
    return ResponseEntity.noContent().build();
  }
}
