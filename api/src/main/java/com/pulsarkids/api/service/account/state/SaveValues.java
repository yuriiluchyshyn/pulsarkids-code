package com.pulsarkids.api.service.account.state;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The values of the client's save read leniently: a field missing or of another type is the default. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
final class SaveValues {
  static String str(JsonNode node, String fallback) {
    return Json.present(node) ? node.asText() : fallback;
  }

  static boolean bool(JsonNode node, boolean fallback) {
    return node != null && node.isBoolean() ? node.booleanValue() : fallback;
  }

  static int whole(JsonNode node, int fallback) {
    if (!Json.present(node)) return fallback;
    double value = Json.number(node);
    return Double.isNaN(value) || Double.isInfinite(value) ? fallback : (int) Math.round(value);
  }

  static Integer wholeOrNull(JsonNode node) {
    if (!Json.present(node)) return null;
    double value = Json.number(node);
    return Double.isNaN(value) || Double.isInfinite(value) ? null : (int) Math.round(value);
  }

  /** A non-empty text, trimmed and lower-cased, or null. */
  static String lowerOrNull(JsonNode node) {
    String text = Json.present(node) ? node.asText().strip().toLowerCase() : "";
    return text.isEmpty() ? null : text;
  }

  /** The code of a language of ours, or null. */
  static String langCode(JsonNode node) {
    Lang lang = Wire.of(Lang.class, node);
    return lang == null ? null : lang.getCode();
  }
}
