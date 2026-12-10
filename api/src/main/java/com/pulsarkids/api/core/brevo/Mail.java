package com.pulsarkids.api.core.brevo;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Outgoing email through Brevo's transactional API (https://developers.brevo.com/reference/sendtransacemail):
 * `BREVO_API_KEY` sends, `FEEDBACK_TO` is the owner's mailbox (letters from the site are forwarded there),
 * `FEEDBACK_FROM` / `MAIL_FROM` the senders (any address of pulsarkids.com, the domain is authenticated in Brevo).
 * Templates are Brevo's, found by name (`<kind>-<lang>`, put there by `scripts/brevo-templates.mjs`).
 * `BREVO_ENDPOINT` points it at a stand-in server in tests. Incoming letters come through Brevo Inbound (`MailInbox`).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Mail {
  /** The fields of a letter in Brevo's API. */
  private static final String SENDER = "sender";
  private static final String NAME = "name";
  private static final String EMAIL = "email";
  private static final String TO = "to";
  private static final String SUBJECT = "subject";
  private static final String TEXT = "textContent";
  private static final String HTML = "htmlContent";
  private static final String HEADERS = "headers";
  private static final String REPLY_TO = "replyTo";
  private static final String ATTACHMENT = "attachment";
  private static final String CONTENT = "content";
  private static final String TEMPLATE_ID = "templateId";
  private static final String PARAMS = "params";
  private static final String SCHEDULED_AT = "scheduledAt";
  private static final String TAGS = "tags";
  /** A template's name starts with its scenario's keyword and a dash (`START_PROGRAM-first-game`). */
  private static final java.util.regex.Pattern SCENARIO = java.util.regex.Pattern.compile("^([A-Z][A-Z_]*)-");
  /** A template's variable is kept short: what the owner writes goes into one. */
  public static final int MAX_VARIABLE = 2000;

  /** Who forwards letters to the owner (the site's form): `FEEDBACK_FROM`. */
  private static final String DEFAULT_FROM = "Pulsar Kids <feedback@pulsarkids.com>";
  /** Who writes to families (digests, news, invoices, answers): `MAIL_FROM` — the address their replies come back to. */
  private static final String DEFAULT_FAMILY_FROM = "Pulsar Kids <hello@pulsarkids.com>";
  private static final java.util.regex.Pattern ADDRESS = java.util.regex.Pattern.compile("<([^<>\\s]+@[^<>\\s]+)>|([^\\s<>\",;]+@[^\\s<>\",;]+)");
  private static final java.util.regex.Pattern NAMED = java.util.regex.Pattern.compile("^\\s*\"?([^\"<]*?)\"?\\s*<");

  /** One attached file: its name and its content in base64. */
  public record Attachment(String filename, String content) {}

  public static String ownerMailbox() {
    return Env.get(Vars.FEEDBACK_TO, "").strip();
  }

  private static boolean keyed() {
    String key = Env.get(Vars.BREVO_API_KEY);
    return key != null && !key.isBlank();
  }

  /** True when letters can be forwarded to the owner. */
  public static boolean ready() {
    return keyed() && !ownerMailbox().isEmpty();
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

  /** `Name <a@b.c>` as Brevo takes a sender: `{ name, email }`. */
  static Map<String, Object> party(String header) {
    String email = addressOf(header);
    if (email == null) throw new IllegalStateException("mail_bad_address");
    java.util.regex.Matcher m = NAMED.matcher(header);
    String name = m.find() ? m.group(1).strip() : "";
    return name.isEmpty() ? Json.map(EMAIL, email) : Json.map(NAME, name, EMAIL, email);
  }

  /**
   * Send one plain-text email from the owner's forwarding address. Throws an exception whose message says why it
   * did not go. `replyTo` may be null.
   */
  public static String send(String to, String subject, String text, String replyTo, List<Attachment> attachments) {
    return send(ownerFrom(), to, subject, text, null, replyTo, attachments, Map.of());
  }

  /** A plain text as HTML, for letters that have none: Brevo asks for an HTML body. */
  static String htmlOf(String text) {
    String safe = (text == null ? "" : text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    return "<html><body><div style=\"white-space:pre-wrap;font-family:sans-serif\">" + safe + "</div></body></html>";
  }

  /**
   * Send one email: `from` (`ownerFrom` / `familyFrom`), an HTML body beside the text (`html` may be null) and
   * headers of its own (`List-Unsubscribe`). Answers Brevo's id of the letter.
   */
  public static String send(String from, String to, String subject, String text, String html, String replyTo, List<Attachment> attachments, Map<String, String> headers) {
    if (!keyed()) throw new IllegalStateException("mail_not_configured");
    if (to == null || to.isEmpty()) throw new IllegalStateException("no_recipient");
    Map<String, Object> mail = Json.map(SENDER, party(from), TO, List.of(party(to)), SUBJECT, subject);
    if (text != null && !text.isEmpty()) mail.put(TEXT, text);
    mail.put(HTML, html != null && !html.isEmpty() ? html : htmlOf(text));
    if (replyTo != null && !replyTo.isEmpty()) mail.put(REPLY_TO, party(replyTo));
    if (!attachments.isEmpty()) mail.put(ATTACHMENT, attachments.stream().map((file) -> Json.map(NAME, file.filename(), CONTENT, file.content())).toList());
    if (!headers.isEmpty()) mail.put(HEADERS, headers);
    return BrevoMessages.sendMail(mail);
  }

  /**
   * Send one email made of a template kept in Brevo (`template`: its name, `variables`: what fills its
   * `{{ params.NAME | safe }}` — already escaped HTML; the text is the template's). `subject` — its own, null — the
   * template's; `at` — Brevo sends it then, null — now. Answers Brevo's id of the letter.
   */
  public static String sendTemplate(String from, String to, String template, Map<String, String> variables, Map<String, String> headers, String subject, java.time.Instant at) {
    return sendTemplate(from, to, template, variables, headers, subject, at, null, List.of());
  }

  /** The same with a Reply-To and files of its own (a letter of the site's form to the owner). */
  public static String sendTemplate(String from, String to, String template, Map<String, String> variables, Map<String, String> headers, String subject,
      java.time.Instant at, String replyTo, List<Attachment> attachments) {
    if (!keyed()) throw new IllegalStateException("mail_not_configured");
    if (to == null || to.isEmpty()) throw new IllegalStateException("no_recipient");
    Long id = BrevoTemplates.templateId(template);
    if (id == null) throw new IllegalStateException("mail_no_template: " + template);
    Map<String, Object> mail = Json.map(SENDER, party(from), TO, List.of(party(to)), TEMPLATE_ID, id, PARAMS, variables);
    if (!headers.isEmpty()) mail.put(HEADERS, headers);
    String scenario = scenarioOf(template);
    if (scenario != null) mail.put(TAGS, List.of(scenario));
    if (subject != null) mail.put(SUBJECT, subject);
    if (at != null) mail.put(SCHEDULED_AT, at.toString());
    if (replyTo != null && !replyTo.isEmpty()) mail.put(REPLY_TO, party(replyTo));
    if (!attachments.isEmpty()) mail.put(ATTACHMENT, attachments.stream().map((file) -> Json.map(NAME, file.filename(), CONTENT, file.content())).toList());
    return BrevoMessages.sendMail(mail);
  }

  /** The scenario a template belongs to — the keyword its name starts with, which Brevo shows as the letter's tag — or null. */
  public static String scenarioOf(String template) {
    java.util.regex.Matcher m = template == null ? null : SCENARIO.matcher(template);
    return m != null && m.find() ? m.group(1) : null;
  }

  /** A letter Brevo was given to send later is not sent; false — Brevo refused (it went already). */
  public static boolean cancel(String messageId) {
    if (!keyed() || messageId == null) return false;
    try {
      BrevoMessages.cancelMail(messageId);
      return true;
    } catch (RuntimeException err) {
      return false;
    }
  }
}
