package com.pulsarkids.api.core;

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
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Brevo's HTTP API (https://developers.brevo.com/reference): the families as contacts with attributes and lists, the
 * events that start Brevo's automations, letters made of Brevo's templates, and what became of each letter. On only
 * with `BREVO_SYNC=on` and `BREVO_API_KEY`; `BREVO_ENDPOINT` points it at a stand-in server in tests. A refusal is
 * thrown as `brevo_rejected (status): message`, an outage as `brevo_unreachable: …`.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Brevo {
  private static final String URL = "https://api.brevo.com/v3";
  private static final String ON = "on";
  private static final String API_KEY = "api-key";
  private static final String ACCEPT = "Accept";
  private static final String CONTENT_TYPE = "Content-Type";
  private static final String JSON_TYPE = "application/json";
  private static final String GET = "GET";
  private static final String POST = "POST";
  private static final String DELETE = "DELETE";
  private static final String MESSAGE = "message";
  private static final int NOT_FOUND = 404;
  private static final int PAGE = 500;
  private static final Duration TIMEOUT = Duration.ofSeconds(30);
  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

  private static final String CONTACTS = "/contacts";
  private static final String ATTRIBUTES = "/contacts/attributes";
  private static final String NORMAL = "/contacts/attributes/normal/";
  private static final String FOLDERS = "/contacts/folders";
  private static final String LISTS = "/contacts/lists";
  private static final String EVENTS = "/events";
  private static final String TEMPLATES = "/smtp/templates";
  private static final String SEND = "/smtp/email";
  private static final String HISTORY = "/smtp/statistics/events";

  private static final String EMAIL = "email";
  private static final String NAME = "name";
  private static final String TYPE = "type";
  private static final String ID = "id";
  private static final String FOLDER_ID = "folderId";
  private static final String ATTRS = "attributes";
  private static final String LIST_IDS = "listIds";
  private static final String UNLINK = "unlinkListIds";
  private static final String UPDATE_ENABLED = "updateEnabled";
  private static final String EVENT_NAME = "event_name";
  private static final String IDENTIFIERS = "identifiers";
  private static final String EMAIL_ID = "email_id";
  private static final String EVENT_PROPERTIES = "event_properties";
  private static final String TO = "to";
  private static final String TEMPLATE_ID = "templateId";
  private static final String PARAMS = "params";
  private static final String MESSAGE_ID = "messageId";

  /** The type of a contact attribute in Brevo. */
  public enum AttributeType {
    TEXT, DATE, BOOLEAN;

    String wire() {
      return name().toLowerCase();
    }
  }

  /** One thing that happened to a letter Brevo sent: `event` — requests, delivered, opened, clicks, bounces, blocked… */
  public record Happening(String event, String at, String subject, Long templateId, String messageId, String reason) {}

  /** Whether this instance keeps families in Brevo. */
  public static boolean on() {
    String key = Env.get(Vars.BREVO_API_KEY);
    return ON.equalsIgnoreCase(Env.get(Vars.BREVO_SYNC, "").strip()) && key != null && !key.isBlank();
  }

  private static String endpoint() {
    String own = Env.get(Vars.BREVO_ENDPOINT);
    return own == null || own.isBlank() ? URL : own;
  }

  private static String q(String value) {
    return URLEncoder.encode(value, StandardCharsets.UTF_8);
  }

  /** The names of the contact attributes Brevo has (upper case, as Brevo keeps them). */
  public static List<String> attributes() {
    List<String> names = new ArrayList<>();
    for (JsonNode one : call(GET, ATTRIBUTES, null).path(ATTRS)) names.add(Json.text(one.get(NAME)));
    return names;
  }

  public static void createAttribute(String name, AttributeType type) {
    call(POST, NORMAL + q(name), Json.map(TYPE, type.wire()));
  }

  /** The id of the folder of lists with this name, made when there is none. */
  public static long folder(String name) {
    for (JsonNode one : call(GET, FOLDERS + "?limit=50", null).path("folders")) if (name.equals(Json.text(one.get(NAME)))) return one.get(ID).asLong();
    return call(POST, FOLDERS, Json.map(NAME, name)).get(ID).asLong();
  }

  /** The id of the list with this name, made in `folderId` when there is none. */
  public static long list(String name, long folderId) {
    for (JsonNode one : call(GET, LISTS + "?limit=50", null).path("lists")) if (name.equals(Json.text(one.get(NAME)))) return one.get(ID).asLong();
    return call(POST, LISTS, Json.map(NAME, name, FOLDER_ID, folderId)).get(ID).asLong();
  }

  /** Makes or updates a contact: its attributes, the lists it joins and the lists it leaves. */
  public static void saveContact(String email, Map<String, Object> attributes, List<Long> join, List<Long> leave) {
    Map<String, Object> body = Json.map(EMAIL, email, ATTRS, attributes, UPDATE_ENABLED, true);
    if (!join.isEmpty()) body.put(LIST_IDS, join);
    if (!leave.isEmpty()) body.put(UNLINK, leave);
    call(POST, CONTACTS, body);
  }

  /** Brevo's id of the contact, or null when there is none. */
  public static Long contactId(String email) {
    JsonNode found = callOrNull(GET, CONTACTS + "/" + q(email) + "?identifierType=email_id");
    return found == null || !found.has(ID) ? null : found.get(ID).asLong();
  }

  /** Deletes the contact with what Brevo knew of it; one already gone is no error. */
  public static void deleteContact(String email) {
    callOrNull(DELETE, CONTACTS + "/" + q(email) + "?identifierType=email_id");
  }

  /** Every address in a list. */
  public static List<String> listed(long listId) {
    List<String> emails = new ArrayList<>();
    for (int offset = 0;; offset += PAGE) {
      JsonNode page = call(GET, LISTS + "/" + listId + CONTACTS + "?limit=" + PAGE + "&offset=" + offset, null);
      JsonNode contacts = page.path("contacts");
      for (JsonNode one : contacts) emails.add(Json.text(one.get(EMAIL)));
      if (contacts.size() < PAGE) return emails;
    }
  }

  /** Tells Brevo something happened to a contact: its automations that start with this event start. */
  public static void track(String email, String event, Map<String, Object> properties) {
    call(POST, EVENTS, Json.map(EVENT_NAME, event, IDENTIFIERS, Json.map(EMAIL_ID, email), EVENT_PROPERTIES, properties));
  }

  /** The id of the active template with this name, or null. */
  public static Long template(String name) {
    for (JsonNode one : call(GET, TEMPLATES + "?templateStatus=true&limit=1000", null).path("templates")) {
      if (name.equals(Json.text(one.get(NAME)))) return one.get(ID).asLong();
    }
    return null;
  }

  /** Sends a letter made of a Brevo template, filled with `params`; answers Brevo's id of the letter. */
  public static String sendTemplate(String to, long templateId, Map<String, Object> params) {
    JsonNode sent = call(POST, SEND, Json.map(TO, List.of(Json.map(EMAIL, to)), TEMPLATE_ID, templateId, PARAMS, params));
    return Json.text(sent.get(MESSAGE_ID));
  }

  /** What happened to the letters Brevo sent this address, newest first. */
  public static List<Happening> history(String email) {
    List<Happening> all = new ArrayList<>();
    for (JsonNode one : call(GET, HISTORY + "?limit=100&sort=desc&email=" + q(email), null).path("events")) {
      all.add(new Happening(Json.text(one.get("event")), Json.text(one.get("date")), Json.text(one.get("subject")),
          one.hasNonNull(TEMPLATE_ID) ? one.get(TEMPLATE_ID).asLong() : null, Json.text(one.get(MESSAGE_ID)), Json.text(one.get("reason"))));
    }
    return all;
  }

  private static JsonNode callOrNull(String method, String path) {
    HttpResponse<String> res = exchange(method, path, null);
    if (res.statusCode() == NOT_FOUND) return null;
    return answer(res);
  }

  private static JsonNode call(String method, String path, Object body) {
    return answer(exchange(method, path, body));
  }

  private static JsonNode answer(HttpResponse<String> res) {
    String text = res.body() == null ? "" : res.body();
    if (res.statusCode() / 100 != 2) {
      String detail = null;
      try {
        detail = Json.text(Json.at(Json.MAPPER.readTree(text), MESSAGE));
      } catch (Exception ignored) {
        // not JSON: no details
      }
      throw new IllegalStateException("brevo_rejected (" + res.statusCode() + "): " + (detail == null ? "no details" : detail));
    }
    if (text.isBlank()) return Json.object();
    try {
      return Json.MAPPER.readTree(text);
    } catch (Exception err) {
      return Json.object();
    }
  }

  private static HttpResponse<String> exchange(String method, String path, Object body) {
    String key = Env.get(Vars.BREVO_API_KEY);
    if (key == null || key.isBlank()) throw new IllegalStateException("brevo_not_configured");
    HttpRequest.BodyPublisher publisher = body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body), StandardCharsets.UTF_8);
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create(endpoint() + path)).timeout(TIMEOUT)
        .header(API_KEY, key).header(ACCEPT, JSON_TYPE).method(method, publisher);
    if (body != null) request.header(CONTENT_TYPE, JSON_TYPE);
    try {
      return HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException("brevo_unreachable: " + err.getMessage());
    } catch (Exception err) {
      throw new IllegalStateException("brevo_unreachable: " + err.getMessage());
    }
  }
}
