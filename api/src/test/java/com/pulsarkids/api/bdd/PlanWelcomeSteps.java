package com.pulsarkids.api.bdd;

import com.pulsarkids.api.core.billing.CatalogProducts;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.service.brevo.BrevoLetters;
import com.pulsarkids.api.model.billing.PlanChosen;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.support.StubLetters;
import com.stripe.model.Subscription;
import com.stripe.net.ApiResource;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * The steps of docs/specs/features/plan-welcome-letter.feature: Stripe's subscription events as
 * `StripeEventsService.chosen` reads them, with a catalogue of two plans; the greeting goes to Brevo's automation
 * (`StubLetters`).
 */
public class PlanWelcomeSteps {
  private static final String BASIC = "pulsar_basic";
  private static final String FAMILY = "pulsar_family";
  /** «Сімейний» with its lines as the live catalogue writes them: marks of rights and holes for the plan's numbers. */
  private static final String MARKED = "pulsar_family_marked";
  private static final Map<String, String> PLAN = Map.of("«Базовий»", BASIC, "«Сімейний»", FAMILY);
  /** The two plans as the catalogue has them: names and the lines of their cards in three languages. */
  private static final Catalog.View VIEW = Catalog.build(
      List.of(
          new Catalog.Product(BASIC, "Basic", true, Map.ofEntries(Map.entry("app", "pulsar-kids"), Map.entry("kind", "paid"), Map.entry("tier", "basic"),
              Map.entry("name_uk", "Базовий"), Map.entry("name_en", "Basic"), Map.entry("name_pl", "Podstawowy"),
              Map.entry("feature_1_uk", "Більше ігор, ніж у безкоштовному плані|Без реклами"), Map.entry("feature_1_en", "More games than the free plan|No ads"),
              Map.entry("feature_1_pl", "Więcej gier niż w planie darmowym|Bez reklam")), List.of()),
          new Catalog.Product(FAMILY, "Family", true, Map.ofEntries(Map.entry("app", "pulsar-kids"), Map.entry("kind", "paid"), Map.entry("tier", "family"),
              Map.entry("children_included", "3"), Map.entry("name_uk", "Сімейний"), Map.entry("name_en", "Family"), Map.entry("name_pl", "Rodzinny"),
              Map.entry("feature_1_uk", "Усі ігри в усіх галактиках|До 3 дітей"), Map.entry("feature_1_en", "Every game in every galaxy|Up to 3 children"),
              Map.entry("feature_1_pl", "Wszystkie gry we wszystkich galaktykach|Do 3 dzieci")), List.of()),
          new Catalog.Product(MARKED, "Family", true, Map.ofEntries(Map.entry("app", "pulsar-kids"), Map.entry("kind", "paid"), Map.entry("tier", "family"),
              Map.entry("name_uk", "Сімейний"), Map.entry("name_en", "Family"), Map.entry("name_pl", "Rodzinny"),
              Map.entry("feature_1_pl", "{if_time}Czas gry ustawiasz Ty: bez dziennego limitu planu|{if_minutes}{minutes} dziennie: stały limit|{kids} w planie: można dodać więcej"),
              Map.entry("feature_2_pl", "{open_games}: {topics} — matematyka, język|{if_nothing}Obietnica|{keep}Jakościowe nagranie głosowe")), List.of())),
      List.of(
          new Catalog.Price("price_basic_ua", BASIC, "uah", "month", 4900, true, Map.of("region", "UA", "countries", "UA"), "inclusive"),
          new Catalog.Price("price_family_ua", FAMILY, "uah", "year", 69900, true, Map.of("region", "UA", "countries", "UA"), "inclusive"),
          new Catalog.Price("price_marked_ua", MARKED, "uah", "year", 69900, true, Map.of("region", "UA", "countries", "UA"), "inclusive")));

  @Autowired
  private JdbcTemplate db;
  @Autowired
  private ApplicationEventPublisher events;
  @Autowired
  private com.pulsarkids.api.service.plans.PlansService plans;
  @LocalServerPort
  private int port;

  private LegalWorld world;
  private final Map<String, Integer> families = new HashMap<>();
  private final Map<String, String> langs = new HashMap<>();

