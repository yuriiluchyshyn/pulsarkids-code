package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.time.Weeks;
import com.pulsarkids.api.mail.service.digest.DigestService;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.http.Routes;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

/** The steps of docs/specs/features/weekly-digest.feature: the week told is the one of the Friday the letter is made on. */
public class DigestSteps {
  private static final ZoneId ZONE = ZoneId.of("Europe/Kyiv");
  private static final int BEFORE = 100;

  @LocalServerPort
  int port;

  @Autowired
  private com.pulsarkids.api.mail.service.subscriptions.MailSwitches switches;

  @Autowired
  private com.pulsarkids.api.data.account.ParentRepository switchParents;

  @Autowired
  JdbcTemplate db;

  @Autowired
  DigestService digests;

  private LegalWorld world;
  private int family;
  private String child;
  private JsonNode told;
  private final Instant friday = ZonedDateTime.now(ZONE).with(TemporalAdjusters.nextOrSame(DayOfWeek.FRIDAY)).with(LocalTime.of(18, 45)).toInstant();

  @After("@api")
  public void end() {
    if (world != null) world.close();
  }

  @Given("звіт родини мовою {string}, дитина {string}, {string}, виконала за тиждень {int} завдань")
  public void family(String lang, String name, String gender, int tasks) throws Exception {
    world = new LegalWorld(db, port);
    family = world.family("digest", PlanTier.FAMILY, lang);
    child = "dg-" + UUID.randomUUID();
    db.update("UPDATE wk_parents SET time_zone = ? WHERE id = ?", ZONE.getId(), family);
    db.update("INSERT INTO wk_children (id, parent_id, name, gender) VALUES (?, ?, ?, ?)", child, family, name, gender);
    db.update("INSERT INTO wk_child_stats (child_id, tasks_completed) VALUES (?, ?)", child, BEFORE + tasks);
    db.update("INSERT INTO wk_child_progress (child_id, module_id, sub_id, step) VALUES (?, 'math', 'add', 5)", child);
    db.update("INSERT INTO wk_digest_base (child_id, tasks_completed, artifacts, steps) VALUES (?, ?, 0, '{\"math:add\": 5}'::jsonb)", child, BEFORE);
  }

  @Given("у грі {string} з першої спроби {int}, з помилкою {int}, повторних помилок {int}")
  public void quality(String game, int atOnce, int first, int repeat) {
    db.update("INSERT INTO wk_task_quality (child_id, game_id, week_key, at_once, first_mistakes, repeat_mistakes) VALUES (?, ?, ?, ?, ?, ?)", child, game, Weeks.key(friday, ZONE), atOnce, first, repeat);
  }

  @Given("родина вимкнула щотижневий звіт")
  public void off() {
    com.pulsarkids.api.support.StubSwitches.set(switches, switchParents, family, Map.of(com.pulsarkids.api.mail.model.MailSwitch.DIGEST, false));
  }

  private void tell(String childId, String fact) throws Exception {
    world.send("POST", Routes.CHILD_FACTS, Map.of("childId", childId, "gameId", "geography:oceans", "facts", List.of(fact)), world.tokens.get("digest"));
  }

  /** The id of a fact by its Ukrainian text, as the game would name it. */
  private static String idOf(String text) throws Exception {
    try (var lines = new BufferedReader(new InputStreamReader(DigestSteps.class.getResourceAsStream("/content/facts.tsv"), StandardCharsets.UTF_8))) {
      return lines.lines().map((line) -> line.split("\t")).filter((row) -> row[3].equals(text)).findFirst().orElseThrow()[0];
    }
  }

  @Given("дитині розказано факт {string}")
  public void fact(String text) throws Exception {
    tell(child, idOf(text));
    assertEquals(200, world.status);
  }

  @When("гра називає факт {string}")
  public void unknown(String id) throws Exception {
    tell(child, id);
    assertEquals(200, world.status);
  }

  @When("гра називає факт для чужої дитини")
  public void stranger() throws Exception {
    tell("somebody-else", "zzzzz");
  }

  @Then("у відповідь відмова")
  public void refused() {
    assertEquals(400, world.status);
  }

  @When("надходить п'ятничний звіт")
  public void letter() {
    com.pulsarkids.api.support.StubLetters.clear();
    digests.pass(friday);
    // Brevo's automation «Звіт тижня» sends it: what the contact is given (`StubLetters`).
    List<com.pulsarkids.api.mail.service.brevo.BrevoLetters.Letter> letters = com.pulsarkids.api.support.StubLetters.to(world.emailOf(family));
    assertEquals(1, letters.size());
    told = com.pulsarkids.api.common.json.Json.MAPPER.valueToTree(letters.get(0).variables());
  }

  @Then("у звіті частина {string} містить {string}")
  public void has(String part, String text) {
    assertTrue(told.get(part).asText().contains(text), told.toString());
  }

  @Then("жодна частина звіту, крім чисел, не порожня")
  public void whole() {
    told.properties().forEach((part) -> {
      if (!part.getKey().equals("NUMBERS")) assertFalse(part.getValue().asText().isBlank(), part.getKey());
      assertFalse(part.getValue().asText().contains("{"), part.getValue().asText());
    });
  }

  @Then("після звіту фактів дитини не збережено")
  public void forgotten() {
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_child_facts WHERE child_id = ?", Integer.class, child));
  }
}
