package com.pulsarkids.api;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.support.TestEnv;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Properties;
import java.util.TreeSet;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.MessageSource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/**
 * A guard for moving code around without changing what it does: the service's outer face is recorded once and
 * compared on every run — every address with its handler, what each address answers to a stranger, a parent and the
 * owner, and every text of every language. Started without lazy beans, so a bean that cannot be built fails here
 * instead of on its first request in production.
 *
 * <p>The records live in src/test/resources/contract/. To accept a deliberate change of the face:
 * `mvn test-compile surefire:test@contract -Dsnapshot.update=true`, and read the diff in git before committing it.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = "spring.main.lazy-initialization=false")
@org.springframework.context.annotation.Import({com.pulsarkids.api.support.StubSwitches.class, com.pulsarkids.api.support.StubLetters.class})
@DirtiesContext
class ContractSnapshotTest {
  private static final Path DIR = Path.of("src/test/resources/contract");
  private static final boolean UPDATE = Boolean.getBoolean("snapshot.update");
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  /** What changes from run to run and says nothing of the contract. */
  private static final List<Pattern[]> VOLATILE = List.of(
      new Pattern[] {Pattern.compile("eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+")},
      new Pattern[] {Pattern.compile("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?(Z|[+-]\\d{2}:\\d{2})?")},
      new Pattern[] {Pattern.compile("\\d{4}-\\d{2}-\\d{2}")},
      new Pattern[] {Pattern.compile("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")},
      new Pattern[] {Pattern.compile("\\b\\d{9,}\\b")},
      new Pattern[] {Pattern.compile("\\b[0-9a-f]{16,}\\b")},
      new Pattern[] {Pattern.compile("(\"(?:remaining\\w*|used\\w*|left\\w*|seconds\\w*|startedAt|builtAt|uptime\\w*|version)\"\\s*:\\s*)[^,}\\]]+")});

  @LocalServerPort
  int port;

  @Autowired
  RequestMappingHandlerMapping mappings;

  @Autowired
  @Qualifier("messageSource")
  MessageSource messageSource;

  @BeforeAll
  static void env() {
    TestEnv.start();
  }

  private record Route(String method, String path, String handler) {}

  private List<Route> routes() {
    List<Route> out = new ArrayList<>();
    mappings.getHandlerMethods().forEach((RequestMappingInfo info, org.springframework.web.method.HandlerMethod method) -> {
      var methods = info.getMethodsCondition().getMethods();
      var handler = method.getBeanType().getSimpleName() + "#" + method.getMethod().getName();
      for (String path : info.getPatternValues()) {
        if (methods.isEmpty()) out.add(new Route("ANY", path, handler));
        for (RequestMethod m : methods) out.add(new Route(m.name(), path, handler));
      }
    });
    // Deleting comes last: `DELETE /api/state` takes the account the other calls use.
    out.sort(Comparator.comparing((Route r) -> r.method().equals("DELETE")).thenComparing(Route::path).thenComparing(Route::method).thenComparing(Route::handler));
    return out;
  }

  @Test
  void routesAndHandlers() throws IOException {
    StringBuilder text = new StringBuilder();
    for (Route r : routes()) text.append(r.method()).append(' ').append(r.path()).append(" -> ").append(r.handler()).append('\n');
    check("routes.txt", text.toString());
  }

  @Test
  void answers() throws Exception {
    StringBuilder text = new StringBuilder();
    for (Route r : routes()) {
      if (r.method().equals("ANY")) continue;
      // Fresh sessions for every address: one of them signs the family out everywhere, another deletes the account.
      String[] tokens = login();
      String path = r.path().replaceAll("\\{[^}]+}", "1");
      for (String who : List.of("anonymous", "parent", "child", "admin")) {
        HttpResponse<String> res = call(r.method(), path, who, tokens);
        text.append(r.method()).append(' ').append(path).append(" [").append(who).append("] ").append(res.statusCode()).append(' ')
            .append(clean(res.body())).append('\n');
      }
    }
    check("answers.txt", text.toString());
  }

  @Test
  void texts() throws IOException {
    TreeSet<String> keys = new TreeSet<>();
    var resolver = new PathMatchingResourcePatternResolver();
    for (String pattern : List.of("classpath*:messages*.properties", "classpath*:messages/**/*.properties")) {
      for (Resource file : resolver.getResources(pattern)) {
        Properties p = new Properties();
        try (var in = new java.io.InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8)) {
          p.load(in);
        }
        keys.addAll(p.stringPropertyNames());
      }
    }
    StringBuilder text = new StringBuilder();
    for (Lang lang : Lang.values()) {
      Locale locale = Locale.forLanguageTag(lang.getCode());
      for (String key : keys) {
        text.append(lang.getCode()).append(' ').append(key).append(" = ")
            .append(messageSource.getMessage(key, null, "<MISSING>", locale).replace("\n", "\\n")).append('\n');
      }
    }
    check("texts.txt", text.toString());
  }

  /** (Again) a parent with two children — the same save ApiTest makes — and a child's token for the first. */
  private String[] login() throws Exception {
    HttpResponse<String> res = call("POST", "/api/auth/login", "anonymous", null, "{\"email\":\"contract.snapshot@gmail.com\",\"create\":true}");
    String parent = com.pulsarkids.api.common.json.Json.parse(res.body()).path("token").asText();
    String save = """
        {"state": {"activeChildId": "kid-1", "parentLang": "uk", "children": [
          {"id": "kid-1", "profile": {"name": "Марко", "nickname": "Marko_Snap", "pin": "1234", "gender": "boy", "birthYear": 2019},
           "themeId": "lego", "artifacts": 12, "tasksCompleted": 30, "progress": {"math:add": 4, "math:add#plays": 7},
           "treasures": ["world:lego:b1"], "milestones": [{"id": "m1", "amount": 50, "reward": "Морозиво"}],
           "settings": {"soundOn": false, "currency": "UAH", "gameLang": "uk",
                        "timeControl": {"sessionDurationMinutes": 20, "cooldownMinutes": 30, "maxDailyMinutes": 0}}},
          {"id": "kid-2", "profile": {"name": "Оля"}}]}}""";
    call("PUT", "/api/state", "parent", new String[] {parent, null}, save);
    HttpResponse<String> child = call("POST", "/api/auth/child-login", "parent", new String[] {parent, null}, "{\"childId\":\"kid-1\"}");
    return new String[] {parent, com.pulsarkids.api.common.json.Json.parse(child.body()).path("token").asText()};
  }

  private HttpResponse<String> call(String method, String path, String who, String[] tokens) throws Exception {
    return call(method, path, who, tokens, method.equals("POST") || method.equals("PUT") || method.equals("PATCH") ? "{}" : null);
  }

  private HttpResponse<String> call(String method, String path, String who, String[] tokens, String body) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
    if (body != null) request.header("Content-Type", "application/json");
    request.header("Accept-Language", "uk");
    if (who.equals("parent")) request.header("Authorization", "Bearer " + tokens[0]);
    if (who.equals("child")) request.header("Authorization", "Bearer " + tokens[1]);
    if (who.equals("admin")) request.header("x-admin-key", TestEnv.ADMIN_KEY);
    return HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
  }

  private static String clean(String body) {
    String out = body.replace("\n", "\\n");
    for (Pattern[] p : VOLATILE) {
      var m = p[0].matcher(out);
      out = m.groupCount() > 0 && p[0].pattern().startsWith("(\"") ? m.replaceAll("$1<v>") : m.replaceAll("<v>");
    }
    return out.length() > 2000 ? out.substring(0, 2000) + "…" : out;
  }

  private static void check(String name, String actual) throws IOException {
    Path file = DIR.resolve(name);
    if (UPDATE || !Files.exists(file)) {
      Files.createDirectories(DIR);
      Files.writeString(file, actual);
      return;
    }
    assertEquals(Files.readString(file), actual, "the service's face changed: " + file + " (see the class's comment)");
  }
}
