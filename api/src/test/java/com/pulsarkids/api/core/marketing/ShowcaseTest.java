package com.pulsarkids.api.core.marketing;
import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Catalog;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.OfferChoice;
import com.pulsarkids.api.model.marketing.SiteTheme;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
/** The showcase's rules with no database and no Stripe (`core/marketing/Showcase`, `CatalogCoupons.offered`, `CatalogCoupons.promoPercent`). */
class ShowcaseTest {
  private static final Instant START = Instant.parse("2026-11-26T22:00:00Z");
  private static final Instant END = Instant.parse("2026-11-30T22:00:00Z");
  private static Showcase.Config withCampaign() {
    // Black Friday for the site and for those with no paid plan; those with one keep the everyday showcase.
    return Showcase.edited(Showcase.EMPTY, Json.parse("{\"campaigns\":[{\"name\":\"BF\",\"startsAt\":\"2026-11-26T22:00:00Z\",\"endsAt\":\"2026-11-30T22:00:00Z\","
        + "\"site\":{\"theme\":\"black_friday\",\"month\":\"promo\",\"year\":\"promo\"},\"newcomers\":{\"theme\":\"black_friday\",\"month\":\"promo\",\"year\":\"promo\"}}]}"));
  }
  @Test
  void aCampaignHoldsFromItsStartUntilJustBeforeItsEnd() {
    Showcase.Config config = withCampaign();
    assertNull(Showcase.activeAt(config, START.minusSeconds(1)).campaign());
    assertEquals(SiteTheme.BLACK_FRIDAY, Showcase.activeAt(config, START).of(ShowcaseAudience.SITE).theme());
    assertEquals(OfferChoice.PROMO, Showcase.activeAt(config, END.minusSeconds(1)).of(ShowcaseAudience.NEWCOMERS).month());
    assertEquals(Showcase.CLASSIC, Showcase.activeAt(config, END).of(ShowcaseAudience.NEWCOMERS));
  }
  @Test
  void eachAudienceHasItsOwnStorefront() {
    Showcase.Storefronts season = withCampaign().campaigns().get(0).storefronts();
    assertTrue(season.site().ticker(), "Black Friday brings its ticker unless said otherwise");
    assertEquals(OfferChoice.PROMO, season.newcomers().of(BillingPeriod.YEAR));
    assertEquals(Showcase.MEMBERS_CLASSIC, season.members(), "what a campaign does not say for an audience is everyday");
    assertEquals(OfferChoice.PLAIN, season.members().of(BillingPeriod.MONTH));
  }

