package com.pulsarkids.api.core.brevo;

import static com.pulsarkids.api.core.brevo.BrevoWords.ID;
import static com.pulsarkids.api.core.brevo.BrevoWords.NAME;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.net.HttpMethod;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** Brevo's letter templates, read by name or id and kept for a while. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoTemplates {

  /** The id of the active template with this name, or null. */
  public static Long template(String name) {
    for (JsonNode one : Brevo.call(HttpMethod.GET, BrevoPath.TEMPLATES.getPath() + "?templateStatus=true&limit=1000", null).path("templates")) {
      if (name.equals(Json.text(one.get(NAME)))) return one.get(ID).asLong();
    }
    return null;
  }

  /** Template ids by name, read once and again when a name is missing: templates are made rarely, letters often. */
  private static final Map<String, Long> TEMPLATE_IDS = new java.util.concurrent.ConcurrentHashMap<>();

  /** The id of the active template with this name, or null; from memory when it was seen before. */
  public static Long templateId(String name) {
    Long known = TEMPLATE_IDS.get(name);
    if (known != null) return known;
    // An automation keeps its own copy of a template it sends (same name, a newer id): the oldest of a name is ours.
    for (JsonNode one : Brevo.call(HttpMethod.GET, BrevoPath.TEMPLATES.getPath() + "?templateStatus=true&limit=1000", null).path("templates")) {
      TEMPLATE_IDS.merge(Json.text(one.get(NAME)), one.get(ID).asLong(), Math::min);
    }
    return TEMPLATE_IDS.get(name);
  }

  /** For tests: template ids are read anew. */
  public static void forgetTemplates() {
    TEMPLATE_IDS.clear();
  }

  /** Every template Brevo keeps, with its HTML: `id`, `name`, `subject`, `isActive`, `htmlContent`, `modifiedAt`… */
  public static List<JsonNode> templates() {
    List<JsonNode> all = new ArrayList<>();
    Brevo.call(HttpMethod.GET, BrevoPath.TEMPLATES.getPath() + "?limit=1000", null).path("templates").forEach(all::add);
    return all;
  }

  /** One template of Brevo, with its HTML. */
  public static JsonNode template(long id) {
    return Brevo.call(HttpMethod.GET, BrevoPath.TEMPLATES.getPath() + "/" + id, null);
  }
}
