package com.pulsarkids.api.common.i18n;

import com.pulsarkids.api.model.Lang;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

/**
 * Which form of a word a number takes: «1 гра, 3 гри, 5 ігор», «1 gra, 3 gry, 5 gier», «1 game, 3 games». A text with a
 * number keeps one key per form in `messages/<bundle>_<lang>.properties` — `<key>.one`, `<key>.few`, `<key>.many` (English uses
 * `one` and `many`, and keeps `few` the same as `many`).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Plural {
  @Getter
  @RequiredArgsConstructor
  public enum Form {
    ONE(".one"),
    FEW(".few"),
    MANY(".many");

    /** What the form adds to the text's key. */
    private final String suffix;
  }

  public static Form of(Lang lang, long n) {
    long abs = Math.abs(n);
    long last = abs % 10;
    long lastTwo = abs % 100;
    boolean teen = lastTwo >= 12 && lastTwo <= 14;
    return switch (lang) {
      case EN -> abs == 1 ? Form.ONE : Form.MANY;
      case PL -> abs == 1 ? Form.ONE : last >= 2 && last <= 4 && !teen ? Form.FEW : Form.MANY;
      case UK -> last == 1 && lastTwo != 11 ? Form.ONE : last >= 2 && last <= 4 && !teen ? Form.FEW : Form.MANY;
    };
  }

  /** The key of the text in the form `n` asks for. */
  public static String key(String key, Lang lang, long n) {
    return key + of(lang, n).getSuffix();
  }
}
