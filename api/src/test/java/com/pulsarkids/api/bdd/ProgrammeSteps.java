package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.PlanRights;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.InfoProgramme;
import com.pulsarkids.api.model.PlanTier;
import com.pulsarkids.api.support.TestEnv;
import io.cucumber.java.After;
import io.cucumber.java.en.When;
import java.io.InputStreamReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.util.EnumMap;
import java.util.Properties;
import java.util.stream.Collectors;
import org.springframework.boot.test.web.server.LocalServerPort;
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
 * The steps of docs/specs/features/info-programmes.feature and discover-programme.feature (@api): the rules of
 * `mail/core/Programmes` and `mail/core/Discover` — which programme, whether a letter is due, which one — as the services
 * `ProgrammeLetters` and `DiscoverLetters` apply them each pass. One family for both: the two features share its steps.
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
  private LocalDate today;
  private boolean discoverOn;
  /** How long before now the children last played; null — never. Kept relative: a later step may move «now». */
  private Duration discoverPlay;
  private Instant discoverAt;
  private Set<String> discoverSent;
  private Set<String> returnGot;
  private boolean inEngagement;
  private List<Instant> others;
  private List<Instant> tips;
  private Discover.Usage usage;
  private PlanTier tier;
  private boolean switched;
  private JsonNode answer;

  @LocalServerPort
  private int port;
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final Set<String> TIP_KINDS = Set.of("START_PROGRAM", "RETURN_PROGRAM", "ENGAGEMENT", "DISCOVER");
  private static final Map<String, DayOfWeek> DAYS = Map.of("понеділок", DayOfWeek.MONDAY, "вівторок", DayOfWeek.TUESDAY, "середа", DayOfWeek.WEDNESDAY,
      "четвер", DayOfWeek.THURSDAY, "п’ятниця", DayOfWeek.FRIDAY, "субота", DayOfWeek.SATURDAY, "неділя", DayOfWeek.SUNDAY);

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
    today = TODAY;
    discoverOn = false;
    discoverPlay = null;
    discoverAt = null;
    discoverSent = new HashSet<>();
    returnGot = new HashSet<>();
    inEngagement = false;
    others = new ArrayList<>();
    tips = new ArrayList<>();
    // Everything tried: a scenario names what the family has not.
    usage = new Discover.Usage(true, 2, true, true, true, true, true, true, true,
        Arrays.stream(com.pulsarkids.api.mail.model.DiscoverTopic.values()).map((one) -> one.getGalaxy()).filter(java.util.Objects::nonNull).collect(Collectors.toSet()));
    tier = PlanTier.FAMILY;
    switched = false;
    answer = null;
  }

  @After
  public void switchBack() throws Exception {
    if (switched) put(false);
  }

  private Instant now() {
    return today.atTime(time).atZone(ZONE).toInstant();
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

  @Given("^попередній лист (START_PROGRAM|RETURN_PROGRAM|DISCOVER) був (ніколи|\\d+ (?:день|дні|днів) тому)$")
  public void lastLetter(String programme, String when) {
    Instant at = Character.isDigit(when.charAt(0)) ? now().minus(Duration.ofDays(Integer.parseInt(when.split(" ")[0]))) : null;
    if ("DISCOVER".equals(programme)) discoverAt = at;
    else if (at != null) lastLetter.put(programmeOf(programme), at);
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
    for (String one : Arrays.stream(topics.split(",\\s*|\\s+і\\s+")).map(String::trim).toList()) {
      if (one.startsWith(Discover.PREFIX)) discoverSent.add(one.substring(Discover.PREFIX.length()));
      else if (one.startsWith(InfoProgramme.RETURN.getPrefix())) returnGot.add(one.substring(InfoProgramme.RETURN.getPrefix().length()));
      else sent.add(one);
    }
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
        lastLetter.get(InfoProgramme.START), sent, lastLetter.get(InfoProgramme.RETURN), returnHad(),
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
    if (template.startsWith(Discover.PREFIX)) {
      Discover.Letter letter = decideDiscover();
      assertEquals(template, letter == null ? null : letter.template());
      return;
    }
    Programmes.Letter letter = decide();
    assertEquals(template, letter == null ? null : letter.template());
  }

  private Set<String> returnHad() {
    Set<String> out = new HashSet<>(sent);
    out.addAll(returnGot);
    out.addAll(Discover.returnHad(discoverSent));
    return out;
  }

  // ---- DISCOVER (discover-programme.feature) ----

  @Given("власник увімкнув програму DISCOVER")
  public void discoverOn() {
    discoverOn = true;
  }

  @Given("власник вимкнув програму DISCOVER")
  public void discoverOff() {
    discoverOn = false;
  }

  @Given("діти родини грали вчора")
  public void playedYesterday() {
    discoverPlay = Duration.ofDays(1);
  }

  @Given("^діти родини востаннє грали (сьогодні|ніколи|\\d+ (?:день|дні|днів) тому)$")
  public void lastPlayed(String when) {
    discoverPlay = "ніколи".equals(when) ? null : "сьогодні".equals(when) ? Duration.ofHours(1) : Duration.ofDays(Integer.parseInt(when.split(" ")[0]));
  }

  @Given("^діти родини грали в (\\d+) днів, востаннє (\\d+) днів тому$")
  public void playedThenStopped(int days, int ago) {
    playDays = days;
    quietDays = ago;
  }

  @Given("^зараз (\\d{2}):(\\d{2}) за часом родини, (\\S+)$")
  public void atOn(int hour, int minute, String day) {
    time = LocalTime.of(hour, minute);
    today = LocalDate.of(2026, 12, 7).with(java.time.temporal.TemporalAdjusters.nextOrSame(DAYS.get(day)));
  }

  @Given("родина зараз у програмі залучення")
  public void inEngagement() {
    inEngagement = true;
  }

  @Given("^родині (START_PROGRAM|RETURN_PROGRAM|PLAN_WELCOME|LOCKED_GAMES|DISCOVER) лист пішов (сьогодні|\\d+ (?:день|дні|днів) тому)$")
  public void otherLetter(String kind, String when) {
    Instant at = "сьогодні".equals(when) ? now().minus(Duration.ofMinutes(30)) : now().minus(Duration.ofDays(Integer.parseInt(when.split(" ")[0])));
    others.add(at);
    if (TIP_KINDS.contains(kind)) tips.add(at);
  }

  @Given("^за останні 7 днів родині пішли листи (\\S+) і (\\S+)$")
  public void lettersThisWeek(String first, String second) {
    for (String kind : List.of(first, second)) {
      Instant at = now().minus(Duration.ofDays(4 + others.size()));
      others.add(at);
      if (TIP_KINDS.contains(kind)) tips.add(at);
    }
  }

  @Given("^у Brevo є шаблон (\\S+)$")
  public void template(String name) {
    templates = new ArrayList<>(List.of(new Programmes.Template(name, true)));
  }

  @Given("жодна дитина родини не має сімейної цілі")
  public void noGoal() {
    usage = with(usage, "goal", false);
  }

  @Given("у дитини родини є сімейна ціль")
  public void goal() {
    usage = with(usage, "goal", true);
  }

  @Given("у родини одна дитина")
  public void oneChild() {
    usage = new Discover.Usage(usage.goal(), 1, usage.limitsChanged(), usage.weatherNoted(), usage.quickAccess(), usage.themePicked(), usage.report(),
        usage.companionChanged(), usage.voiceChanged(), usage.galaxies());
  }

  @Given("у родини двоє дітей")
  public void twoChildren() {
    usage = new Discover.Usage(usage.goal(), 2, usage.limitsChanged(), usage.weatherNoted(), usage.quickAccess(), usage.themePicked(), usage.report(),
        usage.companionChanged(), usage.voiceChanged(), usage.galaxies());
  }

  @Given("ліміти часу всіх дітей — як були від початку")
  public void limitsUntouched() {
    usage = with(usage, "limits", false);
  }

  @Given("батьки змінили ліміт часу дитини")
  public void limitsChanged() {
    usage = with(usage, "limits", true);
  }

  @Given("діти ще не відмічали погоду в щоденнику")
  public void noWeather() {
    usage = with(usage, "weather", false);
  }

  @Given("дитина відмічала погоду в щоденнику")
  public void weather() {
    usage = with(usage, "weather", true);
  }

  @Given("гру ще не додавали на екран пристрою дитини")
  public void noQuickAccess() {
    usage = with(usage, "quick", false);
  }

  @Given("гру додали на екран пристрою дитини")
  public void quickAccess() {
    usage = with(usage, "quick", true);
  }

  @Given("жодна дитина родини ще не обирала світ")
  public void noTheme() {
    usage = with(usage, "theme", false);
  }

  @Given("^діти родини грали лише в іграх галактики (\\S+)$")
  public void onlyGalaxy(String galaxy) {
    usage = new Discover.Usage(usage.goal(), usage.children(), usage.limitsChanged(), usage.weatherNoted(), usage.quickAccess(), usage.themePicked(),
        usage.report(), usage.companionChanged(), usage.voiceChanged(), Set.of(galaxy));
  }

  @Given("^родина на плані (Безкоштовний|Базовий|Сімейний|Макс)$")
  public void onPlan(String plan) {
    tier = switch (plan) {
      case "Безкоштовний" -> PlanTier.FREE;
      case "Базовий" -> PlanTier.BASIC;
      case "Макс" -> PlanTier.MAX;
      default -> PlanTier.FAMILY;
    };
  }

  private static Discover.Usage with(Discover.Usage u, String what, boolean value) {
    return new Discover.Usage("goal".equals(what) ? value : u.goal(), u.children(), "limits".equals(what) ? value : u.limitsChanged(),
        "weather".equals(what) ? value : u.weatherNoted(), "quick".equals(what) ? value : u.quickAccess(), "theme".equals(what) ? value : u.themePicked(),
        u.report(), u.companionChanged(), u.voiceChanged(), u.galaxies());
  }

  private Discover.Family discoverFamily() {
    boolean consented = Engagement.consented(new Engagement.Account(Engagement.ASKED_SINCE.plus(Duration.ofDays(1)), country, ZONE, offers, disabled, consentAt));
    return new Discover.Family(Programmes.wanted(discoverOn, offers, confirmed, disabled, consented), ZONE, discoverPlay == null ? null : now().minus(discoverPlay), discoverAt, discoverSent,
        returnGot, inEngagement, null, others, tips, Discover.untried(usage));
  }

  private Set<String> discoverPool() {
    // A scenario that names no template of DISCOVER has one general topic.
    boolean named = templates.stream().anyMatch((one) -> one.name().startsWith(Discover.PREFIX));
    return named ? Discover.pool(templates) : Set.of("talk-at-dinner");
  }

  private Discover.Letter decideDiscover() {
    return Discover.decide(discoverFamily(), discoverPool(), now(), RandomGenerator.of("L64X128MixRandom"));
  }

  @Then("^лист DISCOVER (іде|не йде)$")
  public void discoverLetter(String expected) {
    Discover.Letter letter = decideDiscover();
    if (NONE.equals(expected)) assertNull(letter, () -> "a letter went: " + letter.template());
    else assertEquals(true, letter != null, "no letter");
  }

  @Then("^лист (DISCOVER-\\S+) (іде|не йде)$")
  public void discoverTopic(String template, String expected) {
    Discover.Letter letter = decideDiscover();
    assertEquals(!NONE.equals(expected), letter != null && template.equals(letter.template()), String.valueOf(letter));
  }

  @Then("^іде лист (DISCOVER-\\S+) з приміткою «(.*)»$")
  public void withNote(String template, String note) throws Exception {
    Discover.Letter letter = decideDiscover();
    assertEquals(template, letter == null ? null : letter.template());
    Map<PlanTier, PlanRights> rights = new EnumMap<>(PlanTier.class);
    for (PlanTier one : PlanTier.values()) rights.put(one, PlanRights.defaults(one));
    PlanTier plan = Discover.planFor(letter.topic(), tier, rights);
    assertEquals(note, plan == null ? "" : uk("mail.discover.plan." + plan.wire()));
  }

  private static String uk(String key) throws Exception {
    Properties words = new Properties();
    try (var in = new InputStreamReader(ProgrammeSteps.class.getResourceAsStream("/messages_uk.properties"), StandardCharsets.UTF_8)) {
      words.load(in);
    }
    return words.getProperty(key);
  }

  @When("власник відкриває таймлайн листів родини")
  public void timeline() {
    // The timeline's source of DISCOVER asks `Discover.next` (mail/timeline/DiscoverProgrammeLetters).
  }

  @Then("^на ньому запланований лист DISCOVER через (\\d+) днів, увечері за часом родини$")
  public void planned(int days) {
    Instant at = Discover.next(discoverFamily(), discoverPool(), now(), now().plus(Duration.ofDays(30)));
    assertEquals(today.plusDays(days), at == null ? null : at.atZone(ZONE).toLocalDate());
    assertTrue(Programmes.evening(at, ZONE), at.toString());
  }

  private JsonNode put(boolean on) throws Exception {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + MailRoutes.ADMIN_DISCOVER))
        .header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY).header("Content-Type", "application/json")
        .PUT(HttpRequest.BodyPublishers.ofString("{\"enabled\":" + on + "}")).build();
    HttpResponse<String> res = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
    assertEquals(200, res.statusCode(), res.body());
    return Json.parse(res.body());
  }

  @When("власник відкриває налаштування програми DISCOVER")
  public void openDiscover() throws Exception {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + MailRoutes.ADMIN_DISCOVER))
        .header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY).GET().build();
    HttpResponse<String> res = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
    assertEquals(200, res.statusCode(), res.body());
    answer = Json.parse(res.body());
  }

  @When("власник вмикає програму DISCOVER")
  public void switchOn() throws Exception {
    switched = true;
    answer = put(true);
  }

  @Then("^програму (ввімкнено|вимкнено)$")
  public void switchedTo(String state) {
    assertEquals("ввімкнено".equals(state), answer.path("enabled").asBoolean());
  }

  private static InfoProgramme programmeOf(String name) {
    return Arrays.stream(InfoProgramme.values()).filter((one) -> one.getPrefix().equals(name + "-")).findFirst().orElseThrow();
  }
}
