package com.pulsarkids.api.mail.web.admin;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.aop.AdminOnly;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.model.notices.Mailing;
import com.pulsarkids.api.mail.model.programmes.InfoProgramme;
import com.pulsarkids.api.mail.service.engagement.EngagementProgramme;
import com.pulsarkids.api.mail.service.notices.MailingsService;
import com.pulsarkids.api.mail.service.programmes.DiscoverLetters;
import com.pulsarkids.api.mail.service.programmes.ProgrammeLetters;
import com.pulsarkids.api.mail.service.programmes.RhythmLetters;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Wire;
import java.time.Instant;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The mailings and the engagement programme, for the owner (`x-admin-key`):
 *
 *   GET  /api/admin/mailings                                        → { mailings: [{ id, subscribed, total, enabled, soon }] }
 *   GET  /api/admin/mailings?id=digest&who=&subscribed=&page=1      → { rows, total, page, pageSize }
 *   GET  /api/admin/engagement                                      → { enabled, since, euDiscounts }   the programme for everyone
 *   PUT  /api/admin/engagement { enabled?, euDiscounts? }                          → the same
 *   GET  /api/admin/programmes                                      → { enabled, startTopics, returnTopics }   START_PROGRAM / RETURN_PROGRAM
 *   PUT  /api/admin/programmes { enabled }                                         → the same
 *   GET  /api/admin/discover                                        → { enabled, topics }   DISCOVER
 *   PUT  /api/admin/discover { enabled }                                           → the same
 *   GET  /api/admin/plan-rhythm                                     → { enabled, topics }   PLAN_RHYTHM
 *   PUT  /api/admin/plan-rhythm { enabled }                                        → the same
 */
@AdminOnly
@RestController
@RequiredArgsConstructor
public class AdminMailingsController extends ApiController {
  private final MailingsService mailings;
  private final EngagementProgramme engagementProgramme;
  private final ProgrammeLetters programmes;
  private final DiscoverLetters discover;
  private final RhythmLetters rhythm;

  @GetMapping(MailRoutes.ADMIN_MAILINGS)
  public ResponseEntity<Object> mailings(@RequestParam(name = MailFields.ID, required = false) String id, @RequestParam(name = MailFields.WHO, required = false) String who,
      @RequestParam(name = MailFields.SUBSCRIBED, required = false) Boolean subscribed, @RequestParam(name = Fields.PAGE, defaultValue = "1") int page) {
    if (id == null) return ok(MailFields.MAILINGS, mailings.all());
    Mailing mailing = Wire.of(Mailing.class, id);
    if (mailing == null) throw new HttpError(ApiError.NOT_FOUND);
    return ok(mailings.accounts(mailing, who, subscribed, Math.max(1, page)));
  }

  private static Map<String, Object> view(Engagement.Programme programme) {
    return Json.map(Fields.ENABLED, programme.on(), MailFields.SINCE, Json.iso(programme.since()), MailFields.EU_DISCOUNTS, programme.euDiscounts());
  }

  @GetMapping(MailRoutes.ADMIN_ENGAGEMENT)
  public ResponseEntity<Object> engagement() {
    return ok(view(engagementProgramme.programme()));
  }

  @PutMapping(MailRoutes.ADMIN_ENGAGEMENT)
  public ResponseEntity<Object> switchTo(@RequestBody(required = false) JsonNode body) {
    JsonNode on = Json.at(body, Fields.ENABLED);
    JsonNode eu = Json.at(body, MailFields.EU_DISCOUNTS);
    if (!on.isBoolean() && !eu.isBoolean()) throw new HttpError(ApiError.INVALID_REQUEST);
    if (eu.isBoolean()) engagementProgramme.discountsInEu(eu.booleanValue());
    if (on.isBoolean()) engagementProgramme.switchTo(on.booleanValue(), Instant.now());
    return ok(view(engagementProgramme.programme()));
  }

  @GetMapping(MailRoutes.ADMIN_PROGRAMMES)
  public ResponseEntity<Object> programmes() {
    return ok(programmesView());
  }

  @PutMapping(MailRoutes.ADMIN_PROGRAMMES)
  public ResponseEntity<Object> switchProgrammes(@RequestBody(required = false) JsonNode body) {
    JsonNode on = Json.at(body, Fields.ENABLED);
    if (!on.isBoolean()) throw new HttpError(ApiError.INVALID_REQUEST);
    programmes.switchTo(on.booleanValue());
    return ok(programmesView());
  }

  private Map<String, Object> programmesView() {
    Integer start = null;
    Integer back = null;
    try {
      Map<InfoProgramme, java.util.Set<String>> topics = programmes.topics(true, Instant.now());
      start = topics.get(InfoProgramme.START).size();
      back = topics.get(InfoProgramme.RETURN).size();
    } catch (RuntimeException err) {
      // Brevo out of reach: the switch still shows, the counts do not.
    }
    Map<String, Object> out = new java.util.LinkedHashMap<>();
    out.put(Fields.ENABLED, programmes.on());
    out.put(MailFields.START_TOPICS, start);
    out.put(MailFields.RETURN_TOPICS, back);
    return out;
  }

  @GetMapping(MailRoutes.ADMIN_DISCOVER)
  public ResponseEntity<Object> discover() {
    return ok(discoverView());
  }

  @PutMapping(MailRoutes.ADMIN_DISCOVER)
  public ResponseEntity<Object> switchDiscover(@RequestBody(required = false) JsonNode body) {
    JsonNode on = Json.at(body, Fields.ENABLED);
    if (!on.isBoolean()) throw new HttpError(ApiError.INVALID_REQUEST);
    discover.switchTo(on.booleanValue());
    return ok(discoverView());
  }

  private Map<String, Object> discoverView() {
    Integer topics = null;
    try {
      topics = discover.topics(true, Instant.now()).size();
    } catch (RuntimeException err) {
      // Brevo out of reach: the switch still shows, the count does not.
    }
    Map<String, Object> out = new java.util.LinkedHashMap<>();
    out.put(Fields.ENABLED, discover.on());
    out.put(MailFields.TOPICS, topics);
    return out;
  }

  @GetMapping(MailRoutes.ADMIN_PLAN_RHYTHM)
  public ResponseEntity<Object> rhythm() {
    return ok(rhythmView());
  }

  @PutMapping(MailRoutes.ADMIN_PLAN_RHYTHM)
  public ResponseEntity<Object> switchRhythm(@RequestBody(required = false) JsonNode body) {
    JsonNode on = Json.at(body, Fields.ENABLED);
    if (!on.isBoolean()) throw new HttpError(ApiError.INVALID_REQUEST);
    rhythm.switchTo(on.booleanValue());
    return ok(rhythmView());
  }

  private Map<String, Object> rhythmView() {
    Integer topics = null;
    try {
      topics = rhythm.topics(true, Instant.now()).size();
    } catch (RuntimeException err) {
      // Brevo out of reach: the switch still shows, the count does not.
    }
    Map<String, Object> out = new java.util.LinkedHashMap<>();
    out.put(Fields.ENABLED, rhythm.on());
    out.put(MailFields.TOPICS, topics);
    return out;
  }
}
