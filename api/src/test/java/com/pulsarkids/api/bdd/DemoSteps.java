package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Auth;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.mail.service.EngagementService;
import com.pulsarkids.api.mail.service.LockedGamesLetter;
import com.pulsarkids.api.mail.service.MailOutbox;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.PlanTier;
import com.pulsarkids.api.service.DemoService;
import com.pulsarkids.api.web.Routes;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

/** The steps of docs/specs/features/email-demo-access.feature: a demo begun by the address alone, against the real API. */
public class DemoSteps {
  private static final String MAIL_SENDING = "MAIL_SENDING";

  @LocalServerPort
  int port;

  @Autowired
  JdbcTemplate db;

  @Autowired
  DemoService demos;

  @Autowired
  MailOutbox outbox;

  @Autowired
  EngagementService engagement;

  @Autowired
  LockedGamesLetter lockedGames;

  private LegalWorld world;
  private String sendingBefore;
  private final List<String> emails = new ArrayList<>();
  private JsonNode answer;
  private String email;
  private int parent;

  @Before("@api")
  public void begin() throws Exception {
    world = null;
    emails.clear();
  }

  private LegalWorld world() throws Exception {
    if (world == null) {
      world = new LegalWorld(db, port);
      sendingBefore = Env.get(MAIL_SENDING);
      Env.set(MAIL_SENDING, "on");
      demos.forgetCounts();
    }
    return world;
  }

  @After("@api")
  public void end() {
    if (world == null) return;
    for (String each : emails) db.update("DELETE FROM wk_parents WHERE email = ?", each);
    world.close();
    Env.set(MAIL_SENDING, sendingBefore);
    demos.forgetCounts();
  }

  private JsonNode start(String address, String lang) throws Exception {
    db.update("DELETE FROM wk_parents WHERE email = ?", address);
    emails.add(address);
    answer = world().send("POST", Routes.DEMO_START, Map.of(Fields.EMAIL, address, Fields.LANG, lang), null);
    email = address;
    if (answer.has(Fields.TOKEN)) parent = answer.at("/user/id").asInt();
    return answer;
  }

  private static String fresh() {
    return "demo-" + UUID.randomUUID() + "@example.com";
  }

  private Timestamp confirmedAt() {
    return db.queryForObject("SELECT confirmed_at FROM wk_parents WHERE id = ?", Timestamp.class, parent);
  }

  @When("відвідувач починає демо з адресою {string} мовою {string}")
  public void startsWith(String address, String lang) throws Exception {
    start(address, lang);
    assertEquals(200, world.status, answer.toString());
  }

  @Given("відвідувач почав демо")
  public void started() throws Exception {
    startsWith(fresh(), "uk");
  }

  @Then("створюється непідтверджений акаунт батьків")
  public void unconfirmed() {
    assertNull(confirmedAt());
  }

  @Then("в ньому одна дитина на ім'я {string}")
  public void oneChild(String name) {
    assertEquals(List.of(name), db.queryForList("SELECT name FROM wk_children WHERE parent_id = ?", String.class, parent));
  }

  @Then("відповідь дає сесію батьків і сесію дитини")
  public void sessions() {
    Auth.User grown = Auth.verify(answer.get(Fields.TOKEN).asText());
    Auth.User child = Auth.verify(answer.get(Fields.CHILD_TOKEN).asText());
    assertNotNull(grown);
    assertNotNull(child);
    assertEquals(parent, grown.id());
    assertNull(grown.childId());
    assertEquals(answer.get(Fields.CHILD_ID).asText(), child.childId());
  }

  @Given("є підтверджений акаунт батьків")
  public void confirmedAccount() throws Exception {
    parent = world().family("confirmed", PlanTier.FREE, "uk");
    email = world.emailOf(parent);
  }

  @When("хтось починає демо з адресою цього акаунта")
  public void startsWithThatAddress() throws Exception {
    answer = world().send("POST", Routes.DEMO_START, Map.of(Fields.EMAIL, email, Fields.LANG, "uk"), null);
  }

  @Given("демо почали з адресою {string}")
  public void begunWith(String address) throws Exception {
    startsWith(address, "uk");
  }

