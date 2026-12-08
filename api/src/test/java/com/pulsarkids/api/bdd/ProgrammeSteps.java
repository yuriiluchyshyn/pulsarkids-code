package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.InfoProgramme;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;

/**
 * The steps of docs/specs/features/info-programmes.feature (@api): the rules of `mail/core/Programmes` — which
 * programme, whether a letter is due, which one — as the service `ProgrammeLetters` applies them each pass.
 */
public class ProgrammeSteps {
  private static final ZoneId ZONE = ZoneId.of("Europe/Kyiv");
  private static final LocalDate TODAY = LocalDate.of(2026, 12, 10);
  private static final String NONE = "не йде";
  private static final String GOES = "іде: ";

  private boolean switchedOn;
  private boolean offers;
  private boolean confirmed;
  private boolean disabled;
  private String country;
  private Instant consentAt;
  private LocalTime time;
  private int playDays;
  private Integer quietDays;
  private Map<InfoProgramme, Instant> lastLetter;
  private Set<String> sent;
  private List<Programmes.Template> templates;
  private LocalTime engagement;

  @Before
  public void reset() {
    switchedOn = false;
    offers = false;
    confirmed = false;
    disabled = false;
    country = "ua";
    consentAt = null;
    time = LocalTime.of(19, 0);
    playDays = 0;
    quietDays = null;
    lastLetter = new java.util.EnumMap<>(InfoProgramme.class);
    sent = new HashSet<>();
    templates = new ArrayList<>(List.of(
        new Programmes.Template("START_PROGRAM-first-game", true), new Programmes.Template("START_PROGRAM-kitchen-math", true),
        new Programmes.Template("RETURN_PROGRAM-worksheets", true), new Programmes.Template("RETURN_PROGRAM-themes", true)));
    engagement = null;
  }

  private Instant now() {
    return TODAY.atTime(time).atZone(ZONE).toInstant();
  }

  @Given("власник увімкнув інформаційні програми")
  public void switchedOn() {
    switchedOn = true;
  }

  @Given("родина підтвердила пошту й підписана на «Поради та спеціальні пропозиції»")
  public void subscribed() {
    confirmed = true;
    offers = true;
  }

  @Given("^зараз (\\d{2}):(\\d{2}) за часом родини$")
  public void at(int hour, int minute) {
    time = LocalTime.of(hour, minute);
  }

  @Given("^діти родини грали (?:у|в) (\\d+) (?:різних )?(?:день|дні|днів)$")
  public void played(int days) {
    playDays = days;
  }

  @Given("^від (?:реєстрації чи )?останньої гри минуло (\\d+) днів$")
  public void quiet(int days) {
    quietDays = days;
  }

  @Given("^попередній лист (START_PROGRAM|RETURN_PROGRAM) був (ніколи|\\d+ (?:день|дні|днів) тому)$")
  public void lastLetter(String programme, String when) {
    if (Character.isDigit(when.charAt(0))) lastLetter.put(programmeOf(programme), now().minus(Duration.ofDays(Integer.parseInt(when.split(" ")[0]))));
  }

  @Given("^у Brevo є шаблони (.+)$")
  public void templates(String names) {
    templates = new ArrayList<>(Arrays.stream(names.split(",\\s*")).map((name) -> new Programmes.Template(name.trim(), true)).toList());
  }

  @Given("^шаблон (\\S+) у Brevo вимкнено$")
  public void inactive(String name) {
    templates.replaceAll((one) -> one.name().equals(name) ? new Programmes.Template(name, false) : one);
  }

  @Given("^родина вже отримала (.+)$")
  public void got(String topics) {
    sent.addAll(Arrays.stream(topics.split(",\\s*|\\s+і\\s+")).map(String::trim).toList());
  }

  @Given("^листи залучення родині приходять щодня близько (\\d{2}):(\\d{2}) за часом родини$")
  public void engagementAt(int hour, int minute) {
    engagement = LocalTime.of(hour, minute);
  }

  @Given("власник вимкнув інформаційні програми")
  public void switchedOff() {
    switchedOn = false;
  }

  @Given("родина відписалася від порад і пропозицій")
  public void optedOut() {
    offers = false;
  }

  @Given("родина ще не підтвердила пошту")
  public void unconfirmed() {
    confirmed = false;
  }

  @Given("акаунт вимкнено")
  public void disabled() {
    disabled = true;
  }

  @Given("у Польщі родина не дала згоди на листи")
  public void noConsent() {
    country = "pl";
    consentAt = null;
  }

  private Programmes.Letter decide() {
    Instant now = now();
    Instant created = now.minus(Duration.ofDays(60));
    Instant quiet = quietDays == null ? created : now.minus(Duration.ofDays(quietDays));
    boolean consented = Engagement.consented(new Engagement.Account(Engagement.ASKED_SINCE.plus(Duration.ofDays(1)), country, ZONE, offers, disabled, consentAt));
    Programmes.Family family = new Programmes.Family(Programmes.wanted(switchedOn, offers, confirmed, disabled, consented),
        playDays == 0 ? quiet : created, playDays == 0 ? null : quiet, playDays, ZONE,
        lastLetter.get(InfoProgramme.START), sent, lastLetter.get(InfoProgramme.RETURN), sent,
        engagement == null ? null : TODAY.atTime(engagement).atZone(ZONE).toInstant());
    Map<InfoProgramme, Set<String>> pools = Programmes.pools(templates);
    return Programmes.decide(family, pools.get(InfoProgramme.START), pools.get(InfoProgramme.RETURN), now, RandomGenerator.of("L64X128MixRandom"));
  }

  @Then("^родина в програмі (START_PROGRAM|RETURN_PROGRAM)$")
  public void programme(String programme) {
    assertEquals(programmeOf(programme), Programmes.programmeOf(playDays));
  }

  @Then("^лист (не йде|іде: (?:START_PROGRAM|RETURN_PROGRAM))$")
  public void letter(String expected) {
    Programmes.Letter letter = decide();
    if (NONE.equals(expected)) {
      assertNull(letter, () -> "a letter went: " + letter.template());
      return;
    }
    assertEquals(programmeOf(expected.substring(GOES.length())), letter == null ? null : letter.programme());
  }

  @Then("^іде лист (\\S+)$")
  public void theLetter(String template) {
    Programmes.Letter letter = decide();
    assertEquals(template, letter == null ? null : letter.template());
  }

  private static InfoProgramme programmeOf(String name) {
    return Arrays.stream(InfoProgramme.values()).filter((one) -> one.getPrefix().equals(name + "-")).findFirst().orElseThrow();
  }
}
