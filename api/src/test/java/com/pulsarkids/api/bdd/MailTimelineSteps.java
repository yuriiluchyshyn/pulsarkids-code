package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.programmes.InfoProgramme;
import com.pulsarkids.api.mail.model.MailScenario;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.service.timeline.MailTimelineService;
import com.pulsarkids.api.mail.timeline.brevo.BrevoEvent;
import com.pulsarkids.api.mail.timeline.brevo.BrevoPages;
import com.pulsarkids.api.mail.timeline.MailTimeline;
import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.MailTimelineSources;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.timeline.TimelineMark;
import com.pulsarkids.api.mail.timeline.TimelineStatus;
import com.pulsarkids.api.model.Wire;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.slf4j.LoggerFactory;

/**
 * The steps of docs/specs/features/admin-mail-timeline.feature (@api): `MailTimelineBuilder` with every source of
 * `MailTimelineSources`, given the facts `MailTimelineService` would gather — Brevo's log, the contact, the rules' inputs.
 */
public class MailTimelineSteps {
  private static final ZoneId ZONE = ZoneId.of("Europe/Kyiv");
  private static final DateTimeFormatter AT = DateTimeFormatter.ofPattern("dd.MM.yyyy 'о' HH:mm");
  private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd.MM.yyyy");
  private static final Map<String, TimelineStatus> STATES = Map.of("надіслано", TimelineStatus.SENT, "не доставлено", TimelineStatus.FAILED);
  private static final Path TEMPLATES = Path.of("../pulsar-kids-mail-templates");

  private Instant createdAt;
  private final List<BrevoEvent> events = new ArrayList<>();
  /** Every template by id (copies too); the active ones by name, the oldest id. */
  private final Map<Long, String> templateNames = new HashMap<>();
  private final Map<String, Long> templates = new HashMap<>();
  private final Map<String, Long> automations = new HashMap<>();
  private long nextId;
  private final List<Instant> unsubscribed = new ArrayList<>();
  private Instant changedAt;
  private boolean programmesOn;
  private boolean offers;
  private boolean confirmed;
  private boolean disabled;
  private int playDays;
  private Instant lastPlay;
  private Set<String> startPool;
  private Set<String> startSent;
  private EngagementStatus status;
  private boolean free;
  private boolean digest;
  private boolean inactiveOn;
  private Instant lastSeen;
  private Set<MailSwitch> subscriptions;
  private MailTimeline timeline;
  private MailTimelineService.Unavailable failure;
  private ListAppender<ILoggingEvent> logged;

  @Before
  public void reset() {
    events.clear();
    templateNames.clear();
    templates.clear();
    automations.clear();
    nextId = 1;
    unsubscribed.clear();
    changedAt = null;
    programmesOn = false;
    offers = false;
    confirmed = true;
    disabled = false;
    playDays = 0;
    lastPlay = null;
    startPool = new LinkedHashSet<>();
    startSent = new LinkedHashSet<>();
    status = null;
    free = true;
    digest = false;
    inactiveOn = false;
    lastSeen = null;
    subscriptions = EnumSet.noneOf(MailSwitch.class);
    timeline = null;
    failure = null;
    long automation = 1;
    for (BrevoList list : BrevoList.values()) automations.put(list.getTitle(), automation++);
  }

  private static Instant at(String text) {
    return LocalDateTime.parse(text.trim(), AT).atZone(ZONE).toInstant();
  }

  private long template(String name) {
    Long known = templates.get(name);
    if (known != null) return known;
    long id = nextId++;
    templates.put(name, id);
    templateNames.put(id, name);
    return id;
  }

  // ---- given ----

  @Given("^акаунт родини з Києва зареєстровано (.+)$")
  public void registered(String when) {
    createdAt = at(when);
  }

  @Given("^журнал Brevo має для родини лист шаблону «(.+)» (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d) з подією «(.+)»$")
  public void letterOf(String name, String when, String event) {
    long id = template(name);
    String message = "<m" + events.size() + "@brevo>";
    events.add(new BrevoEvent("requests", at(when), name, id, message, null));
    events.add(new BrevoEvent(event, at(when).plusSeconds(5), name, id, message, event));
  }

