package com.pulsarkids.api.mail.service.brevo;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.brevo.MailTemplates;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The admin's «Пошта» → «Шаблони»: every template Brevo keeps, with its kind and language read from its alias
 * (`<kind>-<lang>`: a template of Brevo holds its three languages, `core/brevo/MailTemplates` shows each as a row), and one
 * template's subject, HTML and variables. Nothing is kept here: every call asks Brevo.
 */
@Slf4j
@Service
public class MailTemplatesService {
  private static final String ALIAS = "alias";
  private static final String NAME = "name";
  private static final String STATUS = "status";
  private static final String SUBJECT = "subject";
  private static final String HTML = "html";
  private static final String TEXT = "text";
  private static final String VARIABLES = "variables";
  private static final String KEY = "key";
  private static final String UPDATED_AT = "updated_at";
  private static final String PUBLISHED_AT = "published_at";
  private static final char LANG_MARK = '-';

  /** The kind of a template and its language: `engagement-day-zero-uk` → `engagement-day-zero`, `uk`; no language — null. */
  record Named(String kind, Lang lang) {
    static Named of(String alias) {
      if (alias == null) return new Named(null, null);
      int cut = alias.lastIndexOf(LANG_MARK);
      Lang lang = cut < 0 ? null : Wire.of(Lang.class, alias.substring(cut + 1));
      String kind = lang == null ? alias : alias.substring(0, cut);
      return new Named(kind, lang);
    }
  }

  private static <T> T read(java.util.function.Supplier<T> call) {
    try {
      return call.get();
    } catch (MailTemplates.Unavailable err) {
      if (!err.configured()) throw new HttpError(ApiError.TEMPLATES_NOT_CONFIGURED);
      log.error("[templates] {}", err.getMessage());
      throw new HttpError(ApiError.TEMPLATES_UNREACHABLE);
    }
  }

  private static Map<String, Object> head(JsonNode template) {
    String alias = Json.text(Json.at(template, ALIAS));
    Named named = Named.of(alias);
    return Json.map(
        MailFields.ID, Json.text(Json.at(template, MailFields.ID)),
        Fields.NAME, Json.text(Json.at(template, NAME)),
        MailFields.ALIAS, alias,
        MailFields.KIND, named.kind(),
        MailFields.LANG, named.lang() == null ? null : named.lang().wire(),
        MailFields.STATUS, Json.text(Json.at(template, STATUS)),
        Fields.UPDATED_AT, Json.text(Json.at(template, UPDATED_AT)),
        MailFields.PUBLISHED_AT, Json.text(Json.at(template, PUBLISHED_AT)));
  }

  /** Every template, by kind and then language. */
  public List<Map<String, Object>> all() {
    List<Map<String, Object>> out = new ArrayList<>(read(MailTemplates::list).stream().map(MailTemplatesService::head).toList());
    out.sort(Comparator.comparing((Map<String, Object> one) -> String.valueOf(one.get(MailFields.KIND)))
        .thenComparing((one) -> String.valueOf(one.get(MailFields.LANG))));
    return out;
  }

  /** One template as Brevo will send it: its subject, HTML, text and the names of its variables. */
  public Map<String, Object> one(String id) {
    JsonNode template = read(() -> MailTemplates.one(id));
    Map<String, Object> out = head(template);
    List<String> variables = new ArrayList<>();
    Json.at(template, VARIABLES).forEach((one) -> variables.add(one.isTextual() ? one.asText() : Json.text(Json.at(one, KEY))));
    out.put(MailFields.SUBJECT, Json.text(Json.at(template, SUBJECT)));
    out.put(MailFields.HTML, Json.text(Json.at(template, HTML)));
    out.put(MailFields.TEXT, Json.text(Json.at(template, TEXT)));
    out.put(MailFields.VARIABLES, variables);
    return out;
  }
}