  @Before("@api")
  public void begin() {
    StubLetters.clear();
  }

  @After("@api")
  public void end() {
    if (world != null) world.close();
    world = null;
    families.clear();
    langs.clear();
  }

  @Given("родина {string} з мовою {string}")
  public void family(String name, String lang) throws Exception {
    if (world == null) world = new LegalWorld(db, port);
    int id = world.family(name, PlanTier.FREE, lang);
    db.update("UPDATE wk_parents SET time_zone = 'Europe/Kyiv' WHERE id = ?", id);
    families.put(name, id);
    langs.put(name, lang);
  }

  /** A subscription as Stripe's webhook sends it: of the family, in this status, with this plan and so many children. */
  private Subscription subscription(String family, String status, String product, int quantity, Long trialEnd) {
    String price = product.equals(BASIC) ? "price_basic_ua" : product.equals(MARKED) ? "price_marked_ua" : "price_family_ua";
    String json = "{\"id\":\"sub_" + family + "\",\"object\":\"subscription\",\"customer\":\"cus_1\",\"status\":\"" + status + "\",\"livemode\":false,"
        + (trialEnd == null ? "" : "\"trial_end\":" + trialEnd + ",") + "\"metadata\":{\"parent_id\":\"" + families.get(family) + "\"},"
        + "\"items\":{\"object\":\"list\",\"data\":[{\"id\":\"si_1\",\"object\":\"subscription_item\",\"quantity\":" + quantity + ","
        + "\"price\":{\"id\":\"" + price + "\",\"object\":\"price\",\"product\":\"" + product + "\",\"unit_amount\":4900,\"recurring\":{\"interval\":\"month\"}}}]}}";
    return ApiResource.GSON.fromJson(json, Subscription.class);
  }

  /** Stripe's `previous_attributes` of an update: the items as they were. */
  private static Map<String, Object> itemsBefore(String product, int quantity) {
    return Map.of("items", Map.of("data", List.of(Map.of("quantity", quantity, "price", Map.of("product", product)))));
  }

  /** The Stripe customer this database keeps for every family of these scenarios. */
  private static final String OUR_CUSTOMER = "cus_1";

  /** What the webhook does with the event (`StripeWebhookController.greet`). */
  private void told(Subscription subscription, Map<String, Object> previous, boolean created) {
    PlanChosen chosen = PlanOf.chosenIn(subscription, previous, created, VIEW, (parent) -> OUR_CUSTOMER);
    if (chosen != null) events.publishEvent(chosen);
  }

  @When("Stripe повідомляє, що родина {string} почала «Сімейний» у клієнта, якого ця база не знає")
  public void foreign(String family) {
    Subscription subscription = subscription(family, "active", FAMILY, 1, null);
    subscription.setCustomer("cus_other_database");
    told(subscription, null, true);
  }

  @When("Stripe повідомляє, що підписка родини {string} на «Сімейний» перейшла в новий період")
  public void newPeriod(String family) {
    Map<String, Object> previous = Map.of("items", Map.of("data", List.of(Map.of("id", "si_1", "current_period_end", 1765000000L))), "current_period_end", 1765000000L);
    told(subscription(family, "active", FAMILY, 1, null), previous, false);
  }

  @When("Stripe ще раз повідомляє, що родина {string} почала «Базовий» без пробного періоду")
  public void basicAgain(String family) {
    basic(family);
  }

  @When("Stripe повідомляє, що родина {string} почала «Сімейний» з пробним періодом до {string}")
  public void trial(String family, String day) {
    long end = LocalDate.parse(day).atTime(12, 0).atZone(ZoneId.of("Europe/Kyiv")).toEpochSecond();
    told(subscription(family, "trialing", FAMILY, 1, end), null, true);
  }

  @When("Stripe повідомляє, що родина {string} почала «Базовий» без пробного періоду")
  public void basic(String family) {
    told(subscription(family, "active", BASIC, 1, null), null, true);
  }

  @When("Stripe повідомляє, що родина {string} почала «Сімейний» з мітками в рядках")
  public void marked(String family) {
    told(subscription(family, "active", MARKED, 1, null), null, true);
  }

