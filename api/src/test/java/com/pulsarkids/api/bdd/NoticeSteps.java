package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.model.plans.PlanTier;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

/** The steps of docs/specs/features/legal-notices.feature (@api). */
public class NoticeSteps {
  @LocalServerPort
  int port;

  @Autowired
  private com.pulsarkids.api.mail.service.subscriptions.MailSwitches switches;

  @Autowired
  private com.pulsarkids.api.data.account.ParentRepository switchParents;

  @Autowired
  JdbcTemplate db;

  @Autowired
  MailOutbox outbox;

  private LegalWorld world;
  private JsonNode made;

  private void begin() throws Exception {
    if (world != null) return;
    world = new LegalWorld(db, port);
    world.family("free", PlanTier.FREE, "uk");
    world.family("paid", PlanTier.FAMILY, "pl");
    world.family("off", PlanTier.FREE, "uk");
    com.pulsarkids.api.support.StubSwitches.set(switches, switchParents, world.ids.get("free"), Map.of(com.pulsarkids.api.mail.model.MailSwitch.OFFERS, false, com.pulsarkids.api.mail.model.MailSwitch.NEWS, false));
    db.update("UPDATE wk_parents SET disabled = TRUE WHERE id = ?", world.ids.get("off"));
  }

  @After("@api")
  public void end() {
    if (world != null) world.close();
  }

  private JsonNode create(String kind, String plan, int days) throws Exception {
    begin();
    Map<String, Object> body = new HashMap<>(Map.of("kind", kind, "effective", LocalDate.now(ZoneId.of("Europe/Warsaw")).plusDays(days).toString(),
        "text", Map.of("uk", "Змінюється пункт 5.", "en", "Clause 5 changes.", "pl", "Zmienia się punkt 5.")));
    if (plan != null) body.put("plan", plan);
    made = world.send("POST", MailRoutes.ADMIN_NOTICES, body, null);
    return made;
  }

  private void send() throws Exception {
    made = world.send("PUT", MailRoutes.ADMIN_NOTICES, Map.of("id", made.get("id").asText()), null);
    assertEquals(200, world.status, made.toString());
    world.deliver(outbox);
  }

  @When("власник створює повідомлення про зміну: {word}, чинну через {int} днів")
  public void makes(String what, int days) throws Exception {
    create(what.equals("умов") ? "terms" : what.equals("ціни") ? "price" : "privacy", what.equals("ціни") ? "family" : null, days);
  }

  @Then("його прийнято")
  public void taken() {
    assertEquals(200, world.status, made.toString());
  }

  @Then("його відхилено: замало днів")
  public void late() {
    assertEquals("notice_too_late", made.path("error").asText());
  }

  @When("власник створює повідомлення")
  public void makesOne() throws Exception {
    create("terms", null, 20);
  }

