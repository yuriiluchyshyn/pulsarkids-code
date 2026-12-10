package com.pulsarkids.api.core.billing;

import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.Lang;
import java.math.BigDecimal;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.text.NumberFormat;
import java.util.Currency;
import java.util.Locale;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** Which side of Stripe a key opens. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Billing {
  private static final String LIVE_MARK = "_live_";
  /** Where a currency is at home: its sign there («zł», «₴») is what a reader writing the sign after the sum knows. */
  private static final Map<String, Locale> HOME = Map.of(
      com.pulsarkids.api.model.Currency.PLN.wire(), Locale.forLanguageTag("pl-PL"),
      com.pulsarkids.api.model.Currency.UAH.wire(), Locale.forLanguageTag("uk-UA"));
  private static final char SIGN = '\u00a4';

  /** «599,00 ₴», «139,99 zł», «$59.99» — an amount in minor units as a reader of `lang` writes money. */
  public static String formatAmount(long minor, String currency, Lang lang) {
    Currency money = Currency.getInstance(currency.toUpperCase(Locale.ROOT));
    NumberFormat format = NumberFormat.getCurrencyInstance(Locale.forLanguageTag(lang.wire()));
    format.setCurrency(money);
    Locale home = HOME.get(money.getCurrencyCode());
    // «139,99 zł», not «139,99 PLN»; where the sign goes first («PLN 139.99») the code is kept, «zł139.99» reads as nothing.
    if (home != null && format instanceof DecimalFormat decimal && decimal.toPattern().indexOf(SIGN) > decimal.toPattern().indexOf('0')) {
      DecimalFormatSymbols symbols = decimal.getDecimalFormatSymbols();
      symbols.setCurrencySymbol(money.getSymbol(home));
      decimal.setDecimalFormatSymbols(symbols);
    }
    return format.format(BigDecimal.valueOf(minor, money.getDefaultFractionDigits())).replace('\u00a0', ' ').replace('\u202f', ' ');
  }

  /** `sk_live_…` / `rk_live_…` move real money; anything else is the sandbox. */
  public static BillingMode modeOf(String secretKey) {
    return secretKey != null && secretKey.contains(LIVE_MARK) ? BillingMode.LIVE : BillingMode.TEST;
  }
}
