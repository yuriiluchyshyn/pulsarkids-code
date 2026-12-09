package com.pulsarkids.api.bdd;
import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.model.marketing.MarketingFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.geo.GeoIp;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.marketing.SettingRepository;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.Routes;
import com.stripe.model.Coupon;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionRetrieveParams;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
/**
 * The steps of docs/specs/features/showcase-offers.feature: the theme, the ticker, each period's offer and the
 * campaigns that switch them by time — set through the admin panel's address, looked at where the clients look
 * (`/api/admin/showcase`, `/api/billing/plans`, `/api/health`), paid for through Checkout in Stripe's sandbox (@stripe).
 * The showcase, the clock and the countries are put back after every scenario; the accounts made are deleted.
 */
public class ShowcaseSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  private static final DateTimeFormatter DAY_TIME = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm");
  private static final String UK = "uk";
  private static final int CHILDREN = 3;
  /** The words of the specification → the API's. */
  private static final Map<String, String> CHOICES = Map.of("вимкнено", "off", "звичайна", "standard", "Black Friday", "promo");
  private static final Map<String, String> THEMES = Map.of("Classic", "classic", "Black Friday", "black_friday");
  private static final Map<String, String> ADDRESSES = Map.of("UA", "198.51.100.11", "PL", "198.51.100.12", "US", "198.51.100.13", "CA", "198.51.100.14");
  @LocalServerPort
  int port;
  @Autowired
  SettingRepository settings;
  @Autowired
  SchemaService schema;
  @Autowired
  ShowcaseService showcase;
  @Autowired
  SettingsService siteSettings;
  @Autowired
  BillingService billing;
  @Autowired
  CatalogService catalogs;
  private final List<Long> made = new ArrayList<>();
  private int lastStatus;
  private JsonNode last;
  private String sessionId;
  @Before("@api")
  @After(value = "@api", order = 200)
  public void putBack() {
    schema.ensure();
    settings.deleteById(ShowcaseService.KEY);
    showcase.forget();
    ShowcaseService.fixNow(null);
  }
  /** Runs before `StripeHooks` takes the sandbox's key away: the accounts go, and their Stripe customers with them. */
  @After(value = "@stripe", order = 100)
  public void eraseMade() throws Exception {
    for (long id : made) send("DELETE", Routes.ADMIN_USERS + "?id=" + id, null, null, true, null);
    made.clear();
    GeoIp.fix(null);
  }
  // ---------------------------------------------------------------------------
  // The world
  // ---------------------------------------------------------------------------
  @Given("увімкнено тестовий режим оплати")
  public void paying() {
    siteSettings.setPaidMode(true);
  }
  @Given("власник нічого не змінював у вітрині")
  public void untouched() {
    settings.deleteById(ShowcaseService.KEY);
    showcase.forget();
  }
  @Given("^зараз (\\S+ \\S+) за Києвом$")
  public void now(String when) {
    ShowcaseService.fixNow(kyiv(when));
  }
  // ---------------------------------------------------------------------------
  // The owner
  // ---------------------------------------------------------------------------
  @Given("власник вибрав для місяця {string} і для року {string}")
  public void chose(String month, String year) throws Exception {
    owner(base(Map.of(Fields.MONTH, CHOICES.get(month), Fields.YEAR, CHOICES.get(year))));
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("власник вибирає для місяця {string} і для року {string}")
  public void chooses(String month, String year) throws Exception {
    chose(month, year);
  }
  @Given("власник вимикає для Family і місяць, і рік")
  public void bothOff() throws Exception {
    chose("вимкнено", "вимкнено");
  }
  @Given("власник пробує вимкнути план {string}")
  public void basicOff(String plan) throws Exception {
    owner(base(Map.of(MarketingFields.BASIC, false)));
  }
  @Given("адмінка відповідає, що Базовий план вимкнути не можна")
  public void basicRequired() {
    refused(400, "basic_required");
  }
  @Given("власник вибрав тему {string}")
  public void theme(String theme) throws Exception {
    // As in the admin panel: choosing Black Friday switches its ticker on.
    owner(base(Map.of(MarketingFields.THEME, THEMES.get(theme), Fields.TICKER, "black_friday".equals(THEMES.get(theme)))));
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("власник вибирає тему {string} і вимикає стрічку")
  public void themeWithoutTicker(String theme) throws Exception {
    owner(base(Map.of(MarketingFields.THEME, THEMES.get(theme), Fields.TICKER, false)));
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("власник вписав у стрічку відсоток {string}")
  public void ownPercent(String percent) throws Exception {
    writesPercent(percent);
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("власник вписує в стрічку відсоток {string}")
  public void writesPercent(String percent) throws Exception {
    ObjectNode body = base(Map.of());
    for (String audience : new String[] {Fields.SITE, MarketingFields.NEWCOMERS}) {
      ObjectNode base = (ObjectNode) body.get(MarketingFields.BASE).get(audience);
      if ("авто".equals(percent)) base.putNull(Fields.DISCOUNT_PERCENT);
      else base.put(Fields.DISCOUNT_PERCENT, Integer.parseInt(percent));
    }
    owner(body);
  }
  @Given("адмінка зберігає значення")
  public void kept() {
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("адмінка не приймає значення")
  public void notKept() {
    refused(400, "invalid_discount_percent");
  }
  @Given("^власник запланував акцію \"([^\"]+)\" з (\\S+ \\S+) до (\\S+ \\S+) за Києвом з темою \"([^\"]+)\" і пропозиціями \"([^\"]+)\" для місяця й року$")
  public void planned(String name, String from, String to, String theme, String offer) throws Exception {
    plans(name, from, to, THEMES.get(theme), CHOICES.get(offer));
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("^власник планує акцію з (\\S+ \\S+) до (\\S+ \\S+) за Києвом$")
  public void plans(String from, String to) throws Exception {
    plans("Нова акція", from, to, "black_friday", "promo");
  }
  @Given("^адмінка не приймає акцію: (.+)$")
  public void campaignRefused(String why) {
    if (why.startsWith("перетинається з «")) {
      refused(409, "campaign_overlap");
      assertEquals(why.substring("перетинається з «".length(), why.length() - 1), last.get(MarketingFields.CONFLICT).asText());
    } else refused(400, "invalid_campaign");
  }
  @Given("власник змінює звичайну вітрину на тему {string} з вимкненим роком")
  public void baseChanged(String theme) throws Exception {
    owner(base(Map.of(MarketingFields.THEME, THEMES.get(theme), Fields.YEAR, "off")));
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("власник достроково завершує акцію {string}")
  public void endsEarly(String name) throws Exception {
    String id = null;
    for (JsonNode campaign : admin().get(MarketingFields.CAMPAIGNS)) if (name.equals(campaign.get(Fields.NAME).asText())) id = campaign.get(Fields.ID).asText();
    assertNotNull(id, "the campaign is planned");
    send("POST", Routes.ADMIN_SHOWCASE + Routes.SHOWCASE_END, Map.of(Fields.ID, id), null, true, null);
    assertEquals(200, lastStatus, last.toString());
  }
  @Given("хтось без ключа адміна змінює тему на {string}")
  public void stranger(String theme) throws Exception {
    send("PUT", Routes.ADMIN_SHOWCASE, Map.of(MarketingFields.BASE, Map.of(MarketingFields.THEME, THEMES.get(theme))), null, false, null);
  }
  @Given("доступ заборонено")
  public void forbidden() {
    assertTrue(lastStatus == 401 || lastStatus == 403, "refused: " + lastStatus);
  }
  // ---------------------------------------------------------------------------
  // What holds
  // ---------------------------------------------------------------------------
  @Given("тема вітрини {string}")
  public void themeIs(String theme) throws Exception {
    assertEquals(THEMES.get(theme), admin().at("/" + MarketingFields.ACTIVE + "/" + MarketingFields.STOREFRONTS + "/" + MarketingFields.NEWCOMERS + "/" + MarketingFields.THEME).asText());
    if (siteSettings.paidModeOn() && billing.configured()) assertEquals(THEMES.get(theme), health().get(BillingFields.SITE_THEME).asText(), "the clients are told the same");
  }
  @Given("промо-стрічки немає")
  public void noTicker() throws Exception {
    assertFalse(admin().at("/" + Fields.TICKER + "/" + Fields.ENABLED).asBoolean());
    if (siteSettings.paidModeOn() && billing.configured()) assertFalse(health().at("/" + Fields.TICKER + "/" + Fields.ENABLED).asBoolean());
  }
  @Given("стрічка каже «знижки до {int}%»")
  public void tickerSays(int percent) throws Exception {
    JsonNode ticker = health().get(Fields.TICKER);
    assertTrue(ticker.get(Fields.ENABLED).asBoolean(), ticker.toString());
    assertEquals(percent, ticker.get(Fields.DISCOUNT_PERCENT).asInt());
  }
  @Given("для місяця діє пропозиція {string}")
  public void monthOffer(String offer) throws Exception {
    assertEquals(CHOICES.get(offer), admin().at("/" + MarketingFields.ACTIVE + "/" + MarketingFields.STOREFRONTS + "/" + MarketingFields.NEWCOMERS + "/" + Fields.MONTH).asText());
  }
  @Given("для року діє пропозиція {string}")
  public void yearOffer(String offer) throws Exception {
    assertEquals(CHOICES.get(offer), admin().at("/" + MarketingFields.ACTIVE + "/" + MarketingFields.STOREFRONTS + "/" + MarketingFields.NEWCOMERS + "/" + Fields.YEAR).asText());
  }
  @Given("батькам доступні плани {string} і {string}")
  public void plansOffered(String one, String two) throws Exception {
    assertEquals(List.of(one, two), planNames(plans(null)));
  }
  @Given("батькам доступний лише план {string}")
  public void onlyPlan(String name) throws Exception {
    JsonNode catalog = plans(null);
    JsonNode paid = paid(catalog);
    assertTrue(paid == null || paid.get(BillingFields.PRICES).isEmpty(), "Family has no period to be taken");
    assertTrue(planNames(catalog).contains(name));
  }
  @Given("{string} можна взяти помісячно зі знижкою {int}% на перший місяць")
  public void monthWith(String name, int percent) throws Exception {
    JsonNode paid = paid(plans(null));
    assertTrue(hasPeriod(paid, "month"));
    assertEquals(percent, paid.at("/" + BillingFields.INTRO + "/month/" + BillingFields.PERCENT).asInt());
  }
  @Given("{string} можна взяти на рік без знижки на старт")
  public void yearWithout(String name) throws Exception {
    JsonNode paid = paid(plans(null));
    assertTrue(hasPeriod(paid, "year"));
    assertTrue(paid.at("/" + BillingFields.INTRO + "/year").isMissingNode());
  }
  @Given("знижка на перший місяць {string}")
  public void firstMonth(String expected) throws Exception {
    start("month", expected);
  }
  @Given("знижка на перший рік {string}")
  public void firstYear(String expected) throws Exception {
    start("year", expected);
  }
  private void start(String period, String expected) throws Exception {
    JsonNode paid = paid(plans(null));
    if ("період недоступний".equals(expected)) {
      assertFalse(hasPeriod(paid, period), period + " is not offered");
      return;
    }
    assertTrue(hasPeriod(paid, period));
    JsonNode intro = paid.at("/" + BillingFields.INTRO + "/" + period);
    if ("немає".equals(expected)) assertTrue(intro.isMissingNode(), intro.toString());
    else assertEquals(Integer.parseInt(expected.replace("%", "")), intro.get(BillingFields.PERCENT).asInt());
  }
  @Given("^відвідувач із країни \"([A-Z]{2})\" дивиться ціни$")
  public void visitor(String country) throws Exception {
    GeoIp.fix(Map.of(ADDRESSES.get(country), country));
    last = plans(ADDRESSES.get(country));
    assertEquals(country, last.get(Fields.COUNTRY).asText());
  }
  @Given("рік показано з вигодою {int}%")
  public void yearSaves(int percent) {
    String region = last.get(BillingFields.REGION).asText();
    JsonNode paid = paid(last);
    long month = 0;
    long year = 0;
    for (JsonNode price : paid.get(BillingFields.PRICES)) {
      if (!region.equals(price.get(BillingFields.REGION).asText())) continue;
      if ("month".equals(price.get(Fields.PERIOD).asText())) month = price.get(Fields.AMOUNT).asLong();
      if ("year".equals(price.get(Fields.PERIOD).asText())) year = price.get(Fields.AMOUNT).asLong();
    }
    double off = paid.at("/" + BillingFields.INTRO + "/year/" + BillingFields.PERCENT).asDouble();
    assertEquals(percent, CatalogCoupons.yearSaving(year, month, off), region + ": a year of " + year + " against twelve months of " + month);
  }
  // ---------------------------------------------------------------------------
  // A new family pays
  // ---------------------------------------------------------------------------
  @Given("нова родина оформлює {string} помісячно")
  public void ordersMonthly(String plan) throws Exception {
    orders("month");
  }
  @Given("нова родина оформлює {string} на рік")
  public void ordersYearly(String plan) throws Exception {
    orders("year");
  }
  @Given("оформлення відхилено: цей період зараз недоступний")
  public void periodRefused() {
    refused(409, "period_unavailable");
  }
  @Given("у формі оплати Stripe діє знижка {int}% на перший рік")
  public void yearDiscount(int percent) throws Exception {
    Coupon coupon = sessionCoupon();
    assertEquals(percent, coupon.getPercentOff().intValue());
    assertEquals("once", coupon.getDuration());
  }
  @Given("у формі оплати Stripe діє знижка {int}% на перший місяць")
  public void monthDiscount(int percent) throws Exception {
    Coupon coupon = sessionCoupon();
    assertEquals(percent, coupon.getPercentOff().intValue());
    assertEquals("repeating", coupon.getDuration());
    assertEquals(1L, coupon.getDurationInMonths());
  }
  private void orders(String period) throws Exception {
    String email = "showcase-" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null, false, null);
    String token = in.get("token").asText();
    made.add(in.at("/user/id").asLong());
    String plan = paidId(CatalogProducts.paidPlanId(catalogs.catalog()));
    JsonNode answer = send("POST", Routes.BILLING_CHECKOUT, Map.of(Fields.PLAN, plan, Fields.PERIOD, period, Fields.CHILDREN, CHILDREN, Fields.LANG, UK), token, false, null);
    sessionId = answer.has(Fields.SESSION_ID) ? answer.get(Fields.SESSION_ID).asText() : null;
  }
  private Coupon sessionCoupon() throws Exception {
    assertEquals(200, lastStatus, last.toString());
    assertNotNull(sessionId);
    Session session = billing.client().v1().checkout().sessions().retrieve(sessionId, SessionRetrieveParams.builder().build());
    assertEquals(1, session.getDiscounts().size(), "one discount: the period's start coupon");
    String id = session.getDiscounts().get(0).getCoupon();
    assertNotNull(id);
    return billing.client().v1().coupons().retrieve(id);
  }
  // ---------------------------------------------------------------------------
  private static String paidId(String id) {
    assertNotNull(id, "the sandbox has the paid plan");
    return id;
  }
  private static LocalDateTime local(String when) {
    return LocalDateTime.parse(when, DAY_TIME);
  }
  private static java.time.Instant kyiv(String when) {
    return local(when).atZone(KYIV).toInstant();
  }
  private void plans(String name, String from, String to, String theme, String offer) throws Exception {
    ArrayNode campaigns = Json.array();
    for (JsonNode campaign : admin().get(MarketingFields.CAMPAIGNS)) campaigns.add(campaign);
    ObjectNode added = Json.object();
    added.put(Fields.NAME, name);
    added.put(MarketingFields.STARTS_AT, Json.iso(kyiv(from)));
    added.put(MarketingFields.ENDS_AT, Json.iso(kyiv(to)));
    added.put(MarketingFields.THEME, theme);
    added.put(Fields.MONTH, offer);
    added.put(Fields.YEAR, offer);
    campaigns.add(added);
    ObjectNode body = Json.object();
    body.set(MarketingFields.CAMPAIGNS, campaigns);
    owner(body);
  }
  /** The base as kept, with `changes` over the site's storefront and the one of accounts with no paid plan. */
  private ObjectNode base(Map<String, Object> changes) throws Exception {
    ObjectNode base = ((ObjectNode) admin().get(MarketingFields.BASE)).deepCopy();
    for (String audience : new String[] {Fields.SITE, MarketingFields.NEWCOMERS}) {
      ObjectNode storefront = (ObjectNode) base.get(audience);
      for (Map.Entry<String, Object> change : changes.entrySet()) storefront.set(change.getKey(), Json.MAPPER.valueToTree(change.getValue()));
    }
    ObjectNode body = Json.object();
    body.set(MarketingFields.BASE, base);
    return body;
  }
  private void owner(Object body) throws Exception {
    send("PUT", Routes.ADMIN_SHOWCASE, body, null, true, null);
  }
  private JsonNode admin() throws Exception {
    JsonNode view = send("GET", Routes.ADMIN_SHOWCASE, null, null, true, null);
    assertEquals(200, lastStatus, view.toString());
    return view;
  }
  private JsonNode health() throws Exception {
    return send("GET", Routes.HEALTH, null, null, false, null).get(Fields.FEATURES);
  }
  private JsonNode plans(String address) throws Exception {
    JsonNode catalog = send("GET", Routes.BILLING_PLANS, null, null, false, address);
    assertEquals(200, lastStatus, catalog.toString());
    return catalog;
  }
  private static JsonNode paid(JsonNode catalog) {
    for (JsonNode plan : catalog.get(Fields.PLANS)) if ("family".equals(plan.path(Fields.TIER).asText())) return plan;
    return null;
  }
  private static boolean hasPeriod(JsonNode plan, String period) {
    if (plan == null) return false;
    for (JsonNode price : plan.get(BillingFields.PRICES)) if (period.equals(price.get(Fields.PERIOD).asText())) return true;
    return false;
  }
  private static List<String> planNames(JsonNode catalog) {
    List<String> names = new ArrayList<>();
    for (JsonNode plan : catalog.get(Fields.PLANS)) names.add(plan.at("/" + Fields.NAME + "/" + UK).asText());
    return names;
  }
  private void refused(int status, String code) {
    assertEquals(status, lastStatus, last.toString());
    assertEquals(code, last.get(Fields.ERROR).asText());
  }
  private JsonNode send(String method, String path, Object body, String token, boolean asOwner, String address) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)));
    if (body != null) request.header("Content-Type", "application/json");
    if (token != null) request.header("Authorization", "Bearer " + token);
    if (asOwner) request.header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY);
    if (address != null) request.header(Headers.FORWARDED_FOR, address);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    lastStatus = res.statusCode();
    last = res.body().isEmpty() ? Json.object() : Json.parse(res.body());
    return last;
  }
}
