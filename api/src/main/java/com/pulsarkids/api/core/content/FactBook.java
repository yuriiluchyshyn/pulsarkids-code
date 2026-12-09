package com.pulsarkids.api.core.content;

import com.pulsarkids.api.model.Lang;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.function.Consumer;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The facts a game may tell a child — `facts.tsv`, written by `npm run facts` in `game/`: a fact's ids by language, then
 * its texts. A fact is named by the id of its text in the language it was told in and kept under its Ukrainian one.
 * Only the ids stay in memory; the texts are read from the file when a letter is written.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class FactBook {
  private static final String FILE = "/content/facts.tsv";
  private static final String TAB = "\t";
  private static final Lang[] COLUMNS = {Lang.UK, Lang.EN, Lang.PL};
  private static final Map<String, String> IDS = new HashMap<>();

  static {
    read((row) -> {
      for (int i = 0; i < COLUMNS.length; i++) IDS.putIfAbsent(row[i], row[0]);
    });
  }

  private static void read(Consumer<String[]> each) {
    try (InputStream in = FactBook.class.getResourceAsStream(FILE); BufferedReader lines = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
      for (String line = lines.readLine(); line != null; line = lines.readLine()) {
        String[] row = line.split(TAB);
        if (row.length == COLUMNS.length * 2) each.accept(row);
      }
    } catch (IOException err) {
      throw new IllegalStateException("facts.tsv not read", err);
    }
  }

  /** The id a fact is kept under; empty — it is not one of ours. */
  public static Optional<String> kept(String id) {
    return Optional.ofNullable(IDS.get(id));
  }

  /** The texts of kept facts in a language, by id. */
  public static Map<String, String> texts(Collection<String> ids, Lang lang) {
    Map<String, String> out = new HashMap<>();
    if (ids.isEmpty()) return out;
    int column = java.util.Arrays.asList(COLUMNS).indexOf(lang) + COLUMNS.length;
    read((row) -> {
      if (ids.contains(row[0])) out.put(row[0], row[column]);
    });
    return out;
  }
}
