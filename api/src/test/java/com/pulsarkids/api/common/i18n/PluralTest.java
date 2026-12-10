package com.pulsarkids.api.common.i18n;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.pulsarkids.api.common.i18n.Plural.Form;
import com.pulsarkids.api.model.Lang;
import org.junit.jupiter.api.Test;

class PluralTest {
  @Test
  void ukrainianCountsLikeHryIhor() {
    assertEquals(Form.ONE, Plural.of(Lang.UK, 1));
    assertEquals(Form.ONE, Plural.of(Lang.UK, 21));
    assertEquals(Form.MANY, Plural.of(Lang.UK, 11));
    assertEquals(Form.FEW, Plural.of(Lang.UK, 22));
    assertEquals(Form.FEW, Plural.of(Lang.UK, 42));
    assertEquals(Form.MANY, Plural.of(Lang.UK, 12));
    assertEquals(Form.MANY, Plural.of(Lang.UK, 7));
    assertEquals(Form.MANY, Plural.of(Lang.UK, 0));
  }

  @Test
  void polishHasOneOnlyForOne() {
    assertEquals(Form.ONE, Plural.of(Lang.PL, 1));
    assertEquals(Form.MANY, Plural.of(Lang.PL, 21));
    assertEquals(Form.FEW, Plural.of(Lang.PL, 42));
    assertEquals(Form.MANY, Plural.of(Lang.PL, 14));
    assertEquals(Form.MANY, Plural.of(Lang.PL, 25));
  }

  @Test
  void englishHasTwoForms() {
    assertEquals(Form.ONE, Plural.of(Lang.EN, 1));
    assertEquals(Form.MANY, Plural.of(Lang.EN, 3));
    assertEquals("mail.x.many", Plural.key("mail.x", Lang.EN, 42));
  }
}
