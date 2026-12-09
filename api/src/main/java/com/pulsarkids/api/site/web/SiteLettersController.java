package com.pulsarkids.api.site.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.feedback.FeedbackRules;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Secrets;
import com.pulsarkids.api.data.feedback.Feedback;
import com.pulsarkids.api.data.feedback.FeedbackRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.feedback.FeedbackService;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.site.SiteRoutes;
import com.pulsarkids.api.site.service.SiteLetterService;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * «Написати нам» on the public site — anyone may write:
 *
 *   POST /api/site/letters  { kind, message, email?, files: [{ name, type, size }] }
 *        stores the text. Without files the letter is forwarded to the owner's
 *        mailbox at once; with files → `{ id, token }` to send them with.
 *   PUT  /api/site/letters  { id, token, file, part, data }   one base64 piece of a file
 *   POST /api/site/letters  { id, token, finish: true }       forward it, files attached
 *
 * Photos and videos are never kept: they wait in the database only until the
 * email with them has left (`FeedbackRules` holds the limits). The owner reads
 * and answers them in their mailbox: the letter's Reply-To is the sender.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(SiteRoutes.LETTERS)
public class SiteLettersController extends ApiController {
  private final FeedbackService feedback;
  private final SiteLetterService letters;
  private final SchemaService schema;

  /** A letter comes in (or, with `finish`, its last file has). */
  @PostMapping
  public ResponseEntity<Object> receive(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    schema.ensure();
    if (Json.truthy(Json.at(body, Fields.FINISH))) {
      JsonNode id = Json.at(body, Fields.ID);
      if (!Json.isInt(id) || !Secrets.safeEqual(Json.text(Json.at(body, Fields.TOKEN)), SiteLetterService.uploadToken(Json.intOf(id)))) return refuse(ApiError.INVALID_TICKET);
      Feedback letter = feedback.get((int) Json.intOf(id));
      if (letter == null) return refuse(ApiError.NOT_FOUND);
      if (feedback.close(letter.getId())) letters.deliver(letter);
      return ok(Fields.OK, true);
    }

    // A field no person sees or fills: whoever did is a robot. It gets its "ok".
    if (Json.truthy(Json.at(body, Fields.TRAP))) return ok(Fields.OK, true);

    FeedbackRules.Checked checked = FeedbackRules.validateLetter(body);
    if (checked.error() != null) return refuse(checked.error());

    String sender = SiteLetterService.senderOf(Requests.clientIp(request));
    FeedbackRepository.Recent recent = feedback.countRecent(sender);
    if (recent.getMine() >= FeedbackRules.MAX_PER_HOUR || recent.getEveryone() >= FeedbackRules.MAX_PER_DAY) return refuse(ApiError.TOO_MANY);

    String agent = Requests.userAgent(request);
    Feedback letter = feedback.create(checked.letter(), checked.letter().files().isEmpty(), sender, agent.length() > 300 ? agent.substring(0, 300) : agent, messages.lang());
    if (letter.isClosed()) {
      letters.deliver(letter);
      return ok(Fields.OK, true);
    }
    return ok(Fields.OK, true, Fields.ID, letter.getId(), Fields.TOKEN, SiteLetterService.uploadToken(letter.getId()));
  }

  /** One piece of an attached file, with the letter's token. */
  @PutMapping
  public ResponseEntity<Object> part(@RequestBody(required = false) JsonNode body) {
    schema.ensure();
    JsonNode id = Json.at(body, Fields.ID);
    if (!Json.isInt(id) || !Secrets.safeEqual(Json.text(Json.at(body, Fields.TOKEN)), SiteLetterService.uploadToken(Json.intOf(id)))) return refuse(ApiError.INVALID_TICKET);
    Feedback letter = feedback.get((int) Json.intOf(id));
    JsonNode file = Json.at(body, Fields.FILE);
    JsonNode part = Json.at(body, Fields.PART);
    JsonNode data = Json.at(body, Fields.DATA);
    if (letter == null
        || !FeedbackRules.validPart(FeedbackService.filesOf(letter), letter.isClosed(), Json.iso(letter.getCreatedAt()), file, part, data, System.currentTimeMillis())) {
      return refuse(ApiError.INVALID_PART);
    }
    feedback.savePart(letter.getId(), (int) Json.intOf(file), (int) Json.intOf(part), data.textValue());
    return ok(Fields.OK, true);
  }
}
