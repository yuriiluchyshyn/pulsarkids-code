package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Vars;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.web.Headers;
import com.pulsarkids.api.web.Routes;
import com.stripe.net.Webhook;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of docs/specs/features/billing-notices.feature (@api): Stripe's events come signed to the webhook, as
 * Stripe sends them, and the letters are read where the owner reads them — the admin panel's «Пошта» (every letter
 * is in its journal, sent or not).
 */
public class BillingNoticeSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  /** The sandbox's webhook secret of the tests (the same as ApiTest's). */
  private static final String WEBHOOK_SECRET = "whsec_test_secret";
  private static final String OWNER = "owner@example.com";
  /** 1 January 2030, 00:00 UTC — the day the specification names. */
  private static final long JANUARY_2030 = 1_893_456_000L;
  private static final Map<String, String> LANGS = Map.of("польською", "pl", "українською", "uk", "англійською", "en");
  private static final Map<String, String> CURRENCIES = Map.of("zł", "pln", "₴", "uah", "$", "usd");

  @LocalServerPort
  int port;

  private String family;
  private String lang;
  /** What tells this scenario's letter to the owner from the others in the owner's mailbox. */
  private String marker;

  @Before
  public void signedByStripe() {
    Env.set(Vars.STRIPE_WEBHOOK_SECRET, WEBHOOK_SECRET);
    Env.set(Vars.FEEDBACK_TO, OWNER);
  }

  @Given("родина {string} платить {word}")
  public void familyPaysIn(String email, String language) {
    family = email;
    lang = LANGS.get(language);
  }

  @Given("родина {string} має пробний період, який вона скасувала")
  public void familyCancelledTrial(String email) {
    family = email;
    lang = "en";
  }

  @When("^Stripe повідомляє, що поновлення на ([\\d,]+) (\\S+) не оплачено, а наступна спроба буде 1 січня 2030$")
  public void renewalFailed(String amount, String currency) throws Exception {
    event("invoice.payment_failed", invoice(minor(amount), CURRENCIES.get(currency), "subscription_cycle", JANUARY_2030), null);
  }

  @When("^Stripe повідомляє, що поновлення на ([\\d,]+) (\\S+) не оплачено і спроб більше не буде$")
  public void renewalFailedForGood(String amount, String currency) throws Exception {
    event("invoice.payment_failed", invoice(minor(amount), CURRENCIES.get(currency), "subscription_cycle", null), null);
  }

  @When("Stripe двічі надсилає ту саму подію про неоплачене поновлення")
  public void sameEventTwice() throws Exception {
    String id = "evt_twice_" + System.nanoTime();
    String object = invoice(12999, "pln", "subscription_cycle", JANUARY_2030);
    event("invoice.payment_failed", object, id);
    event("invoice.payment_failed", object, id);
  }

  @When("Stripe повідомляє, що перша оплата підписки не пройшла")
  public void firstPaymentFailed() throws Exception {
    event("invoice.payment_failed", invoice(12999, "pln", "subscription_create", JANUARY_2030), null);
  }

  @When("^Stripe повідомляє, що банк просить підтвердити поновлення на ([\\d,]+) (\\S+)$")
  public void actionRequired(String amount, String currency) throws Exception {
    event("invoice.payment_action_required", invoice(minor(amount), CURRENCIES.get(currency), "subscription_cycle", null), null);
  }

  @When("Stripe нагадує, що пробний період скоро закінчиться")
  public void trialEnding() throws Exception {
    String subscription = "{'id':'sub_bdd_trial','object':'subscription','customer':'cus_bdd','status':'trialing','trial_end':" + JANUARY_2030
        + ",'cancel_at_period_end':true,'metadata':{'parent_id':'1','lang':'" + lang + "'},'items':{'object':'list','data':[]}}";
    event("customer.subscription.trial_will_end", quoted(subscription), null);
  }

  @When("^Stripe повідомляє, що родині \"([^\"]+)\" повернуто ([\\d,]+) (\\S+)$")
  public void refunded(String email, String amount, String currency) throws Exception {
    marker = email;
    long minor = minor(amount);
    String charge = "{'id':'ch_bdd_refund','object':'charge','amount':" + minor + ",'amount_refunded':" + minor + ",'currency':'" + CURRENCIES.get(currency)
        + "','payment_intent':'pi_bdd_refund','billing_details':{'email':'" + email + "'}}";
    event("charge.refunded", quoted(charge), null);
  }

  @When("^Stripe повідомляє, що банк родини оскаржив платіж на ([\\d,]+) (\\S+)$")
  public void disputed(String amount, String currency) throws Exception {
    marker = "pi_bdd_dispute_" + System.nanoTime();
    String dispute = "{'id':'dp_bdd','object':'dispute','amount':" + minor(amount) + ",'currency':'" + CURRENCIES.get(currency)
        + "','reason':'fraudulent','payment_intent':'" + marker + "','evidence_details':{'due_by':" + JANUARY_2030 + "}}";
    event("charge.dispute.created", quoted(dispute), null);
  }

  @Then("родина отримує лист {string}")
  public void familyGetsLetter(String subject) throws Exception {
    assertTrue(letters(family).stream().anyMatch((letter) -> subject.equals(letter.get(MailFields.SUBJECT).asText())), "no letter «" + subject + "» to " + family);
  }

  @Then("родина отримує рівно {int} лист {string}")
  public void familyGetsLetters(int count, String subject) throws Exception {
    assertEquals(count, letters(family).stream().filter((letter) -> subject.equals(letter.get(MailFields.SUBJECT).asText())).count());
  }

  @Then("родина не отримує листів")
  public void familyGetsNothing() throws Exception {
    assertEquals(List.of(), letters(family));
  }

  @Then("у листі є {string}")
  public void letterSays(String words) throws Exception {
    List<JsonNode> got = letters(family);
    assertTrue(!got.isEmpty() && got.get(got.size() - 1).get(MailFields.TEXT).asText().contains(words), "the letter to " + family + " does not say «" + words + "»");
  }

  @Then("у листі є посилання на кабінет {string}")
  public void letterLinksTo(String path) throws Exception {
    letterSays(path);
  }

  @Then("власник отримує лист {string}")
  public void ownerGetsLetter(String subject) throws Exception {
    assertTrue(ownerLetters().stream().anyMatch((letter) -> subject.equals(letter.get(MailFields.SUBJECT).asText())), "no letter «" + subject + "» to the owner");
  }

  @Then("у листі власнику є {string}")
  public void ownerLetterSays(String words) throws Exception {
    assertTrue(ownerLetters().stream().anyMatch((letter) -> letter.get(MailFields.TEXT).asText().contains(words)), "no letter to the owner says «" + words + "»");
  }

  // ---------------------------------------------------------------------------

  /** An invoice of a subscription of the family, in the language they paid in; `next` — Stripe's next attempt, or none. */
  private String invoice(long amount, String currency, String reason, Long next) {
    return quoted("{'id':'in_bdd_" + System.nanoTime() + "','object':'invoice','amount_due':" + amount + ",'currency':'" + currency + "','customer':'cus_bdd','customer_email':'" + family
        + "','billing_reason':'" + reason + "','hosted_invoice_url':'https://invoice.stripe.com/i/bdd'" + (next == null ? "" : ",'next_payment_attempt':" + next)
        + ",'parent':{'type':'subscription_details','subscription_details':{'subscription':'sub_bdd','metadata':{'lang':'" + lang + "'}}}}");
  }

  /** The letters of the owner that belong to this scenario. */
  private List<JsonNode> ownerLetters() throws Exception {
    List<JsonNode> mine = new ArrayList<>();
    for (JsonNode letter : letters(OWNER)) if (letter.get(MailFields.TEXT).asText().contains(marker)) mine.add(letter);
    return mine;
  }

  /** Every letter the journal has to an address, oldest first. */
  private List<JsonNode> letters(String address) throws Exception {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + MailRoutes.ADMIN_MAIL + "?" + MailFields.ADDRESS + "=" + URLEncoder.encode(address, StandardCharsets.UTF_8)))
        .header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY).GET().build();
    JsonNode body = Json.parse(HTTP.send(request, HttpResponse.BodyHandlers.ofString()).body());
    List<JsonNode> out = new ArrayList<>();
    for (JsonNode letter : body.path(MailFields.LETTERS_OF)) out.add(letter);
    return out;
  }

  /** An event as Stripe sends it, signed with the webhook's secret; `id` — the same one to send it again. */
  private void event(String type, String object, String id) throws Exception {
    String payload = "{\"id\":\"" + (id == null ? "evt_bdd_" + System.nanoTime() : id) + "\",\"object\":\"event\",\"api_version\":\"" + com.stripe.Stripe.API_VERSION
        + "\",\"type\":\"" + type + "\",\"data\":{\"object\":" + object + "}}";
    long at = System.currentTimeMillis() / 1000;
    String signature = "t=" + at + ",v1=" + Webhook.Util.computeHmacSha256(WEBHOOK_SECRET, at + "." + payload);
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + Routes.BILLING_WEBHOOK))
        .header(Headers.STRIPE_SIGNATURE, signature).header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString(payload)).build();
    HttpResponse<String> res = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
    assertEquals(200, res.statusCode(), "Stripe's event " + type + " not taken: " + res.body());
  }

  private static long minor(String amount) {
    return Math.round(Double.parseDouble(amount.replace(',', '.')) * 100);
  }

  private static String quoted(String text) {
    return text.replace('\'', '"');
  }
}
