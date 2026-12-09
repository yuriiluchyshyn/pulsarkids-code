package com.pulsarkids.api.core;

import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.core.account.Source;
import com.pulsarkids.api.core.billing.Billing;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.core.child.Activity;
import com.pulsarkids.api.core.child.ScreenTime;
import com.pulsarkids.api.core.feedback.FeedbackRules;
import com.pulsarkids.api.core.marketing.Availability;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.core.plans.Plans;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.billing.GiftSource;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.Device;
import com.pulsarkids.api.model.feedback.FeedbackKind;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.marketing.LinkMode;
import com.pulsarkids.api.model.marketing.VisitVia;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** The pure rules: mailboxes, sources, links and visits, letters, what is offered where. */
class RulesTest {
  private static JsonNode json(String text) {
    return Json.parse(text.replace('\'', '"'));
  }

  // ---- billing ---------------------------------------------------------------

  @Test
  void aKeySaysWhichSideOfStripeItOpens() {
    assertEquals(BillingMode.TEST, Billing.modeOf("sk_test_abc"));
    assertEquals(BillingMode.TEST, Billing.modeOf("rk_test_abc"));
    assertEquals(BillingMode.LIVE, Billing.modeOf("rk_live_abc"));
    assertEquals(BillingMode.TEST, Billing.modeOf(null));
    assertEquals("$59.99", Billing.formatAmount(5999, "usd", Lang.EN));
    assertTrue(Billing.formatAmount(59900, "UAH", Lang.UK).startsWith("599,00"));
    assertEquals("139,99 zł", Billing.formatAmount(13999, "PLN", Lang.UK));
    assertEquals("139,99 zł", Billing.formatAmount(13999, "PLN", Lang.PL));
    assertEquals("599,00 ₴", Billing.formatAmount(59900, "UAH", Lang.UK));
  }

