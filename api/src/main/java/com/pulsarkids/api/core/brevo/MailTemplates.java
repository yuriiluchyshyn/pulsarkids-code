package com.pulsarkids.api.core.brevo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The letters' templates as Brevo keeps them (`core/BrevoTemplates.templates`), shaped for the admin's «Шаблони», which reads
 * them from there, never from a copy of ours: `id`, `name`, `alias` (`<kind>-<lang>`), `status` (`published` /
 * `draft`), `updated_at`; one template adds `subject`, `html` and `variables`. Brevo's `{{ params.X | safe }}` and
 * `{{ contact.E7_X_P | safe }}`, `{{ contact.WEEK_X | safe }}` are shown as `{{{X}}}`, the names the examples of
 * `mocks/` use. A template holds its three languages (`{% if params.LANG == … %}` for a letter of the server,
 * `{% if contact.MAIL_LANG == … %}` for one of Brevo's automations), an engagement day also its played and its new
 * letter (`{% if contact.PLAYED %}`); it is shown as one row a letter and language: `<id>.<lang>`, `<id>.<variant>.<lang>`.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailTemplates {
  private static final String ID = "id";
  private static final String NAME = "name";
  private static final String ALIAS = "alias";
  private static final String STATUS = "status";
  private static final String UPDATED_AT = "updated_at";
  private static final String SUBJECT = "subject";
  private static final String HTML = "html";
  private static final String TEXT = "text";
  private static final String VARIABLES = "variables";
  private static final String PUBLISHED = "published";
  private static final String DRAFT = "draft";
  private static final char PART = '.';
  private static final List<String> LANGS = List.of("uk", "en", "pl");
  /**
   * `{{ params.X | safe }}`, `{{ contact.E7_X_P | safe }}`, `{{ contact.DEMO_X | safe }}`, `{{ contact.MANAGE_URL }}` → `X`
   * (the prefixes of `mail/model/MailTemplate`).
   */
  private static final Pattern VARIABLE = Pattern.compile(
      "\\{\\{\\s*(?:params\\.|contact\\.(?:E\\d+_|DEMO_|WEEK_|PLAN_)?)([A-Z0-9_]+?)(?:_[PN])?\\s*(?:\\|\\s*safe\\s*)?\\}\\}");
  private static final Pattern MAIL_LANG = Pattern.compile("\\{%\\s*(?:if|elif)\\s+(?:contact\\.MAIL_LANG|params\\.LANG)\\s*==\\s*\"([a-z]+)\"\\s*%\\}|\\{%\\s*else\\s*%\\}|\\{%\\s*endif\\s*%\\}");
  /** A template that holds its languages. */
  private static final Pattern LANGUAGES = Pattern.compile("\\{%\\s*if\\s+(?:contact\\.MAIL_LANG|params\\.LANG)\\s*==");
  /** The language of `{% else %}` in a template of three languages: what any other language gets. */
  private static final String OTHERWISE = "uk";
  /** Every `{% … %}` tag that opens, divides or closes a block. */
  private static final Pattern TAG = Pattern.compile("\\{%\\s*(if|elif|else|endif)\\b[^%]*%\\}");
  private static final Pattern PLAYED_FIRST = Pattern.compile("^\\s*\\{%\\s*if\\s+contact\\.PLAYED\\s*%\\}");
  /** The two letters of a day, in the order of the template: played (`if`), new (`else`). */
  private static final List<String> VARIANTS = List.of("played", "new");

  /** Why the templates could not be read. */
  public static final class Unavailable extends RuntimeException {
    private final boolean configured;

    Unavailable(boolean configured, String why) {
      super(why);
      this.configured = configured;
    }

    /** False — there is no key to read them with. */
    public boolean configured() {
      return configured;
    }
  }

  public static boolean configured() {
    String key = Env.get(Vars.BREVO_API_KEY);
    return key != null && !key.isBlank();
  }

  /** Every template: one row a language. */
  public static List<JsonNode> list() {
    List<JsonNode> out = new ArrayList<>();
    for (JsonNode one : read(BrevoTemplates::templates)) {
      String name = Json.text(one.get(NAME));
      String html = Objects.requireNonNullElse(Json.text(one.get("htmlContent")), "");
      if (LANGUAGES.matcher(html).find()) {
        String id = one.get(ID).asText();
        boolean both = PLAYED_FIRST.matcher(html).find();
        for (String variant : both ? VARIANTS : List.of("")) {
          for (String lang : LANGS) {
            out.add(head(one, id + (both ? PART + variant : "") + PART + lang, name + (both ? "-" + variant : "") + "-" + lang));
          }
        }
      } else {
        out.add(head(one, one.get(ID).asText(), name));
      }
    }
    return out;
  }

  /** One template (`<id>`, `<id>.<lang>` or `<id>.<variant>.<lang>`) with its `subject`, `html`, `text` and `variables`. */
  public static JsonNode one(String id) {
    String[] parts = id.split(Pattern.quote(String.valueOf(PART)));
    long number;
    try {
      number = Long.parseLong(parts[0]);
    } catch (NumberFormatException err) {
      throw new Unavailable(true, "templates_unreadable (404)");
    }
    String variant = parts.length == 3 ? parts[1] : null;
    String lang = parts.length >= 2 ? parts[parts.length - 1] : null;
    if (parts.length > 3 || (variant != null && !VARIANTS.contains(variant))) throw new Unavailable(true, "templates_unreadable (404)");
    JsonNode template = read(() -> BrevoTemplates.template(number));
    String name = Json.text(template.get(NAME));
    ObjectNode out = head(template, id, name + (variant == null ? "" : "-" + variant) + (lang == null ? "" : "-" + lang));
    String html = Json.text(template.get("htmlContent"));
    String subject = Json.text(template.get(SUBJECT));
    if (variant != null) {
      boolean played = variant.equals(VARIANTS.get(0));
      if (html != null) html = variantOf(html, played);
      if (subject != null) subject = variantOf(subject, played);
    }
    if (lang != null && html != null) html = languageOf(html, lang);
    if (lang != null && subject != null) subject = languageOf(subject, lang);
    String shown = html == null ? null : shown(html);
    out.put(SUBJECT, shown(subject));
    out.put(HTML, shown);
    out.putNull(TEXT);
    Set<String> names = new LinkedHashSet<>();
    if (html != null) {
      Matcher m = VARIABLE.matcher(html);
      while (m.find()) names.add(m.group(1));
    }
    names.forEach(out.putArray(VARIABLES)::add);
    return out;
  }

  private static ObjectNode head(JsonNode template, String id, String alias) {
    ObjectNode out = Json.object();
    out.put(ID, id);
    out.put(NAME, Json.text(template.get(NAME)));
    out.put(ALIAS, alias);
    out.put(STATUS, template.path("isActive").asBoolean(false) ? PUBLISHED : DRAFT);
    out.put(UPDATED_AT, Json.text(template.get("modifiedAt")));
    return out;
  }

  /** Brevo's variables written as the examples name them. */
  static String shown(String text) {
    return text == null ? null : VARIABLE.matcher(text).replaceAll("{{{$1}}}");
  }

  /** The played (`if`) or the new (`else`) letter of an automation's template that starts with `{% if contact.PLAYED %}`. */
  static String variantOf(String text, boolean played) {
    if (!PLAYED_FIRST.matcher(text).find()) return text;
    Matcher m = TAG.matcher(text);
    int depth = 0;
    int from = -1;
    int otherwise = -1;
    int otherwiseEnd = -1;
    while (m.find()) {
      String kind = m.group(1);
      if (kind.equals("if")) {
        if (depth++ == 0) from = m.end();
      } else if (kind.equals("endif")) {
        if (--depth == 0) {
          return (played ? text.substring(from, otherwise < 0 ? m.start() : otherwise) : otherwise < 0 ? "" : text.substring(otherwiseEnd, m.start())).strip();
        }
      } else if (kind.equals("else") && depth == 1) {
        otherwise = m.start();
        otherwiseEnd = m.end();
      }
    }
    return text;
  }

  /** One language's part of a template (between its `{% if params.LANG == … %}` or `{% if contact.MAIL_LANG == … %}`). */
  static String languageOf(String html, String lang) {
    Matcher m = MAIL_LANG.matcher(html);
    String current = null;
    int from = -1;
    while (m.find()) {
      if (current != null && current.equals(lang)) return html.substring(from, m.start()).strip();
      String token = m.group();
      current = m.group(1) != null ? m.group(1) : token.contains("else") ? OTHERWISE : null;
      from = m.end();
    }
    return html;
  }

  private static <T> T read(java.util.function.Supplier<T> call) {
    if (!configured()) throw new Unavailable(false, "templates_not_configured");
    try {
      return call.get();
    } catch (IllegalStateException err) {
      throw new Unavailable(true, err.getMessage());
    }
  }
}
