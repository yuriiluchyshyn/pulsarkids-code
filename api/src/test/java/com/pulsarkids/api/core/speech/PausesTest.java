package com.pulsarkids.api.core.speech;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

/** Every punctuation mark is heard as a pause (`docs/product/voice-guide.md`). */
class PausesTest {
  private static String ms(int n) {
    return "<break time=\"" + n + "ms\"/>";
  }

  @Test
  void aVoiceThatKeepsPausesGetsABreakAfterEveryMark() {
    assertEquals("<speak>Гра " + ms(300) + " українською:" + ms(200) + " рахуємо," + ms(120) + " читаємо…" + ms(350) + " Готовий?</speak>",
        Pauses.ssml("Гра — українською: рахуємо, читаємо… Готовий?"));
    assertEquals("<speak>Так, " + ms(300) + " сказав він.</speak>", Pauses.ssml("Так, — сказав він."));
    assertEquals("<speak>Привіт!</speak>", Pauses.ssml("— Привіт!"));
    assertEquals("<speak>Ой?!" + ms(350) + " Так;" + ms(200) + " ні.</speak>", Pauses.ssml("Ой?! Так; ні."));
  }

  @Test
  void numbersAndRangesAreLeftAlone() {
    assertEquals("<speak>Для дітей 4–10 років," + ms(120) + " 3,5 бали.</speak>", Pauses.ssml("Для дітей 4–10 років, 3,5 бали."));
  }

  @Test
  void theTextIsEscapedForSsml() {
    assertEquals("<speak>Том &amp; Джері &lt;3</speak>", Pauses.ssml("Том & Джері <3"));
  }

  @Test
  void aChirpVoiceGetsStrongerMarksInsteadOfBreaks() {
    assertEquals("Гра, українською. Рахуємо, читаємо. Готовий?", Pauses.stronger("Гра — українською: рахуємо, читаємо… Готовий?"));
    assertEquals("Так, сказав він.", Pauses.stronger("Так, — сказав він."));
    assertEquals("Привіт!", Pauses.stronger("— Привіт!"));
    assertEquals("Без знаків", Pauses.stronger("Без знаків"));
  }

  @Test
  void onlyChirpVoicesAreTreatedAsLoose() {
    assertTrue(Pauses.keepsBreaks("uk-UA-Wavenet-B"));
    assertTrue(Pauses.keepsBreaks("pl-PL-Wavenet-A"));
    assertFalse(Pauses.keepsBreaks("uk-UA-Chirp3-HD-Kore"));
    assertEquals("<speak>Так," + ms(120) + " ні.</speak>", Tts.said("uk-UA-Wavenet-B", "Так, ні."));
    assertEquals("Так, ні.", Tts.said("uk-UA-Chirp3-HD-Kore", "Так, ні."));
    assertNotEquals(Tts.hash("uk-UA-Wavenet-B", "Так, ні."), Tts.hash("uk-UA-Wavenet-B", "Так ні."));
  }
}
