package com.pulsarkids.api.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Source;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.DemoService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A demo by the address alone → POST /api/demo/start, body `{ email, lang?, source? }` (`DemoService`). Answers the
 * parents' session `token`, the demo child's session `childToken`, `childId` and `user`; the site hands both sessions
 * to the game in the address's fragment. Refusals: `invalid_email`, `account_exists` (sign in), `demo_exists` (confirm
 * the account), `too_many_demos`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.DEMO_START)
public class DemoController extends ApiController {
  private final DemoService demos;
  private final HttpServletRequest request;

  @PostMapping
  public ResponseEntity<Object> start(@RequestBody(required = false) JsonNode body) {
    Lang lang = Wire.of(Lang.class, Json.at(body, Fields.LANG), messages.lang());
    DemoService.Begun begun = demos.start(Json.text(Json.at(body, Fields.EMAIL)), lang, Source.clean(Json.at(body, Fields.SOURCE)),
        Requests.clientIp(request), Requests.country(request));
    return ok(Fields.TOKEN, begun.token(), Fields.CHILD_TOKEN, begun.childToken(), Fields.CHILD_ID, begun.childId(),
        Fields.USER, Json.map(Fields.ID, begun.parent().getId(), Fields.EMAIL, begun.parent().getEmail()));
  }
}