  @When("Stripe повідомляє, що підписка родини {string} перейшла з «Базового» на «Сімейний»")
  public void up(String family) {
    told(subscription(family, "active", FAMILY, 1, null), itemsBefore(BASIC, 1), false);
  }

  @When("Stripe повідомляє, що в підписці родини {string} на «Сімейний» стало більше дітей")
  public void moreChildren(String family) {
    told(subscription(family, "active", FAMILY, 2, null), itemsBefore(FAMILY, 1), false);
  }

  @When("Stripe повідомляє, що родина {string} почала «Сімейний», але оплата ще не пройшла")
  public void incomplete(String family) {
    told(subscription(family, "incomplete", FAMILY, 1, null), null, true);
  }

  @When("Stripe повідомляє, що перша оплата родини {string} пройшла")
  public void paid(String family) {
    told(subscription(family, "active", FAMILY, 1, null), Map.of("status", "incomplete"), false);
  }

  private BrevoLetters.Letter only(String family) {
    List<BrevoLetters.Letter> got = StubLetters.to(world.emailOf(families.get(family)));
    assertEquals(1, got.size(), got.toString());
    return got.get(0);
  }

  private BrevoLetters.Letter letter;

  @Then("сценарій Brevo {string} отримує для родини {string} лист {string}")
  public void handed(String automation, String family, String template) {
    letter = only(family);
    assertEquals(automation, letter.template().getList().getTitle());
    assertEquals(template, letter.template().getBrevoName());
    assertEquals(MailTemplate.PLAN_WELCOME, letter.template());
    assertTrue(letter.variables().get("CABINET_URL").contains("/parents/parent"), letter.toString());
  }

  @Then("тема листа — {string}")
  public void subject(String subject) {
    assertEquals(subject, letter.subject());
  }

  @Then("лист перелічує рядки плану {word} з каталогу Stripe мовою {string}")
  public void features(String plan, String lang) {
    List<String> lines = CatalogProducts.features(VIEW, PLAN.get(plan), com.pulsarkids.api.model.Wire.of(com.pulsarkids.api.model.Lang.class, lang));
    assertEquals(2, lines.size(), lines.toString());
    assertEquals(String.join("\n", lines), letter.variables().get("FEATURES"));
    assertTrue(letter.variables().get("TITLE").contains(CatalogProducts.planName(VIEW, PLAN.get(plan), com.pulsarkids.api.model.Wire.of(com.pulsarkids.api.model.Lang.class, lang))), letter.toString());
  }

  private List<String> lines() {
    return List.of(letter.variables().get("FEATURES").split("\n"));
  }

  @Then("у листі немає жодної мітки чи місця для числа")
  public void noMarks() {
    assertTrue(!letter.variables().get("FEATURES").contains("{") && !letter.text().contains("{"), letter.toString());
  }

  @Then("лист каже рядок {string}")
  public void says(String line) {
    assertTrue(lines().contains(line), lines().toString());
  }

  @Then("лист не каже рядка про сталий денний ліміт")
  public void noFixedLimit() {
    assertTrue(lines().stream().noneMatch((line) -> line.contains("stały limit")), lines().toString());
  }

  @Then("лист каже, скільки дітей у плані «Сімейний»")
  public void children() {
    int included = plans.of(PlanTier.FAMILY).childrenIncluded();
    assertTrue(lines().stream().anyMatch((line) -> line.startsWith(included + " dzie") && line.endsWith("w planie: można dodać więcej")), lines().toString());
    assertTrue(lines().stream().anyMatch((line) -> line.matches("(Wszystkie )?\\d+ gi?e?r[ya]?( z \\d+)?: \\d+ temat\\S* — matematyka, język")), lines().toString());
  }

  @Then("лист каже, що пробний період триває до {string}")
  public void trialUntil(String day) {
    assertTrue(letter.variables().get("TRIAL").contains(day), letter.toString());
  }

  @Then("лист нічого не каже про пробний період")
  public void noTrial() {
    assertEquals("", letter.variables().get("TRIAL"), letter.toString());
  }

  @Then("родина {string} листів сценарію Brevo не отримує")
  public void none(String family) {
    assertEquals(List.of(), StubLetters.to(world.emailOf(families.get(family))));
  }
}
