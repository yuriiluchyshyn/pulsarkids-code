package com.pulsarkids.api.core.account.auth0;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.account.Consoles;
import com.fasterxml.jackson.databind.JsonNode;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Auth0's Management API. When an account is deleted, its Auth0 users go too; a parent who proved the address with the
 * one-time code by email is asked for a password (`hasPassword`), and that password user is marked confirmed
 * (`verifyEmail`, `update:users`). Deleting: every user of the
 * address (a password sign-up and a Google one are two users of one mailbox). A machine-to-machine token is asked
 * for each deletion (they are rare; the Free plan's quota of tokens is far away).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Auth0Users {
  private static final String HTTPS = "https://";
  private static final String TOKEN_PATH = "/oauth/token";
  private static final String API_PATH = "/api/v2/";
  private static final String BY_EMAIL_PATH = "users-by-email?email=";
  private static final String USERS_PATH = "users/";
  private static final String GRANT_TYPE = "grant_type";
  private static final String CLIENT_CREDENTIALS = "client_credentials";
  private static final String CLIENT_ID = "client_id";
  private static final String CLIENT_SECRET = "client_secret";
  private static final String AUDIENCE = "audience";
  private static final String ACCESS_TOKEN = "access_token";
  private static final String USER_ID = "user_id";
  private static final String EMAIL_VERIFIED = "email_verified";
  private static final String PATCH = "PATCH";
  private static final String MESSAGE = "message";
  private static final String ERROR_DESCRIPTION = "error_description";
  private static final String AUTHORIZATION = "Authorization";
  private static final String BEARER = "Bearer ";
  private static final String CONTENT_TYPE = "Content-Type";
  private static final String JSON = "application/json";
  private static final Duration TIMEOUT = Duration.ofSeconds(10);
  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();

  /** The tenant's users as the API reaches them; tests put a stand-in here. */
  public interface Directory {
    /** The ids of the users of this address (lower case). */
    List<String> idsOf(Config config, String email) throws Exception;

    void delete(Config config, String userId) throws Exception;

    /** Mark the user's address confirmed (`email_verified`), with no letter sent. */
    default void verifyEmail(Config config, String userId) throws Exception {
      throw new UnsupportedOperationException("verifyEmail");
    }
  }

  public record Config(String domain, String clientId, String clientSecret) {}

  /** The Management API's domain and credentials; null — not set up. */
  public static Config config() {
    String domain = Env.get(Vars.AUTH0_MGMT_DOMAIN, "").strip().replaceFirst("^https?://", "").replaceFirst("/+$", "");
    String id = Env.get(Vars.AUTH0_MGMT_CLIENT_ID, "").strip();
    String secret = Env.get(Vars.AUTH0_MGMT_CLIENT_SECRET, "").strip();
    return domain.isEmpty() || id.isEmpty() || secret.isEmpty() ? null : new Config(domain, id, secret);
  }

  private static final Directory NETWORK = new Directory() {
    @Override
    public List<String> idsOf(Config config, String email) throws Exception {
      String url = HTTPS + config.domain() + API_PATH + BY_EMAIL_PATH + URLEncoder.encode(email, StandardCharsets.UTF_8);
      HttpResponse<byte[]> res = HTTP.send(authorised(config, HttpRequest.newBuilder(URI.create(url))).GET().build(), HttpResponse.BodyHandlers.ofByteArray());
      if (res.statusCode() / 100 != 2) throw refused("users-by-email", res);
      List<String> ids = new ArrayList<>();
      for (JsonNode user : Json.MAPPER.readTree(res.body())) {
        String id = Json.text(user.get(USER_ID));
        if (id != null && !id.isBlank()) ids.add(id);
      }
      return ids;
    }

    @Override
    public void verifyEmail(Config config, String userId) throws Exception {
      String url = HTTPS + config.domain() + API_PATH + USERS_PATH + URLEncoder.encode(userId, StandardCharsets.UTF_8);
      String body = Json.MAPPER.writeValueAsString(Json.map(EMAIL_VERIFIED, true));
      HttpResponse<byte[]> res = HTTP.send(authorised(config, HttpRequest.newBuilder(URI.create(url)))
          .header(CONTENT_TYPE, JSON).method(PATCH, HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofByteArray());
      if (res.statusCode() / 100 != 2) throw refused("verify email", res);
    }

    @Override
    public void delete(Config config, String userId) throws Exception {
      String url = HTTPS + config.domain() + API_PATH + USERS_PATH + URLEncoder.encode(userId, StandardCharsets.UTF_8);
      HttpResponse<byte[]> res = HTTP.send(authorised(config, HttpRequest.newBuilder(URI.create(url))).DELETE().build(), HttpResponse.BodyHandlers.ofByteArray());
      // 404 — gone already: nothing left to delete.
      if (res.statusCode() / 100 != 2 && res.statusCode() != 404) throw refused("delete user", res);
    }
  };

  /** Auth0's refusal as the owner reads it: what was asked, the status, and Auth0's own words. */
  private static IllegalStateException refused(String what, HttpResponse<byte[]> res) {
    String said = new String(res.body(), StandardCharsets.UTF_8);
    try {
      JsonNode body = Json.MAPPER.readTree(said);
      String message = Json.text(body.get(MESSAGE));
      if (message == null) message = Json.text(body.get(ERROR_DESCRIPTION));
      if (message != null) said = message;
    } catch (Exception ignored) {
      // Not JSON: the text as it came.
    }
    if (said.length() > 300) said = said.substring(0, 300) + "…";
    return new IllegalStateException("Auth0 " + what + ": HTTP " + res.statusCode() + (said.isBlank() ? "" : " — " + said));
  }

  private static HttpRequest.Builder authorised(Config config, HttpRequest.Builder request) throws Exception {
    return request.header(AUTHORIZATION, BEARER + token(config)).timeout(TIMEOUT);
  }

  private static String token(Config config) throws Exception {
    String body = Json.MAPPER.writeValueAsString(Json.map(
        GRANT_TYPE, CLIENT_CREDENTIALS,
        CLIENT_ID, config.clientId(),
        CLIENT_SECRET, config.clientSecret(),
        AUDIENCE, HTTPS + config.domain() + API_PATH));
    HttpRequest request = HttpRequest.newBuilder(URI.create(HTTPS + config.domain() + TOKEN_PATH))
        .header(CONTENT_TYPE, JSON)
        .timeout(TIMEOUT)
        .POST(HttpRequest.BodyPublishers.ofString(body))
        .build();
    HttpResponse<byte[]> res = HTTP.send(request, HttpResponse.BodyHandlers.ofByteArray());
    if (res.statusCode() / 100 != 2) throw refused("token", res);
    String token = Json.text(Json.MAPPER.readTree(res.body()).get(ACCESS_TOKEN));
    if (token == null || token.isBlank()) throw new IllegalStateException("auth0_token_missing");
    return token;
  }

  private static volatile Directory directory = NETWORK;
  private static volatile Config fixedConfig;

  /** For tests: another directory and the config it is reached with (null, null — the network and the environment again). */
  public static void useDirectory(Directory stand, Config config) {
    directory = stand == null ? NETWORK : stand;
    fixedConfig = config;
  }

  private static Config current() {
    return fixedConfig != null ? fixedConfig : config();
  }

  /** Whether the Management API is set up here. */
  public static boolean enabled() {
    return current() != null;
  }

  /** The ids of every Auth0 user of this address. Throws when Auth0 cannot be asked, or is not set up. */
  public static List<String> find(String email) throws Exception {
    Config config = current();
    if (config == null) throw new IllegalStateException("auth0_mgmt_not_configured");
    if (email == null || email.isBlank()) return List.of();
    return directory.idsOf(config, email.strip().toLowerCase(Locale.ROOT));
  }

  /** The prefix of a user of the Passwordless connection `email` (one-time code by email). */
  private static final String CODE_USER = "email|";

  /**
   * Whether this address signs in to Auth0 by the one-time code by email only: it has users, and every one of them is
   * of the Passwordless connection `email` — no password and no Google to sign in with (a demo confirmed by its code).
   * Not set up, or Auth0 not answering — false: the ordinary sign-in, as before.
   */
  public static boolean codeOnly(String email) {
    try {
      if (!enabled()) return false;
      List<String> ids = find(email);
      return !ids.isEmpty() && ids.stream().allMatch(Auth0Users::isCodeUser);
    } catch (Exception err) {
      return false;
    }
  }

  /** The prefix of a user of the database connection (email + password). */
  private static final String PASSWORD_USER = "auth0|";

  /**
   * Whether this address has a password to sign in to Auth0 with (a user of the database connection). Not set up, or
   * Auth0 not answering — true: nobody is held at a password step because Auth0 could not be asked.
   */
  public static boolean hasPassword(String email) {
    try {
      if (!enabled()) return true;
      return find(email).stream().anyMatch((id) -> id.startsWith(PASSWORD_USER));
    } catch (Exception err) {
      return true;
    }
  }

  /** Whether a user id is of the database connection (`auth0|…`). */
  public static boolean isPasswordUser(String userId) {
    return userId != null && userId.startsWith(PASSWORD_USER);
  }

  /** Whether a user id is of the Passwordless connection `email` (`email|…`). */
  public static boolean isCodeUser(String userId) {
    return userId != null && userId.startsWith(CODE_USER);
  }

  /** Tell Auth0 this user's address is confirmed (`update:users`). Throws when Auth0 cannot be asked, or is not set up. */
  public static void verifyEmail(String userId) throws Exception {
    Config config = current();
    if (config == null) throw new IllegalStateException("auth0_mgmt_not_configured");
    directory.verifyEmail(config, userId);
  }

  /** Each Auth0 user of this address as a page of Auth0's dashboard (`Consoles.auth0User`); empty when not set up. */
  public static List<String> dashboardPages(String email) throws Exception {
    Config config = current();
    if (config == null) return List.of();
    return find(email).stream().map((id) -> Consoles.auth0User(config.domain(), id)).filter(java.util.Objects::nonNull).toList();
  }

  /** Delete one Auth0 user (gone already — nothing to do). */
  public static void delete(String userId) throws Exception {
    Config config = current();
    if (config == null) throw new IllegalStateException("auth0_mgmt_not_configured");
    directory.delete(config, userId);
  }
}
