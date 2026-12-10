package com.pulsarkids.api.web.demo;

import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.demo.DemoService;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The «Ви почали демо» letter's buttons → GET /api/demo/resume?token=…[&next=family] (`DemoService.resume`): a redirect into the demo's
 * parents' area, signed in — or to the sign-in once the account is confirmed. Nothing to read, only where to go.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.DEMO_RESUME)
public class DemoResumeController {
  /** The sessions ride in the fragment, never in a referrer; still, the page after it is told to send none. */
  private static final String REFERRER_POLICY = "Referrer-Policy";
  private static final String NO_REFERRER = "no-referrer";

  private final DemoService demos;

  @GetMapping
  public ResponseEntity<Void> resume(@RequestParam(name = Fields.TOKEN, required = false) String token, @RequestParam(name = Fields.NEXT, required = false) String next) {
    return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(demos.resume(token, next))).cacheControl(CacheControl.noStore()).header(REFERRER_POLICY, NO_REFERRER).build();
  }
}