  @When("хтось знову починає демо з адресою {string}")
  public void startsAgain(String address) throws Exception {
    answer = world().send("POST", Routes.DEMO_START, Map.of(Fields.EMAIL, address, Fields.LANG, "uk"), null);
  }

  @Then("демо не створюється, а відповідь — {string}")
  public void refused(String code) {
    assertEquals(409, world.status, answer.toString());
    assertEquals(code, answer.get(Fields.ERROR).asText());
    assertFalse(answer.has(Fields.TOKEN));
    assertEquals(1, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE lower(email) = lower(?)", Integer.class, email));
  }

  @When("з однієї мережевої адреси починають демо {int} разів за годину")
  public void manyTimes(int times) throws Exception {
    for (int i = 0; i < times; i++) start(fresh(), "uk");
  }

  @Then("одинадцята спроба відхиляється з відповіддю {string}")
  public void eleventhRefused(String code) {
    assertEquals(429, world.status, answer.toString());
    assertEquals(code, answer.get(Fields.ERROR).asText());
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE email = ?", Integer.class, email));
  }

  @Then("план акаунта — Безкоштовний")
  public void freePlan() {
    // Every plan but the free one is a subscription in Stripe; a demo never has a customer there.
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE id = ? AND (stripe_customer_test IS NOT NULL OR stripe_customer_live IS NOT NULL)", Integer.class, parent));
  }

  @Then("на цю адресу йде один лист {string}")
  public void oneLetter(String template) {
    List<JsonNode> got = world.to(parent);
    assertEquals(1, got.size(), got.toString());
    assertEquals(template, got.get(0).at("/template/id").asText());
    assertTrue(got.get(0).at("/template/variables").toString().contains("/parent"), got.get(0).toString());
  }

  @Then("інших листів — залучення, звіту, новин — непідтверджена адреса не отримує")
  public void noOtherLetters() {
    Instant later = Instant.now().plus(Duration.ofDays(2));
    engagement.pass(later);
    lockedGames.pass(later);
    world.deliver(outbox);
    assertEquals(1, world.to(parent).size());
  }

  @When("демо-батьки починають оплату плану")
  public void pays() throws Exception {
    answer = world.send("POST", Routes.BILLING_CHECKOUT, Map.of(Fields.PLAN, "family", Fields.PERIOD, "year", Fields.CHILDREN, 1), answer.get(Fields.TOKEN).asText());
  }

  @Then("оплата не починається, а відповідь — {string}")
  public void notPaid(String code) {
    assertEquals(403, world.status, answer.toString());
    assertEquals(code, answer.get(Fields.ERROR).asText());
  }

  @When("демо-батьки входять зі своєю адресою")
  public void signsIn() throws Exception {
    answer = world.send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email), null);
    assertEquals(200, world.status, answer.toString());
  }

  @Then("акаунт підтверджено і вхід рахується як реєстрація")
  public void confirmedNow() {
    assertNotNull(confirmedAt());
    assertTrue(answer.get(Fields.CREATED).asBoolean(), answer.toString());
    assertEquals(parent, answer.at("/user/id").asInt());
  }

  @Then("дитина {string} лишається в акаунті")
  public void childStays(String name) {
    oneChild(name);
  }

  @Given("відвідувач почав демо {int} день тому і більше не заходив")
  public void startedLongAgo(int days) throws Exception {
    started();
    ago(days);
  }

  @Given("є підтверджений акаунт батьків, у який не заходили {int} день")
  public void confirmedUnused(int days) throws Exception {
    confirmedAccount();
    ago(days);
  }

  private void ago(int days) {
    Timestamp at = Timestamp.from(Instant.now().minus(Duration.ofDays(days)));
    db.update("UPDATE wk_parents SET created_at = ?, last_seen_at = ? WHERE id = ?", at, at, parent);
  }

  @When("минає щогодинна перевірка")
  public void sweep() {
    demos.sweep(Instant.now());
  }

  @Then("акаунт, демо-дитина і прогрес видаляються")
  public void gone() {
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE id = ?", Integer.class, parent));
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_children WHERE parent_id = ?", Integer.class, parent));
  }

  @Then("акаунт лишається")
  public void stays() {
    assertEquals(1, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE id = ?", Integer.class, parent));
  }
}