  @Given("^журнал Brevo має для родини лист копії шаблону «(.+)» (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d) з подією «(.+)»$")
  public void letterOfCopy(String name, String when, String event) {
    template(name);
    long copy = nextId++;
    templateNames.put(copy, name);
    events.add(new BrevoEvent(event, at(when), name, copy, "<copy@brevo>", null));
  }

  @Given("^журнал Brevo має для родини лист без шаблону з темою «(.+)» (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d)$")
  public void letterWithout(String subject, String when) {
    events.add(new BrevoEvent("delivered", at(when), subject, null, "<own@brevo>", null));
  }

  @Given("^Brevo знає, що (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d) родина (.+)$")
  public void happened(String when, String what) {
    switch (what) {
      case "відписалась за посиланням у листі" -> unsubscribed.add(at(when));
      case "змінила розсилки в кабінеті" -> changedAt = at(when);
      case "позначила лист як спам" -> events.add(new BrevoEvent("spam", at(when), "Лист", template("ENGAGEMENT-day-one"), "<spam@brevo>", null));
      default -> throw new IllegalArgumentException(what);
    }
  }

  @Given("інформаційні програми увімкнено, а родина з підтвердженою поштою хоче порад і пропозицій")
  public void programmes() {
    programmesOn = true;
    offers = true;
    confirmed = true;
  }

  @Given("^в START_PROGRAM (\\d+) теми, ще не надіслані родині$")
  public void topics(int count) {
    for (int i = 1; i <= count; i++) startPool.add("topic-" + i);
  }

  @Given("^діти грали в (\\d+) день, востаннє (.+)$")
  public void played(int days, String when) {
    playDays = days;
    lastPlay = at(when);
  }

  @Given("інформаційні програми вимкнено")
  public void programmesOff() {
    programmesOn = false;
  }

  @Given("родина не хоче порад і пропозицій")
  public void noOffers() {
    offers = false;
  }

  @Given("пошту родини не підтверджено")
  public void unconfirmed() {
    confirmed = false;
  }

  @Given("акаунт родини вимкнено")
  public void disabled() {
    disabled = true;
  }

  @Given("усі теми START_PROGRAM родина вже отримала")
  public void allSent() {
    startSent.addAll(startPool);
  }

  @Given("^у контакта ENGAGEMENT_LETTER_STATUS = \"(.+)\"$")
  public void status(String value) {
    status = Wire.of(EngagementStatus.class, value);
    assertNotNull(status, value);
  }

  @Given("родина на платному плані")
  public void paying() {
    free = false;
  }

  @Given("тижневий звіт родині йде")
  public void digest() {
    digest = true;
  }

  @Given("^листи неактивним акаунтам увімкнено, а востаннє родина заходила (.+)$")
  public void seen(String when) {
    inactiveOn = true;
    lastSeen = at(when);
  }

  @Given("^у Brevo активні шаблони (.+)$")
  public void activeTemplates(String names) {
    for (String one : names.split(",\\s*")) template(one.replace("«", "").replace("»", "").trim());
  }

  @Given("^родина в списках Brevo «(.+)» і «(.+)»$")
  public void inLists(String first, String second) {
    for (MailSwitch one : MailSwitch.values()) {
      if (one.getList().getTitle().equals(first) || one.getList().getTitle().equals(second)) subscriptions.add(one);
    }
  }

  // ---- when ----

  @When("^власник відкриває таймлайн листів акаунта (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d)$")
  public void open(String when) {
    Instant now = at(when);
    boolean wanted = Programmes.wanted(programmesOn, offers, confirmed, disabled, true);
    Programmes.Family family = new Programmes.Family(wanted, createdAt, lastPlay, playDays, ZONE, null, startSent, null, Set.of(), null);
    TimelineFacts facts = TimelineFacts.builder()
        .now(now).until(now.plus(MailTimelineService.AHEAD)).zone(ZONE).contactId(42L)
        .events(events).unsubscribed(unsubscribed).subscriptionsChangedAt(changedAt).subscriptionsChange(changedAt == null ? null : "news:off")
        .templateNames(templateNames).templates(templates).automations(automations)
        .subscriptions(subscriptions)
        .family(family).topics(Map.of(InfoProgramme.START, startPool, InfoProgramme.RETURN, Set.of("r-1")))
        .free(free).engagementStatus(status).engagementBegan(createdAt)
        .digest(digest).confirmed(confirmed).disabled(disabled)
        .inactiveOn(inactiveOn).lastSeen(lastSeen)
        .build();
    timeline = MailTimelineBuilder.of(facts).from(MailTimelineSources.ALL).build();
  }

