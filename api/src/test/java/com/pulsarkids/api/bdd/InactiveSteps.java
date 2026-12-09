package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.service.programmes.InactiveService;
import com.pulsarkids.api.mail.service.inbox.MailInbox;
import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.support.StubPerks;
import com.pulsarkids.api.http.Routes;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

/** The steps of docs/specs/features/inactive-accounts.feature: the family's last visit is moved back, the clock is today's. */
public class InactiveSteps {
  @LocalServerPort
  int port;

  @Autowired
  private com.pulsarkids.api.mail.service.subscriptions.MailSwitches switches;

  @Autowired
  private com.pulsarkids.api.data.account.ParentRepository switchParents;

  @Autowired
  JdbcTemplate db;

  @Autowired
  InactiveService inactive;

  @Autowired
  MailOutbox outbox;

  @Autowired
  MailInbox inbox;

  private LegalWorld world;
  private int family;
  private Instant now = Instant.now();

  private void begin(int months) throws Exception {
    world = new LegalWorld(db, port);
    inactive.switchTo(true, now);
    family = world.family("quiet", PlanTier.FREE, "uk");
    seen(months);
  }

  private void seen(int months) {
    Timestamp at = Timestamp.from(now.atZone(ZoneOffset.UTC).minusMonths(months).minusDays(1).toInstant());
    db.update("UPDATE wk_parents SET created_at = ?, last_seen_at = ? WHERE id = ?", at, at, family);
  }

  private void pass() {
    inactive.pass(now);
    world.deliver(outbox);
    inactive.pass(now);
  }

  private void told(int days) {
    Timestamp at = Timestamp.from(now.minus(Duration.ofDays(days)).minusSeconds(60));
    db.update("UPDATE wk_mail_outbox SET created_at = ?, sent_at = ? WHERE parent_id = ?", at, at, family);
    db.update("UPDATE wk_mail_log SET created_at = ? WHERE parent_id = ?", at, family);
  }

  private boolean there() {
    return db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE id = ?", Integer.class, family) == 1;
  }

  @After("@api")
  public void end() {
    if (world != null) world.close();
  }

  @Given("родина востаннє відкривала Pulsar Kids {int} місяців тому")
  public void last(int months) throws Exception {
    begin(months);
  }

  @Then("лист-попередження не йде")
  public void none() {
    pass();
    assertEquals(0, world.to(family).size());
  }

  @Then("лист-попередження йде раз")
  public void once() {
    pass();
    pass();
    assertEquals(1, world.to(family).size());
  }

  @Given("родина відписалась від усіх розсилок і не заходила 23 місяці")
  public void unsubscribed() throws Exception {
    begin(23);
    com.pulsarkids.api.support.StubSwitches.set(switches, switchParents, family, Map.of(com.pulsarkids.api.mail.model.MailSwitch.DIGEST, false, com.pulsarkids.api.mail.model.MailSwitch.NEWS, false, com.pulsarkids.api.mail.model.MailSwitch.OFFERS, false, com.pulsarkids.api.mail.model.MailSwitch.LOCKED_GAMES, false));
  }

  @Then("лист-попередження йде, а рекламних слів у ньому немає")
  public void service() {
    pass();
    JsonNode letter = world.to(family).get(0);
    assertEquals("INACTIVE-account-deletion", letter.at("/template/id").asText(), letter.toString());
    assertEquals("uk", letter.at("/template/variables/LANG").asText(), letter.toString());
    String words = letter.at("/template/variables").toString().toLowerCase();
    for (String word : new String[] {"знижк", "план", "підписк", "купи", "%"}) assertFalse(words.contains(word), words);
  }

  @Given("лист надіслано 30 днів тому і родина не заходила 24 місяці")
  public void toldLongAgo() throws Exception {
    begin(24);
    pass();
    assertTrue(there(), "never on the day of the letter");
    told(29);
    pass();
    assertTrue(there(), "not a day earlier");
    told(30);
  }

  @Then("акаунт видаляється повністю, як із кабінету")
  public void gone() {
    pass();
    assertFalse(there());
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_mail_log WHERE parent_id = ?", Integer.class, family));
  }

  @When("після листа хтось із родини відкриває кабінет або гру")
  public void back() throws Exception {
    toldLongAgo();
    world.send("GET", Routes.STATE, null, world.tokens.get("quiet"));
    assertEquals(200, world.status);
  }

  @Then("акаунт лишається, а відлік починається знову")
  public void stays() throws Exception {
    pass();
    assertTrue(there());
    for (JsonNode r : world.send("GET", MailRoutes.ADMIN_INACTIVE, null, null).get("rows")) assertFalse(r.get("parentId").asInt() == family);
    // Gone for another 23 months: the old letter no longer counts, a new one goes.
    now = now.atZone(ZoneOffset.UTC).plusMonths(23).plusDays(2).toInstant();
    int before = world.to(family).size();
    inactive.pass(now);
    world.deliver(outbox);
    assertEquals(before + 1, world.to(family).size());
    assertTrue(there());
  }

  @Given("лист повернувся або не надіслався")
  public void undelivered() throws Exception {
    begin(24);
    world.refusing = true;
    pass();
    world.refusing = false;
  }

  @Then("акаунт не видаляється, а власник бачить його в адмінці")
  public void shown() throws Exception {
    told(31);
    pass();
    assertTrue(there());
    assertEquals("undelivered", row().get("status").asText());
    // Sent once more it arrives — and comes back: the same again.
    world.send("POST", MailRoutes.ADMIN_INACTIVE, Map.of("parentId", family), null);
    assertEquals(200, world.status);
    world.deliver(outbox);
    assertEquals("warned", row().get("status").asText());
    String id = db.queryForObject("SELECT resend_id FROM wk_mail_log WHERE parent_id = ? AND resend_id IS NOT NULL ORDER BY id DESC LIMIT 1", String.class, family);
    inbox.gaveBack(id, null, "hard_bounce");
    assertEquals("undelivered", row().get("status").asText());
  }

  private JsonNode row() throws Exception {
    for (JsonNode r : world.send("GET", MailRoutes.ADMIN_INACTIVE, null, null).get("rows")) if (r.get("parentId").asInt() == family) return r;
    throw new AssertionError("not in the list");
  }

  @Given("родина не заходила 24 місяці, і в неї {}")
  public void kept(String what) throws Exception {
    begin(24);
    StubPerks.TIERS.put(family, what.startsWith("діє") ? PlanTier.FAMILY : PlanTier.MAX);
  }

  @Then("листа немає й акаунт лишається")
  public void untouched() throws Exception {
    pass();
    assertEquals(0, world.to(family).size());
    assertTrue(there());
    assertTrue(row().get("kept").asBoolean());
  }

  @Then("видалення неактивних вимкнено, доки власник не ввімкне його в «Налаштуваннях»")
  public void offByDefault() throws Exception {
    begin(24);
    db.update("DELETE FROM wk_settings WHERE key = 'inactive'");
    pass();
    assertEquals(0, world.to(family).size());
    assertFalse(world.send("GET", MailRoutes.ADMIN_INACTIVE, null, null).get("enabled").asBoolean());
    assertTrue(world.send("PUT", MailRoutes.ADMIN_INACTIVE, Map.of("enabled", true), null).get("enabled").asBoolean());
  }

  @Then("в адмінці видно, кого й коли буде видалено")
  public void listed() throws Exception {
    assertEquals("warn", row().get("status").asText());
    pass();
    assertEquals("warned", row().get("status").asText());
    assertTrue(Instant.parse(row().get("dueAt").asText()).isAfter(now.plus(Duration.ofDays(29))));
  }
}