  @Test
  void theOlderShapeIsTheSitesAndTheNewcomers() {
    Showcase.Config old = Showcase.stored(Json.parse("{\"base\":{\"theme\":\"black_friday\",\"ticker\":true,\"month\":\"promo\",\"year\":\"off\"}}"));
    assertEquals(SiteTheme.BLACK_FRIDAY, old.base().site().theme());
    assertEquals(OfferChoice.OFF, old.base().newcomers().year());
    assertEquals(Showcase.MEMBERS_CLASSIC, old.base().members());
  }
  @Test
  void whatCannotBeKeptIsRefused() {
    assertEquals(ApiError.BASIC_REQUIRED, refusal("{\"base\":{\"basic\":false}}"));
    assertEquals(ApiError.INVALID_DISCOUNT_PERCENT, refusal("{\"base\":{\"discountPercent\":0}}"));
    assertEquals(ApiError.INVALID_DISCOUNT_PERCENT, refusal("{\"base\":{\"discountPercent\":100}}"));
    assertEquals(ApiError.INVALID_SHOWCASE, refusal("{\"base\":{\"theme\":\"halloween\"}}"));
    assertEquals(ApiError.INVALID_SHOWCASE, refusal("{\"base\":{\"month\":\"half\"}}"));
    assertEquals(ApiError.INVALID_CAMPAIGN, refusal("{\"campaigns\":[{\"name\":\"x\",\"startsAt\":\"2026-12-01T00:00:00Z\",\"endsAt\":\"2026-11-27T00:00:00Z\"}]}"));
    assertEquals(ApiError.INVALID_CAMPAIGN, refusal("{\"campaigns\":[{\"name\":\" \",\"startsAt\":\"2026-11-27T00:00:00Z\",\"endsAt\":\"2026-12-01T00:00:00Z\"}]}"));
    Showcase.Invalid overlap = assertThrows(Showcase.Invalid.class, () -> Showcase.edited(Showcase.EMPTY, Json.parse(
        "{\"campaigns\":[{\"name\":\"A\",\"startsAt\":\"2026-11-27T00:00:00Z\",\"endsAt\":\"2026-12-01T00:00:00Z\"},{\"name\":\"B\",\"startsAt\":\"2026-11-28T00:00:00Z\",\"endsAt\":\"2026-11-29T00:00:00Z\"}]}")));
    assertEquals(ApiError.CAMPAIGN_OVERLAP, overlap.getError());
    assertEquals("A", overlap.getConflict());
  }
  @Test
  void campaignsThatOnlyTouchDoNotOverlap() {
    Showcase.Config config = Showcase.edited(Showcase.EMPTY, Json.parse(
        "{\"campaigns\":[{\"name\":\"B\",\"startsAt\":\"2026-12-01T00:00:00Z\",\"endsAt\":\"2026-12-02T00:00:00Z\"},{\"name\":\"A\",\"startsAt\":\"2026-11-27T00:00:00Z\",\"endsAt\":\"2026-12-01T00:00:00Z\"}]}"));
    assertEquals(List.of("A", "B"), config.campaigns().stream().map(Showcase.Campaign::name).toList());
  }
  @Test
  void endingACampaignEarlyStopsItNowAndOneNotBegunGoes() {
    Showcase.Config config = withCampaign();
    String id = config.campaigns().get(0).id();
    Instant midway = Instant.parse("2026-11-28T10:00:00Z");
    Showcase.Config ended = Showcase.ended(config, id, midway);
    assertEquals(midway, ended.campaigns().get(0).endsAt());
    assertTrue(Showcase.ended(config, id, START.minusSeconds(60)).campaigns().isEmpty());
    assertThrows(Showcase.Invalid.class, () -> Showcase.ended(config, "nope", midway));
  }
  @Test
  void whatWasKeptIsReadLeniently() {
    assertEquals(Showcase.EMPTY, Showcase.stored(null));
    assertEquals(Showcase.EVERYDAY, Showcase.stored(Json.parse("{\"base\":{\"theme\":\"gone\"}}")).base());
    Showcase.Config config = withCampaign();
    assertEquals(config, Showcase.stored(Json.MAPPER.valueToTree(config.view())));
  }
  @Test
  void aYearOffSavesAgainstTwelveMonthsAsStripeRounds() {
    assertEquals(45, CatalogCoupons.yearSaving(79_900, 7_900, 35)); // UA: 519,35 ₴ against 948 ₴
    assertEquals(46, CatalogCoupons.yearSaving(19_999, 1_999, 35)); // PL
    assertEquals(46, CatalogCoupons.yearSaving(4_999, 499, 35)); // US, EU
    assertEquals(46, CatalogCoupons.yearSaving(6_999, 699, 35)); // CA
    assertEquals(17, CatalogCoupons.yearSaving(4_999, 499, 0)); // everyday
  }
  @Test
  void theShowcaseOffersOnlyThePeriodsSwitchedOnAndTheSeasonsCoupons() {
    Catalog.View view = view();
    Showcase.Storefront season = new Showcase.Storefront(SiteTheme.BLACK_FRIDAY, true, null, OfferChoice.OFF, OfferChoice.PROMO);
    Map<String, Object> paid = CatalogCoupons.offered(view, season::of).get(1);
    assertEquals(1, ((List<?>) paid.get("prices")).size());
    Map<String, Object> intro = stripPromo(paid);
    assertEquals(List.of("year"), List.copyOf(intro.keySet()));
    assertEquals(35.0, ((Map<?, ?>) intro.get("year")).get("percent"));
    assertNull(((Map<?, ?>) intro.get("year")).get("months"));
    assertEquals(46, CatalogCoupons.promoPercent(view, season::of));
    Showcase.Storefront both = new Showcase.Storefront(SiteTheme.BLACK_FRIDAY, true, null, OfferChoice.PROMO, OfferChoice.PROMO);
    assertEquals(50, CatalogCoupons.promoPercent(view, both::of));
    assertEquals(0, CatalogCoupons.promoPercent(view, Showcase.CLASSIC::of));
    assertEquals(30.0, ((Map<?, ?>) ((Map<?, ?>) CatalogCoupons.offered(view, Showcase.CLASSIC::of).get(1).get("intro")).get("month")).get("percent"));
  }
  private static ApiError refusal(String body) {
    return assertThrows(Showcase.Invalid.class, () -> Showcase.edited(Showcase.EMPTY, Json.parse(body))).getError();
  }
  @SuppressWarnings("unchecked")
  private static Map<String, Object> stripPromo(Map<String, Object> paid) {
    Map<String, Object> intro = (Map<String, Object>) paid.get("intro");
    Map<String, Object> out = new java.util.LinkedHashMap<>();
    for (Map.Entry<String, Object> e : intro.entrySet()) {
      Map<String, Object> one = new java.util.LinkedHashMap<>((Map<String, Object>) e.getValue());
      assertEquals(true, one.remove("promo"));
      out.put(e.getKey(), one);
    }
    return out;
  }
  private static Catalog.View view() {
    Map<String, String> family = Map.of("app", "pulsar-kids", "kind", "paid", "order", "2", "intro_coupon_month", "FIRST_MONTH_30", "promo_coupon_month", "BF_MONTH_50", "promo_coupon_year", "BF_YEAR_35");
    Map<String, String> basic = Map.of("app", "pulsar-kids", "kind", "free", "order", "1");
    List<Catalog.Product> products = List.of(new Catalog.Product("basic", "Basic", true, basic, List.of()), new Catalog.Product("family", "Family", true, family, List.of()));
    Map<String, String> us = Map.of("region", "US", "countries", "US", "fallback", "true");
    List<Catalog.Price> prices = List.of(
        new Catalog.Price("p1", "family", "usd", "month", 499, true, us, "exclusive"),
        new Catalog.Price("p2", "family", "usd", "year", 4_999, true, us, "exclusive"),
        new Catalog.Price("p0", "basic", "usd", "month", 0, true, us, "exclusive"));
    Map<String, Catalog.Coupon> coupons = Map.of(
        "FIRST_MONTH_30", new Catalog.Coupon("FIRST_MONTH_30", 30, 1, true),
        "BF_MONTH_50", new Catalog.Coupon("BF_MONTH_50", 50, 1, true),
        "BF_YEAR_35", new Catalog.Coupon("BF_YEAR_35", 35, null, true));
    return Catalog.build(products, prices, coupons);
  }
}