  @Test
  void thePlansAreReadFromStripesProductsAndPrices() {
    Catalog.Product free = new Catalog.Product("pulsar_basic", "Basic", true,
        Map.of("app", "pulsar-kids", "kind", "free", "order", "1", "name_uk", "Базовий", "feature_2_uk", "Друге", "feature_1_uk", "Перше", "daily_minutes", "15"), List.of("First", "Second"));
    Catalog.Product pro = new Catalog.Product("pulsar_family_pro", "Family Pro", true,
        Map.of("app", "pulsar-kids", "kind", "paid", "order", "2", "trial_days", "14", "children_included", "2", "badge_en", "For the family"), List.of());
    Catalog.Product extra = new Catalog.Product("pulsar_extra_child", "Extra child", true, Map.of("app", "pulsar-kids", "kind", "extra_child", "plan", "pulsar_family_pro"), List.of());
    Catalog.Product foreign = new Catalog.Product("other", "Not ours", true, Map.of("kind", "paid"), List.of());
    List<Catalog.Price> prices = List.of(
        new Catalog.Price("price_ua_m", "pulsar_family_pro", "uah", "month", 7900, true, Map.of("region", "ua", "countries", "UA", "langs", "uk"), "inclusive"),
        new Catalog.Price("price_us_y", "pulsar_family_pro", "usd", "year", 5999, true, Map.of("region", "US", "fallback", "true", "langs", "en"), "exclusive"),
        new Catalog.Price("price_eu_y", "pulsar_family_pro", "eur", "year", 5999, true, Map.of("region", "EU", "countries", "de, fr"), "inclusive"),
        new Catalog.Price("price_us_m_old", "pulsar_family_pro", "usd", "month", 100, false, Map.of("region", "US"), "inclusive"),
        new Catalog.Price("price_extra_ua_m", "pulsar_extra_child", "uah", "month", 1900, true, Map.of("region", "UA"), "inclusive"),
        new Catalog.Price("price_other", "other", "usd", "month", 1, true, Map.of("region", "US"), "inclusive"));

    Catalog.View view = Catalog.build(List.of(pro, extra, foreign, free), prices);
    // Ours only, in their order; an extra-child slot is not a plan of its own.
    assertEquals(List.of("pulsar_basic", "pulsar_family_pro"), view.plans().stream().map((p) -> p.get("id")).toList());
    Map<String, Object> basic = view.plans().get(0);
    assertEquals("Базовий", ((Map<?, ?>) basic.get("name")).get("uk"));
    assertEquals("Basic", ((Map<?, ?>) basic.get("name")).get("en"), "a language with no name of its own takes the product's");
    assertEquals(List.of("Перше", "Друге"), ((Map<?, ?>) basic.get("features")).get("uk"));
    assertEquals(List.of("First", "Second"), ((Map<?, ?>) basic.get("features")).get("pl"), "else the product's marketing features");
    assertEquals(Map.of("dailyMinutes", 15), basic.get("facts"));
    Map<String, Object> family = view.plans().get(1);
    assertEquals(Map.of("trialDays", 14, "childrenIncluded", 2), family.get("facts"));
    assertEquals(3, ((List<?>) family.get("prices")).size(), "the archived price is not offered");
    assertEquals(List.of(Map.of("region", "UA", "period", "month", "amount", 1900L, "currency", "UAH", "taxIncluded", true)), family.get("extraChild"));
    // The US price adds its sales tax on top; the others carry it.
    assertEquals(List.of(true, false, true), ((List<?>) family.get("prices")).stream().map((p) -> ((Map<?, ?>) p).get("taxIncluded")).toList());

    // The regions are named by the prices; a visitor's is the one that names their country, else the fallback.
    assertEquals(List.of("EU", "UA", "US"), view.regions().stream().map(Catalog.Region::id).toList());
    assertEquals("EU", CatalogPrices.regionFor(view.regions(), "fr").id());
    assertEquals("UA", CatalogPrices.regionFor(view.regions(), "UA").id());
    assertEquals("US", CatalogPrices.regionFor(view.regions(), "JP").id());
    assertNull(CatalogPrices.regionFor(view.regions(), null), "an unknown country leaves it to the page's language");
    assertEquals(List.of("uk"), view.regions().get(1).langs());

    // An order is made from Stripe's prices: the plan, plus a slot for every child beyond those included.
    Catalog.Order three = Catalog.order(view, "pulsar_family_pro", "ua", BillingPeriod.MONTH, 3).order();
    assertEquals("price_ua_m", three.planPriceId());
    assertEquals("price_extra_ua_m", three.extraPriceId());
    assertEquals(1, three.extraChildren());
    assertEquals(14, three.trialDays());
    assertNull(Catalog.order(view, "pulsar_family_pro", "UA", BillingPeriod.MONTH, 2).order().extraPriceId(), "two are included");
    assertEquals(Catalog.Refusal.BAD_CHILDREN, Catalog.order(view, "pulsar_family_pro", "UA", BillingPeriod.MONTH, 1).refusal());
    assertEquals(Catalog.Refusal.BAD_CHILDREN, Catalog.order(view, "pulsar_family_pro", "UA", BillingPeriod.MONTH, Catalog.MAX_CHILDREN + 1).refusal());
    assertEquals(Catalog.Refusal.NO_PRICE, Catalog.order(view, "pulsar_family_pro", "UA", BillingPeriod.YEAR, 2).refusal(), "no yearly price in UA here");
    assertEquals(Catalog.Refusal.NO_PRICE, Catalog.order(view, "pulsar_family_pro", "EU", BillingPeriod.YEAR, 3).refusal(), "no extra-child price in EU here");
    assertEquals(Catalog.Refusal.NO_PLAN, Catalog.order(view, "pulsar_basic", "UA", BillingPeriod.MONTH, 2).refusal(), "the free plan is not bought");
    assertEquals(Catalog.Refusal.NO_PLAN, Catalog.order(view, "other", "US", BillingPeriod.MONTH, 2).refusal(), "not ours");
    assertNull(three.introCouponId(), "no start discount unless the product names one");
  }

