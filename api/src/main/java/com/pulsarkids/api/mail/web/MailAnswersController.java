package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.MailTokens;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.model.MailAnswer;
import com.pulsarkids.api.mail.service.inbox.MailAnswers;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Wire;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The answer to a letter's question, by the letter's token (`MailTokens`), with no sign-in:
 *   GET  /api/mail/answer?t=TOKEN&letter=day_3               → { given: { answer, comment } | null }
 *   POST /api/mail/answer?t=TOKEN { answer, letter, comment } → { ok }   the only thing that records one: scanners open links
 * 401 `invalid_token`; 400 `invalid_request` — an answer of another letter, a comment too long.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(MailRoutes.ANSWER)
public class MailAnswersController extends ApiController {
  private final MailAnswers answers;

  private static long asker(String token) {
    Long id = MailTokens.verify(token == null ? null : token.strip());
    if (id == null) throw new HttpError(ApiError.INVALID_TOKEN);
    return id;
  }

  @GetMapping
  public ResponseEntity<Object> read(@RequestParam(name = MailFields.TOKEN, required = false) String token, @RequestParam(name = MailFields.LETTER, required = false) String letter) {
    long parent = asker(token);
    EngagementStep step = Wire.of(EngagementStep.class, letter);
    if (step == null || MailAnswer.of(step).isEmpty()) throw new HttpError(ApiError.INVALID_REQUEST);
    return ok(MailFields.GIVEN, answers.read(parent, step));
  }

  @PostMapping
  public ResponseEntity<Object> answer(@RequestParam(name = MailFields.TOKEN, required = false) String token, @RequestBody(required = false) JsonNode body) {
    long parent = asker(token);
    MailAnswer answer = Wire.of(MailAnswer.class, Json.at(body, MailFields.ANSWER));
    if (answer == null || answer.getLetter() != Wire.of(EngagementStep.class, Json.at(body, MailFields.LETTER))) throw new HttpError(ApiError.INVALID_REQUEST);
    answers.keep(parent, answer, Json.text(Json.at(body, MailFields.COMMENT)), Instant.now());
    return ok(Fields.OK, true);
  }
}
