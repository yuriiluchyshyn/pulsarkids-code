package com.pulsarkids.api.model.speech;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** What a child's reading aloud came to (Game Spec & Speech Architecture v1.0 §4.1). */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum ReadingStatus implements Wire {
  /** Read as written. */
  CORRECT("CORRECT"),
  /** Read, but a part of the word (or a word of the sentence) came out otherwise. */
  PARTIAL_ERROR("PARTIAL_ERROR"),
  /** Nothing was heard — silence or noise; not a mistake. */
  RETRY_AUDIO("RETRY_AUDIO");

  private final String wire;
}