  @Test
  void aNewMonthlySubscriptionStartsWithThePlansDiscountWhenStripeHasItsCouponValid() {
    Catalog.Product pro = new Catalog.Product("pulsar_family_pro", "Family", true,
        Map.of("app", "pulsar-kids", "kind", "paid", "order", "2", "children_included", "2", "intro_coupon_month", "FIRST_MONTH_30"), List.of());
    List<Catalog.Price> prices = List.of(
        new Catalog.Price("m", "pulsar_family_pro", "pln", "month", 2999, true, Map.of("region", "PL", "countries", "PL"), "inclusive"),
        new Catalog.Price("y", "pulsar_family_pro", "pln", "year", 29988, true, Map.of("region", "PL", "countries", "PL"), "inclusive"));
    assertEquals(List.of("FIRST_MONTH_30"), CatalogCoupons.introCouponIds(List.of(pro)));

    Catalog.View view = Catalog.build(List.of(pro), prices, Map.of("FIRST_MONTH_30", new Catalog.Coupon("FIRST_MONTH_30", 30, 1, true)));
    assertEquals("FIRST_MONTH_30", Catalog.order(view, "pulsar_family_pro", "PL", BillingPeriod.MONTH, 2).order().introCouponId());
    assertNull(Catalog.order(view, "pulsar_family_pro", "PL", BillingPeriod.YEAR, 2).order().introCouponId(), "the year has none");
    assertEquals(Map.of("month", Map.of("percent", 30.0, "months", 1)), view.plans().get(0).get("intro"), "the cards are told it");

    // A coupon the owner let run out (or deleted) is neither applied nor shown.
    Catalog.View spent = Catalog.build(List.of(pro), prices, Map.of("FIRST_MONTH_30", new Catalog.Coupon("FIRST_MONTH_30", 30, 1, false)));
    assertNull(Catalog.order(spent, "pulsar_family_pro", "PL", BillingPeriod.MONTH, 2).order().introCouponId());
    assertEquals(Map.of(), spent.plans().get(0).get("intro"));
    assertNull(Catalog.order(Catalog.build(List.of(pro), prices), "pulsar_family_pro", "PL", BillingPeriod.MONTH, 2).order().introCouponId(), "nor one Stripe does not have");
  }

  @Test
  void aFamilyAboutToCancelIsOfferedThePlansDiscountForItsPeriodOnlyWhenStripeHasItValid() {
    Catalog.Product pro = new Catalog.Product("pulsar_family_pro", "Family", true,
        Map.of("app", "pulsar-kids", "kind", "paid", "order", "2", "children_included", "3",
            "retention_coupon_month", "RETENTION_25_ONCE", "retention_coupon_year", "RETENTION_20_ONCE"), List.of());
    List<Catalog.Price> prices = List.of(new Catalog.Price("m", "pulsar_family_pro", "pln", "month", 2499, true, Map.of("region", "PL", "countries", "PL"), "inclusive"));
    assertEquals(List.of("RETENTION_25_ONCE", "RETENTION_20_ONCE"), CatalogCoupons.introCouponIds(List.of(pro)), "read from Stripe with the start discounts");
    Catalog.View view = Catalog.build(List.of(pro), prices, Map.of(
        "RETENTION_25_ONCE", new Catalog.Coupon("RETENTION_25_ONCE", 25, null, true),
        "RETENTION_20_ONCE", new Catalog.Coupon("RETENTION_20_ONCE", 20, null, false)));
    assertEquals("RETENTION_25_ONCE", CatalogCoupons.retentionOf(view, "pulsar_family_pro", BillingPeriod.MONTH).id());
    assertNull(CatalogCoupons.retentionOf(view, "pulsar_family_pro", BillingPeriod.YEAR), "a coupon run out is not offered");
    assertNull(CatalogCoupons.retentionOf(view, "other", BillingPeriod.MONTH));
    @SuppressWarnings("unchecked")
    Map<String, Object> shown = (Map<String, Object>) view.plans().get(0).get("retention");
    assertEquals(java.util.Set.of("month"), shown.keySet(), "the cards are told only what is offered");
    assertNull(Catalog.order(view, "pulsar_family_pro", "PL", BillingPeriod.MONTH, 3).order().introCouponId(), "never a start discount");
  }

  // ---- the plan of an account ------------------------------------------------

