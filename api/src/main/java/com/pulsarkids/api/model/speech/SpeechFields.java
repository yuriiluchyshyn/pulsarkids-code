package com.pulsarkids.api.model.speech;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The JSON fields and query parameters of the voice. Like `model/Fields` (which keeps the names several domains share), they are the contract with the
 * clients: the value of a constant never changes, whatever the constant is called.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class SpeechFields {
  public static final String ACCOUNT_IDS = "accountIds";
  public static final String AUDIO = "audio";
  public static final String TRANSCRIPT = "transcript";
  public static final String SYLLABLES = "syllables";
  public static final String STAGE = "stage";
  public static final String SEGMENTS = "segments";
  public static final String HEARD = "heard";
  public static final String CORRECT = "correct";
  public static final String ACCEPTED = "accepted";
  public static final String ENCRYPTED_KEY = "encryptedKey";
  public static final String EXPECTED = "expected";
  public static final String IS_GLOBAL = "isGlobal";
  public static final String KEY_ID = "keyId";
  public static final String LABEL = "label";
  public static final String TEST = "test";
  public static final String TEXT = "text";
  public static final String TRIAL = "trial";
}
