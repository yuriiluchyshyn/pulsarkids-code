package com.pulsarkids.api.web.demo;

import com.pulsarkids.api.http.Routes;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.account.Source;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.demo.DemoService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A demo by the address alone → POST /api/demo/start, body `{ email, lang?, source?, mailOffers? }` (`DemoService`). Answers the
 * parents' session `token` and `user`; the site hands the session to the cabinet in the address's fragment, and the
 * cabinet opens the form of the first child. Refusals: `invalid_email`, `account_exists` (sign in), `demo_exists` (confirm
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
        AccountService.mailOffersOf(body), Requests.clientIp(request), Requests.country(request));
    return ok(Fields.TOKEN, begun.token(),
        Fields.USER, Json.map(Fields.ID, begun.parent().getId(), Fields.EMAIL, begun.parent().getEmail()));
  }
}
