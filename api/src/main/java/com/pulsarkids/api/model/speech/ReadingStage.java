package com.pulsarkids.api.model.speech;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** What a task of «Читайко» asks to read: a letter, a sound, a syllable, a word of 2–4 syllables, a sentence. */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum ReadingStage implements Wire {
  LETTER("letter", false),
  SOUND("sound", false),
  SYLLABLE("syllable", false),
  WORD_2("word_2", true),
  WORD_3("word_3", true),
  WORD_4("word_4", true),
  SENTENCE("sentence", true);

  private final String wire;
  /** A word or a sentence: one slip in a long word is forgiven; the short ones must be exact. */
  private final boolean wordLike;
}
