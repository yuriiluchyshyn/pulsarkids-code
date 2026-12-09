package com.pulsarkids.api.site.core;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.site.model.SiteBuildState;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Orders the public site built anew — through GitHub Actions, the only place
 * that builds it (`.github/workflows/site-availability.yml`). The site is
 * static: which games have a page, and every number of games it says, are
 * fixed when it is built from `GET /api/site/build`. So when the owner saves
 * what is offered and that changes what the site shows, the API asks GitHub to
 * run the workflow (`workflow_dispatch`); a day a game opens on is caught by
 * the same workflow's nightly run.
 *
 *   SITE_BUILD_TOKEN   a fine-grained GitHub token of the repository, «Actions: read and write» only
 *   SITE_BUILD_REPO    owner/name of the repository
 *   SITE_BUILD_ENV     the environment this API serves: prod or dev (the workflow's input)
 *   SITE_BUILD_REF     the branch the workflow file is read from (main)
 */
@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class SiteBuild {
  private static final String WORKFLOW = "site-availability.yml";
  private static final String GITHUB_API = "https://api.github.com/repos/%s/actions/workflows/%s/dispatches";
  private static final String DEFAULT_REF = "main";
  private static final String DEFAULT_ENV = "prod";
  private static final String REF = "ref";
  private static final String INPUTS = "inputs";
  private static final String ENVIRONMENT = "environment";
  private static final String AUTHORIZATION = "Authorization";
  private static final String BEARER = "Bearer ";
  private static final String ACCEPT = "Accept";
  private static final String GITHUB_JSON = "application/vnd.github+json";
  private static final String API_VERSION = "X-GitHub-Api-Version";
  private static final String VERSION = "2022-11-28";
  private static final int ACCEPTED = 204;
  private static final Duration TIMEOUT = Duration.ofSeconds(10);
  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();

  private static String var(String name, String fallback) {
    String value = Env.get(name, "").strip();
    return value.isEmpty() ? fallback : value;
  }

  /** Can this server order a build at all? */
  public static boolean ready() {
    return var(Vars.SITE_BUILD_TOKEN, null) != null && var(Vars.SITE_BUILD_REPO, null) != null;
  }

  /** Orders the build when `before` and `after` (what the site is built from) differ. Never throws. */
  public static SiteBuildState orderIfChanged(Map<String, Object> before, Map<String, Object> after) {
    if (Json.write(before).equals(Json.write(after))) return SiteBuildState.UNCHANGED;
    if (!ready()) return SiteBuildState.OFF;
    try {
      String url = String.format(GITHUB_API, var(Vars.SITE_BUILD_REPO, null), WORKFLOW);
      String body = Json.write(Json.map(REF, var(Vars.SITE_BUILD_REF, DEFAULT_REF), INPUTS, Json.map(ENVIRONMENT, var(Vars.SITE_BUILD_ENV, DEFAULT_ENV))));
      HttpRequest request = HttpRequest.newBuilder(URI.create(url))
          .timeout(TIMEOUT)
          .header(AUTHORIZATION, BEARER + var(Vars.SITE_BUILD_TOKEN, null))
          .header(ACCEPT, GITHUB_JSON)
          .header(API_VERSION, VERSION)
          .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
          .build();
      HttpResponse<String> res = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
      if (res.statusCode() == ACCEPTED) return SiteBuildState.STARTED;
      log.error("[site-build] GitHub answered {}: {}", res.statusCode(), res.body());
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      log.error("[site-build] interrupted");
    } catch (Exception err) {
      log.error("[site-build] not ordered: {}", err.getMessage());
    }
    return SiteBuildState.FAILED;
  }
}
