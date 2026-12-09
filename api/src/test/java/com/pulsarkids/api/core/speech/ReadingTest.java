package com.pulsarkids.api.core.speech;

import com.pulsarkids.api.common.json.Json;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.speech.ReadingStage;
import com.pulsarkids.api.model.speech.ReadingStatus;
import java.util.List;
import org.junit.jupiter.api.Test;

/** «Читайко»: what a child read aloud, judged from what the speech service heard. */
class ReadingTest {
  @Test
  void nothingHeardIsTryAgainNotAMistake() {
    assertEquals(ReadingStatus.RETRY_AUDIO, Reading.evaluate(ReadingStage.WORD_3, "молоко", List.of("мо", "ло", "ко"), List.of(), List.of("", "  ")).status());
  }

  @Test
  void aLetterMayBeHeardInItsSpokenForms() {
    assertEquals(ReadingStatus.CORRECT, Reading.evaluate(ReadingStage.LETTER, "М", List.of(), List.of("ем", "м"), List.of("ем")).status());
    assertEquals(ReadingStatus.PARTIAL_ERROR, Reading.evaluate(ReadingStage.LETTER, "М", List.of(), List.of("ем"), List.of("ен")).status());
  }

  @Test
  void aSyllableSplitOrRepeatedStillCounts() {
    assertEquals(ReadingStatus.CORRECT, Reading.evaluate(ReadingStage.SYLLABLE, "МА", List.of(), List.of(), List.of("ма ма")).status());
  }

  @Test
  void aWordReadRightOrOneLetterOffWhenLong() {
    assertEquals(ReadingStatus.CORRECT, Reading.evaluate(ReadingStage.WORD_2, "МАМА", List.of("ма", "ма"), List.of(), List.of("Мама!")).status());
    assertEquals(ReadingStatus.CORRECT, Reading.evaluate(ReadingStage.WORD_4, "ЧЕРЕПАХА", List.of("че", "ре", "па", "ха"), List.of(), List.of("черепаха")).status());
    assertEquals(ReadingStatus.CORRECT, Reading.evaluate(ReadingStage.WORD_3, "МАШИНА", List.of("ма", "ши", "на"), List.of(), List.of("машына")).status());
  }

  @Test
  void aWordReadOtherwiseMarksTheSyllable() {
    Reading.Result r = Reading.evaluate(ReadingStage.WORD_3, "МОЛОКО", List.of("МО", "ЛО", "КО"), List.of(), List.of("молото"));
    assertEquals(ReadingStatus.PARTIAL_ERROR, r.status());
    assertTrue(r.segments().get(0).correct());
    assertTrue(r.segments().get(1).correct());
    assertFalse(r.segments().get(2).correct());
    assertEquals("то", r.segments().get(2).heard());
  }

  @Test
  void aSentenceMarksTheWordReadOtherwise() {
    Reading.Result r = Reading.evaluate(ReadingStage.SENTENCE, "Рудий кіт п’є молоко.", List.of(), List.of(), List.of("рудий кіт їсть молоко"));
    assertEquals(ReadingStatus.PARTIAL_ERROR, r.status());
    assertEquals(List.of(true, true, false, true), r.segments().stream().map(Reading.Segment::correct).toList());
    assertEquals("пє", r.segments().get(2).text());
    assertEquals(ReadingStatus.CORRECT, Reading.evaluate(ReadingStage.SENTENCE, "Кіт спить на теплому килимку.", List.of(), List.of(), List.of("кіт спить на теплому килимку")).status());
  }

  @Test
  void theBestOfTheVersionsHeardWins() {
    assertEquals(ReadingStatus.CORRECT, Reading.evaluate(ReadingStage.WORD_2, "РИБА", List.of("ри", "ба"), List.of(), List.of("рибак", "риба")).status());
  }

  @Test
  void versionsJoinTheResultsOfALongSentence() throws Exception {
    JsonNode data = Json.MAPPER.readTree("{\"results\":[{\"alternatives\":[{\"transcript\":\"кіт спить\"},{\"transcript\":\"кит спить\"}]},{\"alternatives\":[{\"transcript\":\" на килимку\"}]}]}");
    assertEquals(List.of("кіт спить на килимку", "кит спить на килимку"), Stt.versionsOf(data));
    assertEquals(List.of(), Stt.versionsOf(Json.MAPPER.readTree("{}")));
  }
}
