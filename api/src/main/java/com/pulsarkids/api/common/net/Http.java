package com.pulsarkids.api.common.net;

import com.pulsarkids.api.common.json.Json;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * What every client of an outside service (Brevo, Auth0, Google, Meta, ElevenLabs…) says the same way: the headers,
 * the JSON media type, a client with a connect timeout, a JSON body, and a call that turns an outage into one
 * exception.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Http {
  public static final String ACCEPT = "Accept";
  public static final String CONTENT_TYPE = "Content-Type";
  public static final String AUTHORIZATION = "Authorization";
  /** The prefix of a bearer token in `Authorization`. */
  public static final String BEARER = "Bearer ";
  public static final String JSON = "application/json";
  public static final int NOT_FOUND = 404;

  /** A client that gives up connecting after `connect`. */
  public static HttpClient client(Duration connect) {
    return HttpClient.newBuilder().connectTimeout(connect).build();
  }

  /** The body of a request: the value as JSON in UTF-8, or no body for null. */
  public static HttpRequest.BodyPublisher json(Object body) {
    return body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body), StandardCharsets.UTF_8);
  }

  /** Whether a status is a success (2xx). */
  public static boolean ok(int status) {
    return status / 100 == 2;
  }

  /**
   * Sends a request and reads the answer as UTF-8 text. An outage (the service out of reach, the thread interrupted)
   * is thrown as `<service>_unreachable: …`.
   */
  public static HttpResponse<String> send(HttpClient client, HttpRequest request, String service) {
    try {
      return client.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException(service + "_unreachable: " + err.getMessage());
    } catch (Exception err) {
      throw new IllegalStateException(service + "_unreachable: " + err.getMessage());
    }
  }
}
