package com.pulsarkids.api.core.content;

import com.pulsarkids.api.model.Lang;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.text.MessageFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * What parents can talk about with a child after a week of a game — `talk.tsv`, written by `npm run talk` in `game/`
 * from `game/src/games/<subject>/talk.ts`. A path is told in blocks of five levels; a block has five sets of five
 * sentences (what was learned, two questions, something to do together, a topic), and a letter takes one of them.
 * The sentences are MessageFormat patterns: {0} the name, {1} 0 a boy / 1 a girl, {2} {3} real tasks of the block,
 * {4}–{5} its levels.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class TalkBook {
  public static final int BLOCK = 5;
  private static final String FILE = "/content/talk.tsv";
  private static final String TAB = "\t";
  private static final String LEVELS = "L";
  private static final String SET = "T";
  private static final String TASKS = "B";
  private static final int SENTENCES = 5;
  private static final Map<String, Integer> PATHS = new HashMap<>();
  /** Sets by game and language, each with the level it starts at. */
  private static final Map<String, List<Stage>> SETS = new HashMap<>();
  private static final Map<String, String[]> BLOCKS = new HashMap<>();

  /** The five sentences of a set, filled for one child. */
  public record Said(String learned, String ask, String ask2, String together, String topic) {
    public List<String> questions() {
      return List.of(ask, ask2, together, topic);
    }
  }

  private record Stage(int from, List<String[]> sets) {}

  static {
    try (InputStream in = TalkBook.class.getResourceAsStream(FILE); BufferedReader lines = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
      for (String line = lines.readLine(); line != null; line = lines.readLine()) {
        String[] row = line.split(TAB, -1);
        switch (row[0]) {
          case LEVELS -> PATHS.put(row[1], Integer.parseInt(row[2]));
          case SET -> {
            List<Stage> stages = SETS.computeIfAbsent(row[1] + TAB + row[2], (k) -> new ArrayList<>());
            int from = Integer.parseInt(row[3]);
            Stage stage = stages.stream().filter((s) -> s.from() == from).findFirst().orElseGet(() -> {
              Stage made = new Stage(from, new ArrayList<>());
              stages.add(made);
              return made;
            });
            stage.sets().add(Arrays.copyOfRange(row, 5, 5 + SENTENCES));
          }
          case TASKS -> BLOCKS.put(row[1] + TAB + row[2] + TAB + row[3], new String[] {row[4], row[5]});
          default -> {}
        }
      }
    } catch (IOException | RuntimeException err) {
      throw new IllegalStateException("talk.tsv not read", err);
    }
  }

  /** Whether a game has words for parents in a language. */
  public static boolean has(String game, Lang lang) {
    return SETS.containsKey(game + TAB + lang.wire());
  }

  /**
   * One set of a game's words for the block a child's level is in: `pick` chooses which of the block's sets (any
   * number, taken modulo their count). Empty when the game has none in the language.
   */
  public static Optional<Said> say(String game, Lang lang, int level, String name, int gender, int pick) {
    List<Stage> stages = SETS.get(game + TAB + lang.wire());
    if (stages == null) return Optional.empty();
    int levels = PATHS.getOrDefault(game, 0);
    int at = levels == 0 ? 1 : Math.min(Math.max(1, level), levels);
    Stage stage = stages.stream().filter((s) -> s.from() <= at).reduce((a, b) -> b.from() > a.from() ? b : a).orElse(stages.get(0));
    String[] set = stage.sets().get(Math.floorMod(pick, stage.sets().size()));
    int block = (at - 1) / BLOCK;
    String[] tasks = BLOCKS.getOrDefault(game + TAB + lang.wire() + TAB + block, new String[] {"", ""});
    String from = String.valueOf(block * BLOCK + 1);
    String to = String.valueOf(levels == 0 ? block * BLOCK + BLOCK : Math.min(levels, block * BLOCK + BLOCK));
    Object[] holes = {name, gender, tasks[0], tasks[1], from, to};
    String[] out = new String[SENTENCES];
    for (int i = 0; i < SENTENCES; i++) out[i] = new MessageFormat(set[i], lang.locale()).format(holes);
    return Optional.of(new Said(out[0], out[1], out[2], out[3], out[4]));
  }
}
