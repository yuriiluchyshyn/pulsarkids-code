package com.pulsarkids.api.support;

import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.mail.service.brevo.BrevoLetters;
import com.pulsarkids.api.mail.service.brevo.BrevoLists;
import com.pulsarkids.api.mail.service.brevo.BrevoSync;
import com.pulsarkids.api.mail.service.delivery.MailSender;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/**
 * The letters of Brevo's automations for the scenarios that do not start the stand-in Brevo (`BrevoSteps`): handed
 * over into memory, as Brevo would get them — what the contact gets written and which automation starts. Where a
 * scenario started Brevo (`Brevo.on()`), the real `BrevoLetters` writes to it.
 */
@TestConfiguration
public class StubLetters {
  public static final List<BrevoLetters.Letter> HANDED = new CopyOnWriteArrayList<>();

  public static void clear() {
    HANDED.clear();
  }

  /** The letters handed over for an address, in order. */
  public static List<BrevoLetters.Letter> to(String email) {
    String key = email.toLowerCase(Locale.ROOT);
    return HANDED.stream().filter((one) -> one.to().toLowerCase(Locale.ROOT).equals(key)).toList();
  }

  @Bean
  @Primary
  BrevoLetters stubLetters(BrevoSync sync, BrevoLists lists, MailSender sender) {
    return new BrevoLetters(sync, lists, sender) {
      @Override
      protected void deliver(Letter letter) {
        if (Brevo.on()) super.deliver(letter);
        else HANDED.add(letter);
      }
    };
  }
}
