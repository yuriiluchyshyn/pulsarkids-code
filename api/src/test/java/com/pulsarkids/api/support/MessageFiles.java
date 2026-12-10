package com.pulsarkids.api.support;

import com.pulsarkids.api.model.Lang;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Properties;

/**
 * The message files as the service reads them: the bundles named by `spring.messages.basename` in
 * application.properties (the one list of them), each in every language.
 */
public final class MessageFiles {
  private MessageFiles() {}

  /** The bundles, e.g. `messages/errors`, in the order Spring asks them. */
  public static List<String> bundles() {
    Properties app = load("/application.properties");
    return Arrays.stream(app.getProperty("spring.messages.basename").split(",")).map(String::strip).toList();
  }

  /** The file of one bundle in one language. */
  public static String fileOf(String bundle, Lang lang) {
    return "/" + bundle + (lang == Lang.FALLBACK ? "" : "_" + lang.getCode()) + ".properties";
  }

  /** One bundle in one language. */
  public static Properties read(String bundle, Lang lang) {
    return load(fileOf(bundle, lang));
  }

  /** Every text of one language, all bundles together. */
  public static Properties all(Lang lang) {
    Properties texts = new Properties();
    for (String bundle : bundles()) texts.putAll(read(bundle, lang));
    return texts;
  }

  private static Properties load(String file) {
    var in = MessageFiles.class.getResourceAsStream(file);
    if (in == null) throw new IllegalStateException("no such file on the classpath: " + file);
    Properties texts = new Properties();
    try (var reader = new InputStreamReader(in, StandardCharsets.UTF_8)) {
      texts.load(reader);
    } catch (IOException err) {
      throw new UncheckedIOException(err);
    }
    return texts;
  }
}
