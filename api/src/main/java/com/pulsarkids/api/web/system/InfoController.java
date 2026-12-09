package com.pulsarkids.api.web.system;

import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.Fields;
import java.lang.management.ManagementFactory;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.info.BuildProperties;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * What API runs (docs/architecture/versions.md), open to anyone:
 *
 *   GET /api/info → { name, version, builtAt, startedAt }
 *
 * `version` — api/pom.xml, raised by scripts/version.mjs on a release; `builtAt` — when the jar was built, which is in
 * the deploy itself (scripts/deploy.sh, GitHub's deploy.yml); `startedAt` — when this process started (a deploy, or a
 * restart after the variables changed). The front ends write them on their `<html>` tag; null — run without Maven's
 * build-info.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.INFO)
public class InfoController extends ApiController {
  private static final String NAME = "pulsar-api";

  private final ObjectProvider<BuildProperties> build;

  @GetMapping
  public ResponseEntity<Object> info() {
    BuildProperties info = build.getIfAvailable();
    Instant started = Instant.ofEpochMilli(ManagementFactory.getRuntimeMXBean().getStartTime());
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Json.map(
        Fields.NAME, NAME,
        Fields.VERSION, info == null ? null : info.getVersion(),
        Fields.BUILT_AT, info == null || info.getTime() == null ? null : info.getTime().toString(),
        Fields.STARTED_AT, started.toString()));
  }
}
