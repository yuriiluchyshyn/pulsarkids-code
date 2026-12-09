package com.pulsarkids.api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Currency;
import com.pulsarkids.api.model.feedback.FeedbackKind;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine;
import com.pulsarkids.api.mail.model.digest.DigestSubject;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.support.MessageFiles;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Properties;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;

/**
 * The message files: every language has every text the code can ask for, none
 * has a text nobody asks for, and a text has the same holes in every language.
 * The texts are split into bundles by subject (`messages/*.properties`): every
 * bundle exists in every language, with the same keys, and a key lives in one
 * bundle only.
 */
class MessagesTest {
  private static final Pattern HOLE = Pattern.compile("\\{(\\d+)}");

  private static Properties read(Lang lang) {
    return MessageFiles.all(lang);
  }

  private static Set<String> wanted() {
    Set<String> keys = new TreeSet<>();
    for (ApiError error : ApiError.values()) keys.add(error.messageKey());
    for (Text text : Text.values()) keys.add(text.getKey());
    for (FeedbackKind kind : FeedbackKind.values()) keys.add(Text.keyOf(kind));
    for (MailText text : MailText.values()) keys.addAll(text.keys());
    for (com.pulsarkids.api.mail.model.programmes.RhythmStage stage : com.pulsarkids.api.mail.model.programmes.RhythmStage.values()) {
      for (int variant = 1; variant <= com.pulsarkids.api.mail.model.programmes.RhythmStage.VARIANTS; variant++) {
        keys.add(stage.subjectKey(variant));
        keys.add(stage.hookKey(variant));
      }
    }
    for (DigestSubject subject : DigestSubject.values()) {
      keys.add(subject.textKey());
      keys.add(DigestNarrativeEngine.talkKey(subject));
    }
    for (String game : GameIndex.ids()) keys.add(DigestNarrativeEngine.skillKey(game));
    return keys;
  }

  private static Set<String> holes(String text) {
    Set<String> found = new HashSet<>();
    Matcher hole = HOLE.matcher(text);
    while (hole.find()) found.add(hole.group(1));
    return found;
  }

  @Test
  void everyLanguageHasEveryTextAndNoneSpare() throws Exception {
    Properties original = read(Lang.FALLBACK);
    List<String> problems = new ArrayList<>();
    for (Lang lang : Lang.values()) {
      Properties texts = read(lang);
      for (String key : wanted()) {
        String text = texts.getProperty(key);
        if (text == null || text.isBlank()) problems.add(lang + ": no text for " + key);
        else if (!holes(text).equals(holes(original.getProperty(key, "")))) problems.add(lang + ": other holes in " + key);
      }
      for (String key : texts.stringPropertyNames()) {
        if (!wanted().contains(key)) problems.add(lang + ": nobody asks for " + key);
      }
    }
    assertTrue(problems.isEmpty(), String.join("\n", problems));
  }

  @Test
  void everyBundleHasTheSameKeysInEveryLanguageAndAKeyLivesInOneBundle() {
    List<String> problems = new ArrayList<>();
    java.util.Map<String, String> home = new java.util.HashMap<>();
    for (String bundle : MessageFiles.bundles()) {
      Set<String> keys = MessageFiles.read(bundle, Lang.FALLBACK).stringPropertyNames();
      for (String key : keys) {
        String other = home.put(key, bundle);
        if (other != null) problems.add(key + " is in " + other + " and in " + bundle);
      }
      for (Lang lang : Lang.values()) {
        if (!MessageFiles.read(bundle, lang).stringPropertyNames().equals(keys)) problems.add(MessageFiles.fileOf(bundle, lang) + " has other keys than " + MessageFiles.fileOf(bundle, Lang.FALLBACK));
      }
    }
    assertTrue(problems.isEmpty(), String.join("\n", problems));
  }

  @Test
  void aCodeTheClientsKnowIsNeverTwoRefusalsWithOneStatus() {
    Set<String> seen = new HashSet<>();
    for (ApiError error : ApiError.values()) {
      assertTrue(seen.add(error.getCode() + " " + error.getStatus()), error + " repeats a code and a status");
      assertTrue(error.getCode().matches("[a-z0-9_]+"), error.getCode());
    }
  }

  @Test
  void theNamesThatTravelAreWhatTheClientsWrite() {
    assertEquals(List.of("uk", "en", "pl"), Wire.names(Lang.class));
    assertEquals(List.of("UAH", "EUR", "USD", "GBP", "PLN"), Wire.names(Currency.class));
    assertEquals(Lang.PL, Wire.of(Lang.class, "pl"));
    assertEquals(Lang.EN, Lang.of(java.util.Locale.forLanguageTag("en-GB")));
    assertFalse(Wire.names(Lang.class).contains("xx"));
    for (Lang lang : Lang.values()) assertTrue(lang.getCloudVoice().toLowerCase().startsWith(lang.getCode() + "-"), lang + " reads with a voice of another language");
  }
}