  @Test
  void aCouponIsReadAsStripeSaysIt() {
    // A coupon is Family for nothing for ever only when it takes everything, for ever.
    assertTrue(Plans.freeForever(new java.math.BigDecimal("100"), "forever"));
    assertFalse(Plans.freeForever(new java.math.BigDecimal("100"), "repeating"));
    assertFalse(Plans.freeForever(new java.math.BigDecimal("70"), "forever"));
    assertTrue(Plans.fullDiscount(new java.math.BigDecimal("100.0")));
    assertFalse(Plans.fullDiscount(new java.math.BigDecimal("99")));
    // What a link carries is a code only when it looks like one.
    assertTrue(Plans.isCode("FREE-QE6VY9"));
    assertFalse(Plans.isCode("<script>"));
    assertFalse(Plans.isCode("a"));
  }

  // ---- who is here now ---------------------------------------------------------

  @Test
  void aChildPlaysWhileHeartbeatsComeAndAnAccountIsOnlineWhileItIsSeen() {
    long now = 10_000_000L;
    assertTrue(Activity.isPlaying(now - 30_000, now));
    assertFalse(Activity.isPlaying(now - ScreenTime.HEARTBEAT_MAX_GAP_MS - 1, now));
    assertFalse(Activity.isPlaying(null, now));
    assertEquals(500L, Activity.lastPlayedAt(500L, 200L));
    assertEquals(700L, Activity.lastPlayedAt(500L, 700L));
    assertEquals(200L, Activity.lastPlayedAt(null, 200L));
    assertNull(Activity.lastPlayedAt(null, null));
    assertTrue(Activity.isOnline(Instant.ofEpochMilli(now - 60_000), now));
    assertFalse(Activity.isOnline(Instant.ofEpochMilli(now - Activity.ONLINE_MS - 1), now));
    assertFalse(Activity.isOnline(null, now));
  }

  // ---- mailboxes -----------------------------------------------------------

  @Test
  void emailsAreStoredTrimmedAndLowerCased() {
    assertEquals("mama@example.com", Emails.normalise("  Mama@Example.COM "));
    assertTrue(Emails.isValid(" a@b.co "));
    assertFalse(Emails.isValid("a@b"));
    assertFalse(Emails.isValid("no at.sign"));
    assertFalse(Emails.isValid(null));
  }

  @Test
  void everySpellingOfOneGmailMailboxHasTheSameKey() {
    for (String spelling : List.of(
        "yura.lychushun@gmail.com", "Yura.Lychushun@Gmail.com", "yuralychushun@gmail.com", "y.u.r.a.lychushun@gmail.com",
        "yura.lychushun+kids@gmail.com", "yura.lychushun@googlemail.com", "  yura.lychushun@gmail.com  ")) {
      assertEquals("yuralychushun@gmail.com", Emails.key(spelling), spelling);
    }
  }

  @Test
  void otherProvidersKeepDotsAndPlusTags() {
    assertEquals("a.b@ukr.net", Emails.key("a.b@ukr.net"));
    assertNotEquals(Emails.key("a.b@ukr.net"), Emails.key("ab@ukr.net"));
    assertEquals("a.b+x@outlook.com", Emails.key("A.B+x@Outlook.com"));
    assertNotEquals(Emails.key("olena@gmail.com"), Emails.key("olena1@gmail.com"));
    assertNotEquals(Emails.key("olena@gmail.com"), Emails.key("olena@ukr.net"));
  }

  @Test
  void aMistypedWellKnownDomainGetsASuggestion() {
    assertEquals("yura.l@gmail.com", Emails.suggest("Yura.L@gamil.com"));
    assertEquals("mama@gmail.com", Emails.suggest("mama@gmail.con"));
    assertEquals("tato@ukr.net", Emails.suggest("tato@urk.net"));
    assertNull(Emails.suggest("ok@gmail.com"));
    assertNull(Emails.suggest("boss@company.ua"));
  }

  // ---- where an account came from -------------------------------------------

  @Test
  void theLabelsOfALinkAreKeptLowerCased() {
    assertEquals(new Source("instagram", "social", "parents-ua", null), Source.clean(json("{'source':' Instagram ','medium':'Social','campaign':'parents-ua'}")));
    assertEquals(new Source("l.facebook.com", "referral", null, null), Source.clean(json("{'source':'l.facebook.com','medium':'referral'}")));
    assertEquals(new Source("youtube", null, null, null), Source.clean(json("{'source':'youtube','medium':42,'campaign':'a b'}")));
    assertEquals("insta-bio", Source.clean(json("{'source':'insta-bio','medium':'link','link':'Insta-Bio'}")).link());
    assertNull(Source.clean(json("{'source':'ig','link':'a b'}")).link());
  }