  @When("власник відкриває таймлайн листів акаунта, а Brevo не відповідає")
  public void openUnreachable() {
    Logger logger = (Logger) LoggerFactory.getLogger(MailTimelineService.class);
    logged = new ListAppender<>();
    logged.start();
    logger.addAppender(logged);
    try {
      failure = assertThrows(MailTimelineService.Unavailable.class, () -> MailTimelineService.fromBrevo(7, () -> {
        throw new IllegalStateException("brevo_unreachable: connection refused");
      }));
    } finally {
      logger.detachAppender(logged);
    }
  }

  // ---- then ----

  private List<MailTimelineItem> planned(MailScenario scenario) {
    return timeline.items().stream().filter((one) -> one.status() == TimelineStatus.PLANNED && one.scenario() == scenario).toList();
  }

  private MailTimelineItem letter(String name, String when) {
    Instant at = at(when);
    return timeline.items().stream().filter((one) -> name.equals(one.name()) && at.equals(one.at())).findFirst()
        .orElseThrow(() -> new AssertionError("no «" + name + "» at " + when + " in " + timeline.items()));
  }

  private MailTimelineItem lastSeenLetter;

  @Then("^на таймлайні лист «(.+)» (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d) зі станом «(.+)» і сценарієм «(.+)»$")
  public void hasLetter(String name, String when, String state, String scenario) {
    lastSeenLetter = letter(name, when);
    assertEquals(STATES.get(state), lastSeenLetter.status());
    assertEquals(MailScenario.valueOf(scenario), lastSeenLetter.scenario());
  }

  @Then("цей лист веде на свій шаблон у Brevo")
  public void leadsToTemplate() {
    assertEquals(BrevoPages.template(templates.get(lastSeenLetter.name())), lastSeenLetter.url());
  }

  @Then("^на таймлайні позначка «(.+)» (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d)$")
  public void hasMark(String mark, String when) {
    Instant at = at(when);
    assertTrue(timeline.items().stream().anyMatch((one) -> one.status() == TimelineStatus.MARK && one.note() == Wire.of(TimelineMark.class, mark) && at.equals(one.at())),
        timeline.items().toString());
  }

  @Then("^таймлайн каже «(.+)»$")
  public void says(String code) {
    assertTrue(failure.getMessage().startsWith(code), failure.getMessage());
  }

  @Then("в журналі сервера помилка про таймлайн")
  public void errorLogged() {
    assertTrue(logged.list.stream().anyMatch((e) -> e.getLevel() == Level.ERROR && e.getFormattedMessage().contains("timeline")), logged.list.toString());
  }

  @Then("^на таймлайні (орієнтовно )?заплановано листи (START_PROGRAM|ENGAGEMENT): (.+)$")
  public void plannedAt(String about, String scenario, String times) {
    List<Instant> expected = new ArrayList<>();
    for (String one : times.split(",\\s*")) expected.add(at(one));
    List<MailTimelineItem> got = planned(MailScenario.valueOf(scenario));
    assertEquals(expected, got.stream().map(MailTimelineItem::at).toList());
    for (MailTimelineItem one : got) assertEquals(about != null, one.approximate(), one.toString());
  }

  @Then("^кожен лист START_PROGRAM позначено «(.+)»$")
  public void notedAll(String note) {
    for (MailTimelineItem one : planned(MailScenario.START_PROGRAM)) assertEquals(Wire.of(TimelineMark.class, note), one.note());
  }

  @Then("на таймлайні немає запланованих листів START_PROGRAM і RETURN_PROGRAM")
  public void noProgrammes() {
    assertTrue(planned(MailScenario.START_PROGRAM).isEmpty() && planned(MailScenario.RETURN_PROGRAM).isEmpty(), timeline.items().toString());
  }

