package com.pulsarkids.api.core;

import com.fasterxml.jackson.databind.JsonNode;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Outgoing email through Resend's HTTP API (https://resend.com/docs/api-reference/emails/send-email).
 * Three variables: RESEND_API_KEY, FEEDBACK_TO (the owner's mailbox, where
 * letters from the site are forwarded) and optionally FEEDBACK_FROM (a sender
 * on a domain verified in Resend). RESEND_ENDPOINT points it at a stand-in
 * server in tests.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Mail {
  /** Resend's API: its address and the fields of a letter. */
  private static final String RESEND_URL = "https://api.resend.com/emails";
  private static final String BEARER = "Bearer ";
  private static final String FROM = "from";
  private static final String TO = "to";
  private static final String SUBJECT = "subject";
  private static final String TEXT = "text";
  private static final String HTML = "html";
  private static final String HEADERS = "headers";
  private static final String REPLY_TO = "reply_to";
  private static final String ATTACHMENTS = "attachments";
  private static final String TEMPLATE = "template";
  private static final String SCHEDULED_AT = "scheduled_at";
  /** Resend takes at most 2000 characters in a template's variable. */
  public static final int MAX_VARIABLE = 2000;
  private static final String VARIABLES = "variables";
  private static final String REASON = "message";
  private static final String AUTHORIZATION = "Authorization";
  private static final String CONTENT_TYPE = "Content-Type";
  private static final String JSON_TYPE = "application/json";

  private static final String ID = "id";
  private static final String RECEIVING_URL = "https://api.resend.com/emails/receiving";
  /** Who forwards letters to the owner (the site's form): `FEEDBACK_FROM`. */
  private static final String DEFAULT_FROM = "Pulsar Kids <feedback@pulsarkids.com>";
  /** Who writes to families (digests, news, invoices, answers): `MAIL_FROM` — the address their replies come back to. */
  private static final String DEFAULT_FAMILY_FROM = "Pulsar Kids <hello@pulsarkids.com>";
  private static final java.util.regex.Pattern ADDRESS = java.util.regex.Pattern.compile("<([^<>\\s]+@[^<>\\s]+)>|([^\\s<>\",;]+@[^\\s<>\",;]+)");
  private static final Duration TIMEOUT = Duration.ofSeconds(60);
  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

  /** One attached file: its name and its content in base64. */
  public record Attachment(String filename, String content) {}

  private static String endpoint() {
    String own = Env.get(Vars.RESEND_ENDPOINT);
    return own == null || own.isEmpty() ? RESEND_URL : own;
  }

  public static String ownerMailbox() {
    return Env.get(Vars.FEEDBACK_TO, "").strip();
  }

  /** True when letters can be forwarded to the owner. */
  public static boolean ready() {
    String key = Env.get(Vars.RESEND_API_KEY);
    return key != null && !key.isEmpty() && !ownerMailbox().isEmpty();
  }

  /** The sender of letters forwarded to the owner. */
  public static String ownerFrom() {
    String from = Env.get(Vars.FEEDBACK_FROM, "").strip();
    return from.isEmpty() ? DEFAULT_FROM : from;
  }

  /** The sender of letters to families — `hello@`, whose replies reach the owner (ImprovMX) and the admin's «Пошта». */
  public static String familyFrom() {
    String from = Env.get(Vars.MAIL_FROM, "").strip();
    return from.isEmpty() ? DEFAULT_FAMILY_FROM : from;
  }

  /** The bare address of `Name <a@b.c>` (lower case), or null. */
  public static String addressOf(String header) {
    if (header == null) return null;
    java.util.regex.Matcher m = ADDRESS.matcher(header);
    if (!m.find()) return null;
    return (m.group(1) != null ? m.group(1) : m.group(2)).toLowerCase(java.util.Locale.ROOT);
  }

  /**
   * Send one plain-text email from the owner's forwarding address. Throws an exception whose message says why it
   * did not go. `replyTo` may be null.
   */
  public static String send(String to, String subject, String text, String replyTo, List<Attachment> attachments) {
    return send(ownerFrom(), to, subject, text, null, replyTo, attachments, Map.of());
  }

  /**
   * Send one email: `from` (`ownerFrom` / `familyFrom`), an HTML body beside the text (`html` may be null) and
   * headers of its own (`List-Unsubscribe`). Answers Resend's id of the letter.
   */
  public static String send(String from, String to, String subject, String text, String html, String replyTo, List<Attachment> attachments, Map<String, String> headers) {
    String apiKey = Env.get(Vars.RESEND_API_KEY);
    if (apiKey == null || apiKey.isEmpty()) throw new IllegalStateException("mail_not_configured");
    if (to == null || to.isEmpty()) throw new IllegalStateException("no_recipient");

    Map<String, Object> mail = Json.map(FROM, from, TO, List.of(to), SUBJECT, subject, TEXT, text);
    if (replyTo != null && !replyTo.isEmpty()) mail.put(REPLY_TO, replyTo);
    if (!attachments.isEmpty()) mail.put(ATTACHMENTS, attachments);
    if (html != null && !html.isEmpty()) mail.put(HTML, html);
    if (!headers.isEmpty()) mail.put(HEADERS, headers);

    HttpResponse<String> res;
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint()))
          .timeout(TIMEOUT)
          .header(AUTHORIZATION, BEARER + apiKey)
          .header(CONTENT_TYPE, JSON_TYPE)
          .POST(HttpRequest.BodyPublishers.ofString(Json.write(mail), StandardCharsets.UTF_8))
          .build();
      res = HTTP.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException("mail_unreachable: " + err.getMessage());
    } catch (Exception err) {
      throw new IllegalStateException("mail_unreachable: " + err.getMessage());
    }
    if (res.statusCode() / 100 != 2) {
      String detail = null;
      try {
        JsonNode body = Json.MAPPER.readTree(res.body());
        detail = Json.text(Json.at(body, REASON));
      } catch (Exception ignored) {
        // not JSON: no details
      }
      throw new IllegalStateException("mail_rejected (" + res.statusCode() + "): " + (detail == null ? "no details" : detail));
    }
    try {
      return Json.text(Json.at(Json.MAPPER.readTree(res.body()), ID));
    } catch (Exception err) {
      return null;
    }
  }

  /**
   * Send one email made of a template kept in Resend (`template`: its alias, `variables`: what fills it; the subject and
   * the text are the template's). Templates live in `pulsar-kids-mail-templates/resend/` and are put into Resend by
   * `scripts/resend-templates.mjs`. Answers Resend's id of the letter.
   */
  public static String sendTemplate(String from, String to, String template, Map<String, String> variables, Map<String, String> headers, String subject, java.time.Instant at) {
    String apiKey = Env.get(Vars.RESEND_API_KEY);
    if (apiKey == null || apiKey.isEmpty()) throw new IllegalStateException("mail_not_configured");
    if (to == null || to.isEmpty()) throw new IllegalStateException("no_recipient");
    Map<String, Object> mail = Json.map(FROM, from, TO, List.of(to), TEMPLATE, Json.map(ID, template, VARIABLES, variables));
    if (!headers.isEmpty()) mail.put(HEADERS, headers);
    if (subject != null) mail.put(SUBJECT, subject);
    if (at != null) mail.put(SCHEDULED_AT, at.toString());
    return post(apiKey, mail);
  }

  /** A letter Resend was given to send later is not sent; false — Resend refused (it went already, or the key may only send). */
  public static boolean cancel(String resendId) {
    String apiKey = Env.get(Vars.RESEND_API_KEY);
    if (apiKey == null || apiKey.isEmpty()) return false;
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint() + "/" + resendId + "/cancel"))
          .timeout(TIMEOUT)
          .header(AUTHORIZATION, BEARER + apiKey)
          .POST(HttpRequest.BodyPublishers.noBody())
          .build();
      return HTTP.send(request, HttpResponse.BodyHandlers.discarding()).statusCode() / 100 == 2;
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      return false;
    } catch (java.io.IOException err) {
      return false;
    }
  }

  private static String post(String apiKey, Map<String, Object> mail) {
    HttpResponse<String> res;
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint()))
          .timeout(TIMEOUT)
          .header(AUTHORIZATION, BEARER + apiKey)
          .header(CONTENT_TYPE, JSON_TYPE)
          .POST(HttpRequest.BodyPublishers.ofString(Json.write(mail), StandardCharsets.UTF_8))
          .build();
      res = HTTP.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException("mail_unreachable: " + err.getMessage());
    } catch (Exception err) {
      throw new IllegalStateException("mail_unreachable: " + err.getMessage());
    }
    if (res.statusCode() / 100 != 2) {
      String detail = null;
      try {
        detail = Json.text(Json.at(Json.MAPPER.readTree(res.body()), REASON));
      } catch (Exception ignored) {
        // not JSON: no details
      }
      throw new IllegalStateException("mail_rejected (" + res.statusCode() + "): " + (detail == null ? "no details" : detail));
    }
    try {
      return Json.text(Json.at(Json.MAPPER.readTree(res.body()), ID));
    } catch (Exception err) {
      return null;
    }
  }

  /**
   * A letter Resend received (Resend Inbound, `GET /emails/receiving/{id}`): `from`, `to`, `subject`, `text`, `html`,
   * `headers`, `attachments`, … Throws when it cannot be read.
   */
  public static JsonNode received(String id) {
    String apiKey = Env.get(Vars.RESEND_API_KEY);
    if (apiKey == null || apiKey.isEmpty()) throw new IllegalStateException("mail_not_configured");
    String base = Env.get(Vars.RESEND_RECEIVING_ENDPOINT, RECEIVING_URL).strip().replaceFirst("/+$", "");
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(base + "/" + java.net.URLEncoder.encode(id, StandardCharsets.UTF_8)))
          .timeout(TIMEOUT).header(AUTHORIZATION, BEARER + apiKey).GET().build();
      HttpResponse<String> res = HTTP.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
      if (res.statusCode() / 100 != 2) throw new IllegalStateException("received_unreadable (" + res.statusCode() + ")");
      return Json.MAPPER.readTree(res.body());
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException("received_unreachable: " + err.getMessage());
    } catch (java.io.IOException err) {
      throw new IllegalStateException("received_unreachable: " + err.getMessage());
    }
  }
}