  @Test
  void noSourceOrOneThatIsNotAPlainLabelIsNoSourceAtAll() {
    assertNull(Source.clean(null));
    assertNull(Source.clean(json("'instagram'")));
    assertNull(Source.clean(json("{'medium':'paid'}")));
    assertNull(Source.clean(json("{'source':''}")));
    assertNull(Source.clean(json("{'source':'<script>'}")));
    assertNull(Source.clean(json("{'source':'" + "x".repeat(61) + "'}")));
  }

  // ---- links and visits ------------------------------------------------------

  @Test
  void theTrialGameLastsAWholeNumberOfMinutes() {
    assertEquals(5, Marketing.cleanDemoMinutes(json("5")));
    assertEquals(10, Marketing.cleanDemoMinutes(json("'10'")));
    for (String bad : List.of("0", "61", "2.5", "'five'", "null")) assertNull(Marketing.cleanDemoMinutes(json(bad)), bad);
    assertNull(Marketing.cleanDemoMinutes(null));
  }

  @Test
  void aLinksCodeIsShortPlainAndLowerCase() {
    assertEquals("insta-bio", Marketing.cleanCode(" Insta-Bio "));
    for (String bad : List.of("a", "-abc", "a b", "<script>", "x".repeat(41))) assertNull(Marketing.cleanCode(bad), bad);
    assertNull(Marketing.cleanCode(null));
    assertEquals("instahram-bio", Marketing.codeFromName("Інстаграм, біо"));
    assertEquals("facebook-ads-spring-2026", Marketing.codeFromName("Facebook Ads / Spring 2026"));
    assertNull(Marketing.codeFromName("🚀"));
    assertTrue(Marketing.randomCode().matches("^[a-z0-9]{7}$"));
  }

  @Test
  void aNewLinkNeedsANameAndAMode() {
    assertEquals(new Marketing.Link("Флаєр у садочку", "flayer-u-sadochku", LinkMode.DEMO, ""), Marketing.cleanLink(json("{'name':' Флаєр у садочку ','mode':'demo'}")).link());
    assertEquals("tt-1", Marketing.cleanLink(json("{'name':'TikTok','mode':'site','code':'TT-1'}")).link().code());
    assertEquals(ApiError.INVALID_NAME, Marketing.cleanLink(json("{'name':'','mode':'demo'}")).error());
    assertEquals(ApiError.INVALID_NAME, Marketing.cleanLink(null).error());
    assertEquals(ApiError.INVALID_MODE, Marketing.cleanLink(json("{'name':'x','mode':'game'}")).error());
    assertEquals(ApiError.INVALID_CODE, Marketing.cleanLink(json("{'name':'x','mode':'demo','code':'a b'}")).error());
    assertTrue(Marketing.cleanLink(json("{'name':'🚀','mode':'demo'}")).link().code().matches("^[a-z0-9]{7}$"));
  }

  @Test
  void anArrivalKeepsOnlyWhatIsPlainlyWritten() {
    assertEquals(
        new Marketing.Visit("insta-bio", LinkMode.SITE, VisitVia.LINK, "pl", "l.instagram.com", null),
        Marketing.cleanVisit(json("{'link':'Insta-Bio','mode':'site','via':'link','lang':'PL','referrer':'L.Instagram.com'}")));
    assertEquals(
        new Marketing.Visit(null, LinkMode.DEMO, VisitVia.LINK, "en", null, null),
        Marketing.cleanVisit(json("{'link':'<x>','mode':'admin','via':'magic','lang':'english','referrer':'a b'}")));
    // A game's page on the site leads straight into that game — and only what is written like a game's id is kept.
    assertEquals(
        new Marketing.Visit(null, LinkMode.DEMO, VisitVia.PAGE, "pl", null, "geography:flags"),
        Marketing.cleanVisit(json("{'mode':'demo','via':'page','lang':'pl','game':' geography:flags '}")));
    assertNull(Marketing.cleanVisit(json("{'mode':'demo','game':'../admin'}")).game());
    assertEquals(LinkMode.DEMO, Marketing.cleanVisit(null).mode());
  }

