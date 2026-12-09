package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.programmes.InfoProgramme;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.support.TestEnv;
import io.cucumber.java.After;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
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
  /** The family is on a paid plan: no START/RETURN, DISCOVER whether its children play or not. */
  private boolean paid;
  private int taskWeeks;
  private int factDays;
  private boolean switched;
  private String switchedRoute;
  private JsonNode answer;
  // ---- PLAN_RHYTHM ----
  private boolean rhythmOn;
  /** The days any child played, as days before today; null — the scenario set none (`discoverPlay` decides). */
  private Set<Integer> playedDaysAgo;
  private Integer renewalDays;
  private Map<com.pulsarkids.api.mail.model.programmes.RhythmStage, Instant> rhythmStages;
  private Map<String, LocalDate> rhythmSent;
  private Map<String, LocalDate> rhythmPlayed;
  private Set<String> rhythmOpen;
  private Integer quietAgain;

  @LocalServerPort
  private int port;
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final Set<String> TIP_KINDS = Set.of("START_PROGRAM", "RETURN_PROGRAM", "ENGAGEMENT", "DISCOVER", "PLAN_RHYTHM");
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
        Arrays.stream(com.pulsarkids.api.mail.model.programmes.DiscoverTopic.values()).map((one) -> one.getGalaxy()).filter(java.util.Objects::nonNull).collect(Collectors.toSet()));
    tier = PlanTier.FAMILY;
    paid = false;
    taskWeeks = 0;
    factDays = 0;
    switched = false;
    switchedRoute = MailRoutes.ADMIN_DISCOVER;
    answer = null;
    rhythmOn = false;
    playedDaysAgo = null;
    renewalDays = null;
    rhythmStages = new java.util.EnumMap<>(com.pulsarkids.api.mail.model.programmes.RhythmStage.class);
    rhythmSent = new java.util.HashMap<>();
    rhythmPlayed = new java.util.HashMap<>();
    rhythmOpen = null;
    quietAgain = null;
  }

  @After
  public void switchBack() throws Exception {
    if (switched) put(switchedRoute, false);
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
    if ("обидва листи понад 90 днів тому".equals(topics)) {
      for (String slug : rhythmPool()) rhythmSent.put(slug, today.minusDays(100));
      return;
    }
    for (String one : Arrays.stream(topics.split(",\\s*|\\s+і\\s+")).map(String::trim).toList()) {
      if (one.startsWith(com.pulsarkids.api.mail.core.Rhythm.PREFIX)) rhythmSent.put(one.substring(com.pulsarkids.api.mail.core.Rhythm.PREFIX.length()), today.minusDays(1));
      else if (one.startsWith(Discover.PREFIX)) discoverSent.add(one.substring(Discover.PREFIX.length()));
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

  @Given("родина платить за план")
  public void paidPlan() {
    paid = true;
  }

  @Given("^у даних гри є завдання в (\\d+) різних тижнях$")
  public void taskWeeks(int weeks) {
    taskWeeks = weeks;
  }

  @Given("^дитині розповідали факти в (\\d+) різні дні останнього з цих тижнів$")
  public void factDays(int days) {
    factDays = days;
  }

  @Then("^дані гри доводять (\\d+) днів гри$")
  public void seenDays(int expected) {
    // The weeks end with the one before TODAY's; the facts fall on its first days.
    LocalDate monday = TODAY.minusWeeks(1).with(DayOfWeek.MONDAY);
    Set<String> weeks = new HashSet<>();
    for (int i = 0; i < taskWeeks; i++) weeks.add(com.pulsarkids.api.common.time.Weeks.key(monday.minusWeeks(i).atStartOfDay(ZONE).toInstant(), ZONE));
    Set<LocalDate> told = new HashSet<>();
    for (int i = 0; i < factDays; i++) told.add(monday.plusDays(i));
    assertEquals(expected, Programmes.seenPlayDays(weeks, told, ZONE));
  }

  private Programmes.Letter decide() {
    Instant now = now();
    Instant created = now.minus(Duration.ofDays(60));
    Instant quiet = quietDays == null ? created : now.minus(Duration.ofDays(quietDays));
    boolean consented = Engagement.consented(new Engagement.Account(Engagement.ASKED_SINCE.plus(Duration.ofDays(1)), country, ZONE, offers, disabled, consentAt));
    // `ProgrammeLetters` passes a paid family by (`Programmes.free`) before it asks the rules.
    boolean free = Programmes.free(paid ? tier : PlanTier.FREE);
    Programmes.Family family = new Programmes.Family(free && Programmes.wanted(switchedOn, offers, confirmed, disabled, consented),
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
    if (template.startsWith(com.pulsarkids.api.mail.core.Rhythm.PREFIX)) {
      com.pulsarkids.api.mail.core.Rhythm.Letter letter = decideRhythm();
      assertEquals(template, letter == null ? null : letter.template());
      return;
    }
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
    paid = !Programmes.free(tier);
  }

  private static Discover.Usage with(Discover.Usage u, String what, boolean value) {
    return new Discover.Usage("goal".equals(what) ? value : u.goal(), u.children(), "limits".equals(what) ? value : u.limitsChanged(),
        "weather".equals(what) ? value : u.weatherNoted(), "quick".equals(what) ? value : u.quickAccess(), "theme".equals(what) ? value : u.themePicked(),
        u.report(), u.companionChanged(), u.voiceChanged(), u.galaxies());
  }

  private Discover.Family discoverFamily() {
    boolean consented = Engagement.consented(new Engagement.Account(Engagement.ASKED_SINCE.plus(Duration.ofDays(1)), country, ZONE, offers, disabled, consentAt));
    return new Discover.Family(Programmes.wanted(discoverOn, offers, confirmed, disabled, consented), paid, ZONE, discoverPlay == null ? null : now().minus(discoverPlay), discoverAt, discoverSent,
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

  private static String uk(String key) {
    return com.pulsarkids.api.support.MessageFiles.all(com.pulsarkids.api.model.Lang.UK).getProperty(key);
  }

  @When("власник відкриває таймлайн листів родини")
  public void timeline() {
    // The timeline's source of DISCOVER asks `Discover.next` (mail/timeline/source/DiscoverProgrammeLetters).
  }

  @Then("^на ньому запланований лист DISCOVER через (\\d+) днів, увечері за часом родини$")
  public void planned(int days) {
    Instant at = Discover.next(discoverFamily(), discoverPool(), now(), now().plus(Duration.ofDays(30)));
    assertEquals(today.plusDays(days), at == null ? null : at.atZone(ZONE).toLocalDate());
    assertTrue(Programmes.evening(at, ZONE), at.toString());
  }

  private JsonNode put(boolean on) throws Exception {
    return put(MailRoutes.ADMIN_DISCOVER, on);
  }

  private JsonNode put(String route, boolean on) throws Exception {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + route))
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

  // ---- PLAN_RHYTHM (plan-rhythm-programme.feature) ----

  @Given("власник увімкнув програму PLAN_RHYTHM")
  public void rhythmOn() {
    rhythmOn = true;
  }

  @Given("власник вимкнув програму PLAN_RHYTHM")
  public void rhythmOff() {
    rhythmOn = false;
  }

  @Given("^діти родини грали в дні: (.+)$")
  public void playedOn(String days) {
    playedDaysAgo = new java.util.TreeSet<>();
    if ("ніколи".equals(days.trim())) return;
    for (String one : days.split(",\\s*")) playedDaysAgo.add(Integer.parseInt(one.trim().split(" ")[0]));
  }

  @Given("^до списання за план (\\d+) (?:день|дні|днів)$")
  public void renewalIn(int days) {
    renewalDays = days;
  }

  @Given("^план (продовжиться|скасовано з кінцем періоду)$")
  public void renews(String how) {
    if (!"продовжиться".equals(how)) renewalDays = null;
  }

  @Given("^у цьому періоді оплати лист етапу renewal (був|не був)$")
  public void renewalSent(String was) {
    if ("був".equals(was)) rhythmStages.put(com.pulsarkids.api.mail.model.programmes.RhythmStage.RENEWAL, now().minus(Duration.ofDays(1)));
  }

  @Given("^в цьому затишші родині вже пішли етапи: (.+)$")
  public void stagesThisQuiet(String stages) {
    if ("жодного".equals(stages.trim())) return;
    Instant quiet = lastPlayRhythm();
    Instant at = (quiet == null ? now().minus(Duration.ofDays(60)) : quiet).plus(Duration.ofHours(1));
    for (String one : stages.split(",\\s*")) rhythmStages.put(stageOf(one), at);
  }

  @Given("^у попередньому затишші родині пішли етапи (.+)$")
  public void stagesBefore(String stages) {
    for (String one : stages.split(",\\s*")) rhythmStages.put(stageOf(one), now().minus(Duration.ofDays(20)));
  }

  @Given("^потім діти пограли, а тепер знову не грають (\\d+) днів$")
  public void playedAgain(int days) {
    discoverPlay = Duration.ofDays(days);
    playedDaysAgo = null;
  }

  @Given("^попередній лист етапу (rare|regular) був (ніколи|\\d+ (?:день|дні|днів) тому)$")
  public void stageLetter(String stage, String when) {
    if (Character.isDigit(when.charAt(0))) rhythmStages.put(stageOf(stage), now().minus(Duration.ofDays(Integer.parseInt(when.split(" ")[0]))));
  }

  @Given("^діти родини грали в ([a-z0-9-]+)(?: і ([a-z0-9-]+))?$")
  public void playedGames(String first, String second) {
    for (String slug : java.util.Arrays.asList(first, second)) if (slug != null) rhythmPlayed.put(com.pulsarkids.api.mail.core.Rhythm.gameOf(slug), today);
  }

  @Given("^діти родини грали в (\\S+) (\\d+) днів тому, а в (\\S+) (\\d+) днів тому$")
  public void playedGamesAgo(String first, int firstAgo, String second, int secondAgo) {
    rhythmPlayed.put(com.pulsarkids.api.mail.core.Rhythm.gameOf(first), today.minusDays(firstAgo));
    rhythmPlayed.put(com.pulsarkids.api.mail.core.Rhythm.gameOf(second), today.minusDays(secondAgo));
  }

  @Given("^родина на плані (\\S+), у якому немає (\\S+)$")
  public void planWithout(String plan, String slug) {
    onPlan(plan);
    rhythmOpen = new java.util.LinkedHashSet<>(com.pulsarkids.api.core.content.GameIndex.ids());
    rhythmOpen.remove(com.pulsarkids.api.mail.core.Rhythm.gameOf(slug));
  }

  @Given("^родині йде лист етапу (\\S+)$")
  public void letterOfStage(String stage) {
    quietAgain = stageOf(stage).ordinal();
  }

  private com.pulsarkids.api.mail.model.programmes.RhythmStage stageOf(String wire) {
    return java.util.Objects.requireNonNull(com.pulsarkids.api.model.Wire.of(com.pulsarkids.api.mail.model.programmes.RhythmStage.class, wire.trim()), wire);
  }

  private Instant lastPlayRhythm() {
    if (playedDaysAgo != null) return playedDaysAgo.isEmpty() ? null : now().minus(Duration.ofDays(java.util.Collections.min(playedDaysAgo)));
    return discoverPlay == null ? null : now().minus(discoverPlay);
  }

  private Set<LocalDate> rhythmDays() {
    Set<LocalDate> out = new java.util.TreeSet<>();
    if (playedDaysAgo != null) for (int ago : playedDaysAgo) out.add(today.minusDays(ago));
    else if (discoverPlay != null) out.add(now().minus(discoverPlay).atZone(ZONE).toLocalDate());
    return out;
  }

  private Set<String> rhythmPool() {
    boolean named = templates.stream().anyMatch((one) -> one.name().startsWith(com.pulsarkids.api.mail.core.Rhythm.PREFIX));
    return named ? com.pulsarkids.api.mail.core.Rhythm.pool(templates) : Set.of("math-shop");
  }

  private com.pulsarkids.api.mail.core.Rhythm.Family rhythmFamily() {
    boolean consented = Engagement.consented(new Engagement.Account(Engagement.ASKED_SINCE.plus(Duration.ofDays(1)), country, ZONE, offers, disabled, consentAt));
    boolean wanted = rhythmOn && !Programmes.free(tier) && Programmes.wanted(true, offers, confirmed, disabled, consented);
    return new com.pulsarkids.api.mail.core.Rhythm.Family(wanted, ZONE, now().minus(Duration.ofDays(60)), lastPlayRhythm(), rhythmDays(),
        renewalDays == null ? null : now().plus(Duration.ofDays(renewalDays)), rhythmStages, rhythmSent, rhythmPlayed, rhythmOpen, others, tips);
  }

  private com.pulsarkids.api.mail.core.Rhythm.Letter decideRhythm() {
    return com.pulsarkids.api.mail.core.Rhythm.decide(rhythmFamily(), rhythmPool(), now(), RandomGenerator.of("L64X128MixRandom"));
  }

  @Then("^лист PLAN_RHYTHM (іде|не йде)$")
  public void rhythmLetter(String expected) {
    com.pulsarkids.api.mail.core.Rhythm.Letter letter = decideRhythm();
    if (NONE.equals(expected)) assertNull(letter, () -> "a letter went: " + letter);
    else assertTrue(letter != null, "no letter");
  }

  @Then("^іде лист етапу (\\S+)$")
  public void rhythmStage(String stage) {
    com.pulsarkids.api.mail.core.Rhythm.Letter letter = decideRhythm();
    assertEquals(stageOf(stage), letter == null ? null : letter.stage());
  }

  @Then("^родина у стані (.+)$")
  public void rhythmState(String state) {
    com.pulsarkids.api.mail.model.programmes.RhythmStage stage = com.pulsarkids.api.mail.core.Rhythm.stageOf(rhythmFamily(), now());
    String got = stage == null ? "немає" : stage.quiet() ? "A — затихли" : switch (stage) {
      case RARE -> "B — грають рідко";
      case REGULAR -> "C — грають регулярно";
      default -> "D — скоро продовження";
    };
    assertEquals(state.trim(), got);
  }

  @Then("у листі немає промокоду й знижки")
  public void noDiscount() throws Exception {
    assertEquals(com.pulsarkids.api.mail.model.programmes.RhythmStage.RENEWAL, decideRhythm().stage());
    for (String lang : List.of("", "_uk", "_pl")) {
      Properties words = words(lang);
      for (int variant = 1; variant <= com.pulsarkids.api.mail.model.programmes.RhythmStage.VARIANTS; variant++) {
        String text = (words.getProperty(com.pulsarkids.api.mail.model.programmes.RhythmStage.RENEWAL.hookKey(variant)) + " "
            + words.getProperty(com.pulsarkids.api.mail.model.programmes.RhythmStage.RENEWAL.subjectKey(variant))).toLowerCase(java.util.Locale.ROOT);
        for (String banned : List.of("%", "знижк", "промокод", "discount", "promo", "zniżk", "rabat", "kod")) assertTrue(!text.contains(banned), text);
      }
    }
  }

  @Then("^лист має HOOK і SUBJECT_HOOK одного з варіантів стану (\\S+) мовою кабінету$")
  public void hooks(String stage) throws Exception {
    for (String lang : List.of("", "_uk", "_pl")) {
      Properties words = words(lang);
      for (int variant = 1; variant <= com.pulsarkids.api.mail.model.programmes.RhythmStage.VARIANTS; variant++) {
        assertTrue(words.getProperty(stageOf(stage).hookKey(variant)) != null, stage + lang);
        assertTrue(words.getProperty(stageOf(stage).subjectKey(variant)) != null, stage + lang);
      }
    }
  }

  @Then("у листі немає імені дитини")
  public void noName() throws Exception {
    com.pulsarkids.api.mail.model.programmes.RhythmStage stage = com.pulsarkids.api.mail.model.programmes.RhythmStage.values()[quietAgain];
    for (String lang : List.of("", "_uk", "_pl")) {
      Properties words = words(lang);
      for (int variant = 1; variant <= com.pulsarkids.api.mail.model.programmes.RhythmStage.VARIANTS; variant++) {
        assertTrue(!words.getProperty(stage.hookKey(variant)).contains("{"), "a hole in " + stage.hookKey(variant));
      }
    }
  }

  @When("власник вмикає програму PLAN_RHYTHM")
  public void switchRhythmOn() throws Exception {
    switched = true;
    switchedRoute = MailRoutes.ADMIN_PLAN_RHYTHM;
    answer = put(MailRoutes.ADMIN_PLAN_RHYTHM, true);
  }

  @Then("^на ньому запланований лист етапу (\\S+) через (\\d+) (?:день|дні|днів), увечері за часом родини$")
  public void rhythmPlanned(String stage, int days) {
    com.pulsarkids.api.mail.core.Rhythm.Planned next = com.pulsarkids.api.mail.core.Rhythm.next(rhythmFamily(), rhythmPool(), now(), now().plus(Duration.ofDays(30)));
    assertEquals(stageOf(stage), next == null ? null : next.stage());
    assertEquals(today.plusDays(days), next.at().atZone(ZONE).toLocalDate());
    assertTrue(Programmes.evening(next.at(), ZONE), next.at().toString());
  }

  /** Every text of a language by its files' suffix: "" English, "_uk", "_pl". */
  private static Properties words(String lang) {
    com.pulsarkids.api.model.Lang of = lang.isEmpty() ? com.pulsarkids.api.model.Lang.FALLBACK : com.pulsarkids.api.model.Wire.of(com.pulsarkids.api.model.Lang.class, lang.substring(1));
    return com.pulsarkids.api.support.MessageFiles.all(of);
  }

  private static InfoProgramme programmeOf(String name) {
    return Arrays.stream(InfoProgramme.values()).filter((one) -> one.getPrefix().equals(name + "-")).findFirst().orElseThrow();
  }
}
