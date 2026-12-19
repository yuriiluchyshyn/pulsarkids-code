package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.platform.suite.api.SelectFile;

/** Every feature file with scenarios of paying (@stripe) is in exactly one BddPaying*Test group: none left out, none run twice. */
class BddPayingGroupsTest {
  private static final Path FEATURES = Path.of("..", "docs", "specs", "features");
  private static final List<Class<?>> GROUPS = List.of(BddPaying1Test.class, BddPaying2Test.class, BddPaying3Test.class);

  @Test
  void everyFileOfPayingIsInOneGroup() throws IOException {
    List<String> grouped = new ArrayList<>();
    for (Class<?> group : GROUPS) {
      Arrays.stream(group.getAnnotationsByType(SelectFile.class)).map((f) -> Path.of(f.value()).getFileName().toString()).forEach(grouped::add);
    }
    List<String> paying;
    try (Stream<Path> files = Files.walk(FEATURES)) {
      paying = files.filter((f) -> f.toString().endsWith(".feature")).filter(BddPayingGroupsTest::hasStripe)
          .map((f) -> f.getFileName().toString()).sorted().toList();
    }
    assertEquals(paying, grouped.stream().sorted().toList(),
        "the feature files with @stripe and the files of BddPaying1Test…BddPaying3Test must be the same, each once");
  }

  private static boolean hasStripe(Path file) {
    try {
      return Files.readString(file).contains("@stripe");
    } catch (IOException err) {
      throw new java.io.UncheckedIOException(err);
    }
  }
}