  @Then("^на таймлайні немає запланованих листів (ENGAGEMENT|INACTIVE)$")
  public void noneOf(String scenario) {
    assertTrue(planned(MailScenario.valueOf(scenario)).isEmpty(), timeline.items().toString());
  }

  @Then("кожен лист ENGAGEMENT веде на свій сценарій «Залучення · день N» у Brevo")
  public void engagementLinks() {
    List<MailTimelineItem> got = planned(MailScenario.ENGAGEMENT);
    assertFalse(got.isEmpty());
    for (MailTimelineItem one : got) {
      String day = switch (one.name()) {
        case "ENGAGEMENT-day-three" -> "3";
        case "ENGAGEMENT-day-seven" -> "7";
        case "ENGAGEMENT-day-fourteen" -> "14";
        default -> throw new AssertionError(one.name());
      };
      assertEquals(BrevoPages.automation(automations.get("Залучення · день " + day)), one.url());
    }
  }

  @Then("^на таймлайні заплановано лист WEEKLY_REPORT (\\d\\d\\.\\d\\d\\.\\d{4} о \\d\\d:\\d\\d)$")
  public void report(String when) {
    Instant at = at(when);
    assertTrue(planned(MailScenario.WEEKLY_REPORT).stream().anyMatch((one) -> at.equals(one.at())), timeline.items().toString());
  }

  @Then("^наступний лист INACTIVE очікується (\\d\\d\\.\\d\\d\\.\\d{4})$")
  public void inactiveNext(String day) {
    Instant next = timeline.next().get(MailScenario.INACTIVE);
    assertNotNull(next, timeline.next().toString());
    assertEquals(LocalDate.parse(day, DAY), next.atZone(ZONE).toLocalDate());
  }

  @Then("шаблони в картці:")
  public void templatesShown(DataTable table) {
    List<List<String>> expected = table.asLists().subList(1, table.height());
    List<List<String>> got = timeline.templates().stream()
        .map((one) -> List.of(one.name(), one.scenario().name(), one.state() == TimelineStatus.SENT ? "надіслано" : one.state() == null ? "—" : one.state().wire()))
        .toList();
    assertEquals(expected, got);
  }

  @Then("кожен шаблон у картці веде на себе в Brevo")
  public void templateLinks() {
    for (MailTimeline.Template one : timeline.templates()) assertEquals(BrevoPages.template(templates.get(one.name())), one.url());
  }

  @Then("розсилки акаунта:")
  public void mailings(DataTable table) {
    List<List<String>> expected = table.asLists().subList(1, table.height());
    List<List<String>> got = timeline.subscriptions().stream().map((one) -> List.of(one.title(), one.on() ? "так" : "ні")).toList();
    assertEquals(expected, got);
  }

  @Then("кожен сценарій листів родині має рівно одне джерело таймлайну")
  public void everyScenarioHasSource() {
    for (MailScenario scenario : MailScenario.values()) {
      if (!scenario.isFamily() || scenario == MailScenario.BREVO) continue;
      long sources = MailTimelineSources.ALL.stream().map(MailTimelineSource::scenarios).filter((set) -> set.contains(scenario)).count();
      assertEquals(1, sources, scenario + " needs exactly one MailTimelineSource in MailTimelineSources.ALL");
    }
  }

  @Then("кожен шаблон із pulsar-kids-mail-templates належить сценарію, а не «BREVO»")
  public void everyTemplateHasScenario() throws Exception {
    List<String> names = new ArrayList<>();
    for (JsonNode one : Json.MAPPER.readTree(Files.readString(TEMPLATES.resolve("email-templates/templates.json")))) names.add(one.path("name").asText());
    for (InfoProgramme programme : InfoProgramme.values()) {
      String file = programme == InfoProgramme.START ? "start.json" : "return.json";
      for (JsonNode one : Json.MAPPER.readTree(Files.readString(TEMPLATES.resolve("programmes/" + file)))) names.add(programme.template(one.path("slug").asText()));
    }
    assertTrue(names.size() > 20, names.toString());
    for (String name : names) assertTrue(MailScenario.ours(name), name + " has no scenario: give it a MailScenario and a MailTimelineSource");
  }
}