  @Test
  void theDeviceIsReadOffTheBrowsersName() {
    assertEquals(Device.MOBILE, Marketing.deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148"));
    assertEquals(Device.TABLET, Marketing.deviceOf("Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit Safari"));
    assertEquals(Device.DESKTOP, Marketing.deviceOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari"));
    assertNull(Marketing.deviceOf(""));
  }

  // ---- letters -----------------------------------------------------------------

  private static String photo(long size, String name) {
    return "{'name':'" + name + "','type':'image/jpeg','size':" + size + "}";
  }

  private static FeedbackRules.Checked letter(String... files) {
    return FeedbackRules.validateLetter(json("{'message':'hello there','files':[" + String.join(",", files) + "]}"));
  }

  @Test
  void aLetterNeedsAFewWordsAndIfGivenARealAddress() {
    assertEquals(ApiError.MESSAGE_TOO_SHORT, FeedbackRules.validateLetter(json("{'message':' hi '}")).error());
    assertEquals(ApiError.MESSAGE_TOO_LONG, FeedbackRules.validateLetter(json("{'message':'" + "x".repeat(4001) + "'}")).error());
    assertEquals(ApiError.INVALID_EMAIL, FeedbackRules.validateLetter(json("{'message':'hello there','email':'nobody@'}")).error());
    assertEquals(
        new FeedbackRules.Draft(FeedbackKind.IDEA, "hello there", "a@b.ua", List.of()),
        FeedbackRules.validateLetter(json("{'kind':'idea','message':' hello there ','email':' a@b.ua '}")).letter());
    assertEquals(FeedbackKind.OTHER, FeedbackRules.validateLetter(json("{'kind':'nonsense','message':'hello there'}")).letter().kind());
  }

  @Test
  void onlyPhotosAndVideosWithinTheLimits() {
    long max = FeedbackRules.MAX_FILE_BYTES;
    assertEquals(ApiError.INVALID_FILE_TYPE, letter("{'name':'a.exe','type':'application/x-msdownload','size':10}").error());
    assertEquals(ApiError.FILE_TOO_BIG, letter(photo(max + 1, "a.jpg")).error());
    assertEquals(ApiError.FILE_TOO_BIG, letter(photo(0, "a.jpg")).error());
    assertEquals(ApiError.TOO_MANY_FILES, letter(photo(1, "a"), photo(1, "a"), photo(1, "a"), photo(1, "a"), photo(1, "a"), photo(1, "a")).error());
    assertEquals(ApiError.FILES_TOO_BIG, letter(photo(max, "a.jpg"), photo(FeedbackRules.MAX_TOTAL_BYTES - max + 1, "b.jpg")).error());
    assertNull(letter(photo(max, "a.jpg"), photo(FeedbackRules.MAX_TOTAL_BYTES - max, "b.jpg")).error());
  }

  @Test
  void aFileNameCannotCarryAPath() {
    ObjectNode body = Json.object();
    body.put("message", "hello there");
    for (String name : List.of("../../etc/фото 1.jpg", "C:\\x\\..hidden.jpg", "")) {
      body.withArray("files").addObject().put("name", name).put("type", "image/jpeg").put("size", 5);
    }
    assertEquals(List.of("фото 1.jpg", "hidden.jpg", "file-3"), FeedbackRules.validateLetter(body).letter().files().stream().map(FeedbackRules.FileInfo::name).toList());
  }

  @Test
  void piecesGluedTogetherAreValidBase64() {
    assertEquals(0, FeedbackRules.PART_BYTES % 3);
    byte[] whole = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9};
    String glued = Base64.getEncoder().encodeToString(java.util.Arrays.copyOfRange(whole, 0, 6)) + Base64.getEncoder().encodeToString(java.util.Arrays.copyOfRange(whole, 6, 10));
    assertEquals(List.of((byte) 0, (byte) 9), List.of(Base64.getDecoder().decode(glued)[0], Base64.getDecoder().decode(glued)[9]));
    assertEquals(1, FeedbackRules.partCount(FeedbackRules.PART_BYTES));
    assertEquals(2, FeedbackRules.partCount(FeedbackRules.PART_BYTES + 1));
  }

  @Test
  void aPieceIsTakenOnlyForAnOpenLetterAndAFileItAnnounced() {
    long now = System.currentTimeMillis();
    String createdAt = Json.iso(Instant.ofEpochMilli(now));
    List<FeedbackRules.FileInfo> files = List.of(new FeedbackRules.FileInfo("a.jpg", "image/jpeg", FeedbackRules.PART_BYTES + 1));
    assertTrue(FeedbackRules.validPart(files, false, createdAt, json("0"), json("1"), json("'AAAA'"), now));
    assertFalse(FeedbackRules.validPart(files, false, createdAt, json("0"), json("2"), json("'AAAA'"), now));
    assertFalse(FeedbackRules.validPart(files, false, createdAt, json("1"), json("0"), json("'AAAA'"), now));
    assertFalse(FeedbackRules.validPart(files, false, createdAt, json("0"), json("0"), json("'not base64!'"), now));
    assertFalse(FeedbackRules.validPart(files, false, createdAt, json("0"), json("0"), json("'" + "A".repeat(FeedbackRules.PART_CHARS + 4) + "'"), now));
    assertFalse(FeedbackRules.validPart(files, true, createdAt, json("0"), json("0"), json("'AAAA'"), now));
    assertFalse(FeedbackRules.validPart(files, false, createdAt, json("0"), json("0"), json("'AAAA'"), now + FeedbackRules.UPLOAD_WINDOW_MS));
  }

  // ---- what is offered where -----------------------------------------------------

  private static final ObjectNode CONFIG = Availability.clean(json("""
      {
        'regions': [
          { 'id': 'north-america', 'name': 'Північна Америка', 'countries': ['us', 'CA', 'usa', 'US'] },
          { 'id': 'Bad Id', 'name': 'x', 'countries': ['DE'] }
        ],
        'langRules': [
          { 'where': ['@north-america'], 'site': ['en'], 'game': ['EN'] },
          { 'where': ['PL', '@nowhere'], 'site': ['pl', 'en'], 'game': [] },
          { 'where': [], 'site': ['uk'], 'game': ['uk'] },
          { 'where': ['DE'], 'site': [], 'game': [] }
        ],
        'items': {
          'game:math:shop': { 'status': 'soon' },
          'game:history:poland_people': { 'status': 'on', 'scope': 'only', 'where': ['PL'] },
          'game:geography:flags': { 'status': 'on', 'scope': 'except', 'where': ['@north-america', 'pl'] },
          'galaxy:art': { 'status': 'hidden' },
          'galaxy:music': { 'status': 'soon', 'scope': 'only', 'where': ['US'] },
          'game:math:add': { 'status': 'on', 'scope': 'only', 'where': [] },
          'not a key': { 'status': 'hidden' }
        }
      }"""));

  @SuppressWarnings("unchecked")
  private static List<String> listed(Map<String, Object> view, String kind, String state) {
    return ((Map<String, List<String>>) view.get(kind)).get(state).stream().sorted().toList();
  }

  @Test
  void theRulesAreKeptClean() {
    assertEquals(json("[{'id':'north-america','name':'Північна Америка','countries':['US','CA']}]"), CONFIG.get("regions"));
    assertEquals(json("[{'where':['@north-america'],'site':['en'],'game':['en']},{'where':['PL'],'site':['pl','en'],'game':[]}]"), CONFIG.get("langRules"));
    assertEquals(
        List.of("galaxy:art", "galaxy:music", "game:geography:flags", "game:history:poland_people", "game:math:shop"),
        CONFIG.get("items").properties().stream().map(Map.Entry::getKey).sorted().toList());
    assertEquals(Availability.empty(), Availability.clean(null));
    assertEquals(CONFIG, Availability.clean(CONFIG));
  }

  @Test
  void aVisitorFromTheUnitedStatesGetsEnglishOnlyAndWhatIsTheirs() {
    Map<String, Object> us = Availability.forCountry(CONFIG, "US");
    assertEquals(Json.map("site", List.of("en"), "game", List.of("en")), us.get("langs"));
    assertEquals(List.of("geography:flags", "history:poland_people"), listed(us, "games", "hidden"));
    assertEquals(List.of("math:shop"), listed(us, "games", "soon"));
    assertEquals(List.of("art"), listed(us, "galaxies", "hidden"));
    assertEquals(List.of("music"), listed(us, "galaxies", "soon"));
  }

  @Test
  void aRuleMayLimitTheSiteAndLeaveTheGameAlone() {
    Map<String, Object> pl = Availability.forCountry(CONFIG, "PL");
    assertEquals(Json.map("site", List.of("pl", "en"), "game", null), pl.get("langs"));
    assertEquals(List.of("geography:flags"), listed(pl, "games", "hidden"));
    assertEquals(List.of("art", "music"), listed(pl, "galaxies", "hidden"));
  }

  @Test
  void elsewhereAndWhereTheCountryIsNotKnownNoPlaceMatches() {
    for (String country : new String[] {"UA", null}) {
      Map<String, Object> there = Availability.forCountry(CONFIG, country);
      assertEquals(Json.map("site", null, "game", null), there.get("langs"));
      assertEquals(List.of("history:poland_people"), listed(there, "games", "hidden"));
      assertEquals(List.of("math:shop"), listed(there, "games", "soon"));
      assertEquals(List.of("art", "music"), listed(there, "galaxies", "hidden"));
      assertEquals(List.of(), listed(there, "galaxies", "soon"));
    }
    assertEquals(
        "{\"langs\":{\"site\":null,\"game\":null},\"games\":{\"hidden\":[],\"soon\":[],\"opens\":{}},\"galaxies\":{\"hidden\":[],\"soon\":[],\"opens\":{}}}",
        Json.write(Availability.forCountry(Availability.empty(), "US")));
  }

  private static final ObjectNode DATED = Availability.clean(json("""
      {
        'regions': [],
        'langRules': [],
        'items': {
          'game:math:shop': { 'status': 'on', 'opens': '2026-12-01', 'before': 'hidden' },
          'game:math:add': { 'status': 'on', 'opens': '2026-12-01', 'before': 'soon' },
          'game:math:sub': { 'status': 'on', 'opens': '2026-12-01', 'before': 'on' },
          'game:math:mul': { 'status': 'on', 'opens': '2026-12-01' },
          'galaxy:art': { 'status': 'on', 'opens': '2026-12-01', 'before': 'soon' },
          'game:math:div': { 'status': 'on', 'opens': 'not a day', 'before': 'hidden' },
          'game:math:mixed': { 'status': 'hidden', 'opens': '2026-12-01', 'before': 'soon' }
        }
      }"""));

  @Test
  void aDayToOpenOnIsKeptOnlyWhereItMeansSomething() {
    assertEquals(json("{'status':'on','scope':'all','where':[],'opens':'2026-12-01','before':'soon'}"), DATED.at("/items/game:math:mul"));
    assertFalse(DATED.get("items").has("game:math:div"));
    assertEquals(json("{'status':'hidden','scope':'all','where':[]}"), DATED.at("/items/game:math:mixed"));
    assertEquals(DATED, Availability.clean(DATED));
  }

  @Test
  void beforeItsDayAGameIsWhatTheOwnerChoseAndFromItOpen() {
    Map<String, Object> before = Availability.forCountry(DATED, "UA", LocalDate.parse("2026-11-30"));
    assertEquals(List.of("math:mixed", "math:shop"), listed(before, "games", "hidden"));
    assertEquals(List.of("math:add", "math:mul"), listed(before, "games", "soon"));
    assertEquals(Map.of("math:add", "2026-12-01", "math:mul", "2026-12-01"), ((Map<?, ?>) before.get("games")).get("opens"));
    assertEquals(List.of("art"), listed(before, "galaxies", "soon"));

    Map<String, Object> on = Availability.forCountry(DATED, "UA", LocalDate.parse("2026-12-01"));
    assertEquals(List.of("math:mixed"), listed(on, "games", "hidden"));
    assertEquals(List.of(), listed(on, "games", "soon"));
    assertEquals(Map.of(), ((Map<?, ?>) on.get("games")).get("opens"));
    assertEquals(List.of(), listed(on, "galaxies", "soon"));
  }
}