  @Then("він бачить текст трьома мовами й кількість родин")
  public void preview() {
    assertTrue(made.at("/preview/uk").asText().contains("Змінюється пункт 5."));
    assertTrue(made.at("/preview/en").asText().contains("Clause 5 changes."));
    assertTrue(made.at("/preview/pl").asText().contains("Zmienia się punkt 5."));
    assertEquals(db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE NOT disabled", Integer.class), made.get("total").asInt());
  }

  @Then("лист іде лише після «Надіслати»")
  public void onlyThen() throws Exception {
    world.deliver(outbox);
    assertEquals(0, world.letters.size());
    send();
    assertEquals(1, world.to(world.ids.get("free")).size());
    world.send("PUT", MailRoutes.ADMIN_NOTICES, Map.of("id", made.get("id").asText()), null);
    assertEquals(400, world.status, "never twice");
  }

  @When("власник надсилає повідомлення")
  public void sends() throws Exception {
    create("terms", null, 20);
    send();
  }

  @Then("лист мовою родини йде кожному незакритому акаунту, навіть тим, хто відписався від розсилок")
  public void toAll() {
    for (String[] one : new String[][] {{"free", "uk"}, {"paid", "pl"}}) {
      JsonNode letter = world.to(world.ids.get(one[0])).get(0);
      assertEquals("NOTICE-terms-change", letter.at("/template/id").asText(), letter.toString());
      assertEquals(one[1], letter.at("/template/variables/LANG").asText(), letter.toString());
    }
    assertEquals(0, world.to(world.ids.get("off")).size());
  }

  @Then("в листі: що змінюється, з якої дати, посилання на текст, право відмовитись")
  public void whole() {
    JsonNode v = world.to(world.ids.get("free")).get(0).at("/template/variables");
    assertEquals("Змінюється пункт 5.", v.get("TEXT").asText());
    assertTrue(v.get("FROM").asText().startsWith("Зміна діє з "));
    assertTrue(v.get("PAGE_URL").asText().endsWith("/uk/terms/"));
    assertTrue(v.get("RIGHT").asText().contains("видалити"));
  }

  @Then("рекламних слів у листі немає")
  public void noAds() {
    String words = world.to(world.ids.get("free")).get(0).at("/template/variables").toString().toLowerCase();
    for (String word : new String[] {"знижк", "акці", "купи", "%"}) assertFalse(words.contains(word), words);
  }

  @When("власник повідомляє про нову ціну Сімейного")
  public void price() throws Exception {
    create("price", "family", 30);
    assertEquals(200, world.status, made.toString());
    send();
  }

  @Then("лист отримують лише родини з діючою підпискою на Сімейний")
  public void onlyPaid() {
    assertEquals(1, world.letters.size());
    assertEquals(1, world.to(world.ids.get("paid")).size());
  }

  @Then("в адмінці видно, кому й коли надіслано лист і хто натиснув «Зрозуміло»")
  public void journal() throws Exception {
    begin();
    create("terms", null, 20);
    send();
    String id = made.get("id").asText();
    String token = world.tokens.get("free");
    JsonNode bar = world.send("GET", MailRoutes.NOTICES, null, token).get("notices");
    assertEquals(1, bar.size());
    assertEquals("Змінюється пункт 5.", bar.get(0).get("text").asText());
    world.send("POST", MailRoutes.NOTICES, Map.of("id", id), token);
    assertEquals(0, world.send("GET", MailRoutes.NOTICES, null, token).get("notices").size());
    JsonNode mine = row(id, "free");
    assertEquals("sent", mine.get("status").asText());
    assertFalse(mine.get("sentAt").isNull());
    assertFalse(mine.get("readAt").isNull());
    assertTrue(row(id, "paid").get("readAt").isNull());
  }

  private JsonNode row(String id, String name) throws Exception {
    for (JsonNode r : world.send("GET", MailRoutes.ADMIN_NOTICES + "?id=" + id, null, null).get("rows")) if (r.get("parentId").asInt() == world.ids.get(name)) return r;
    throw new AssertionError(name);
  }

  @Then("листи, що не надіслались, можна переслати")
  public void again() throws Exception {
    create("privacy", null, 2);
    world.refusing = true;
    send();
    String id = made.get("id").asText();
    assertEquals("failed", row(id, "free").get("status").asText());
    world.refusing = false;
    world.send("POST", MailRoutes.ADMIN_MAIL, Map.of("action", "retry", "id", row(id, "free").get("letter").asLong()), null);
    assertEquals(200, world.status);
    world.deliver(outbox);
    assertEquals("sent", row(id, "free").get("status").asText());
  }

  @Given("родина зареєструвалась після надсилання")
  public void later() throws Exception {
    create("terms", null, 20);
    send();
    world.family("new", PlanTier.FREE, "uk");
  }

  @Then("ні листа, ні смуги в неї немає")
  public void nothing() throws Exception {
    world.deliver(outbox);
    assertEquals(0, world.to(world.ids.get("new")).size());
    assertEquals(0, world.send("GET", MailRoutes.NOTICES, null, world.tokens.get("new")).get("notices").size());
  }
}
