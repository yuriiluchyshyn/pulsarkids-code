package com.pulsarkids.api.core.plans;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.core.marketing.Availability;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.model.plans.PlanTier;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Map;
import org.junit.jupiter.api.Test;

class PlanRightsTest {
  private static PlanRights edit(PlanTier tier, Map<String, Object> change) {
    return PlanRights.defaults(tier).edited(Json.MAPPER.valueToTree(change));
  }

  @Test
  void everyGameThereIsIsOpenInEveryPlanAtFirst() {
    for (PlanTier tier : PlanTier.values()) for (String game : GameIndex.ids()) assertTrue(PlanRights.defaults(tier).open(game), tier + " " + game);
  }

  @Test
  void theLowerPlansHaveOneChildAndTheirOwnTimeAndTheHigherEverything() {
    for (PlanTier tier : new PlanTier[] {PlanTier.FREE, PlanTier.BASIC}) {
      PlanRights rights = PlanRights.defaults(tier);
      assertEquals(1, rights.childrenIncluded());
      assertEquals(15, rights.dailyMinutes());
      assertFalse(rights.timeControl() || rights.familyGoals() || rights.progress() || rights.customThemes() || rights.startLevel());
    }
    for (PlanTier tier : new PlanTier[] {PlanTier.FAMILY, PlanTier.MAX}) {
      PlanRights rights = PlanRights.defaults(tier);
      assertEquals(3, rights.childrenIncluded());
      assertTrue(rights.timeControl() && rights.familyGoals() && rights.progress() && rights.customThemes() && rights.startLevel());
    }
    assertTrue(PlanRights.defaults(PlanTier.MAX).unlimitedChildren());
    assertNull(PlanRights.defaults(PlanTier.MAX).view().get("childrenIncluded"));
    assertFalse(PlanRights.defaults(PlanTier.MAX).onPaywall());
    assertFalse(PlanRights.defaults(PlanTier.FREE).onSite());
  }

  @Test
  void theOwnersChoiceOfAGameHoldsAndCanBeTakenBack() {
    PlanRights closed = edit(PlanTier.FREE, Map.of("games", Map.of("history:dinosaurs", false)));
    assertFalse(closed.open("history:dinosaurs"));
    assertTrue(closed.open("math:add"));
    java.util.HashMap<String, Object> back = new java.util.HashMap<>();
    back.put("history:dinosaurs", null);
    assertTrue(closed.edited(Json.MAPPER.valueToTree(Map.of("games", back))).open("history:dinosaurs"));
  }

  @Test
  void whatCannotBeKeptIsRefusedWhole() {
    assertNull(edit(PlanTier.FREE, Map.of("games", Map.of("no:such", false))));
    assertNull(edit(PlanTier.FREE, Map.of("childrenIncluded", 0)));
    assertNull(edit(PlanTier.FREE, Map.of("childrenIncluded", 21)));
    assertNull(edit(PlanTier.FREE, Map.of("progress", "yes")));
    assertNull(edit(PlanTier.FAMILY, Map.of("timeControl", false)), "someone has to set the time");
    assertNotNull(edit(PlanTier.FAMILY, Map.of("timeControl", false, "dailyMinutes", 30)));
  }

  @Test
  void aGameTheListDoesNotKnowIsOpen() {
    assertTrue(PlanRights.defaults(PlanTier.FREE).open("new:game"));
  }

  @Test
  void aClosedGameIsToldAfterThreeTouchesAndAgainAfterThreeDays() {
    Instant now = Instant.parse("2026-12-10T18:00:00Z");
    assertFalse(LockedGames.told(2, null, now));
    assertTrue(LockedGames.told(3, null, now));
    assertFalse(LockedGames.told(3, now.minusSeconds(2 * 86_400), now));
    assertTrue(LockedGames.told(3, now.minusSeconds(3 * 86_400), now));
  }

  @Test
  void theEveningIsTheParentsOwn() {
    Instant at = Instant.parse("2026-12-10T17:30:00Z");
    assertTrue(LockedGames.evening(at, ZoneId.of("Europe/Kyiv")), "19:30");
    assertFalse(LockedGames.evening(at, ZoneId.of("Europe/Warsaw")), "18:30");
    assertTrue(LockedGames.evening(at.plusSeconds(1800), ZoneId.of("Europe/Warsaw")), "19:00");
    assertFalse(LockedGames.evening(at.plusSeconds(1800), ZoneId.of("Europe/Kyiv")), "20:00");
  }

  @Test
  void aPlanSaysHowManyGamesItOpensOfThoseOffered() {
    Map<String, Object> nothingAway = Availability.forCountry(Availability.empty(), null);
    Map<String, Object> away = Map.of("games", Map.of("hidden", java.util.List.of("math:sub"), "soon", java.util.List.of()), "galaxies", Map.of("hidden", java.util.List.of("ecology"), "soon", java.util.List.of()));
    PlanRights free = edit(PlanTier.FREE, Map.of("games", Map.of("math:add", false, "math:sub", false)));
    Map<?, ?> all = (Map<?, ?>) PlanGames.counts(PlanRights.defaults(PlanTier.BASIC), nothingAway).get("uk");
    Map<?, ?> some = (Map<?, ?>) PlanGames.counts(free, nothingAway).get("uk");
    assertEquals(all.get("all"), all.get("open"));
    assertEquals((int) all.get("open") - 2, some.get("open"));
    assertEquals(all.get("all"), some.get("all"));
    // A game put away counts nowhere, a galaxy put away takes its games and its subject with it.
    Map<?, ?> left = (Map<?, ?>) PlanGames.counts(free, away).get("uk");
    assertEquals((int) left.get("all") - 1, left.get("open"));
    assertEquals((int) all.get("topics") - 1, left.get("topics"));
    assertTrue((int) left.get("all") < (int) all.get("all") - 1);
  }

  @Test
  void aLineOfARightIsOnTheCardOnlyWhileThePlanHasIt() {
    java.util.List<String> lines = java.util.List.of("Без реклами", "{if_minutes}{minutes} на день", "{if_time}Час задаєте ви", "{if_themes} Усі теми", "{if_nothing}Обіцянка");
    assertEquals(java.util.List.of("Без реклами", "{minutes} на день"), PlanLines.shown(lines, PlanRights.defaults(PlanTier.BASIC)));
    assertEquals(java.util.List.of("Без реклами", "Час задаєте ви", "Усі теми"), PlanLines.shown(lines, PlanRights.defaults(PlanTier.FAMILY)));
    assertEquals(java.util.List.of("Без реклами", "{minutes} на день", "Усі теми"), PlanLines.shown(lines, edit(PlanTier.BASIC, Map.of("customThemes", true))));
  }

  @Test
  void aLetterSaysTheLinesWithTheirNumbersAndNoMarks() {
    java.util.List<String> lines = java.util.List.of("{if_minutes}{minutes} на день", "{if_time}Час задаєте ви", "{kids} у плані", "{open_games}: {topics}", "{keep}Якісна озвучка", "{weird} рядок", "{if_nothing}Обіцянка");
    Map<String, String> words = Map.of(PlanLines.KIDS, "3 дитини", PlanLines.OPEN_GAMES, "Усі 47 ігор", PlanLines.TOPICS, "8 тем", PlanLines.MINUTES, "15 хвилин");
    assertEquals(java.util.List.of("Час задаєте ви", "3 дитини у плані", "Усі 47 ігор: 8 тем", "Якісна озвучка"), PlanLines.said(lines, PlanRights.defaults(PlanTier.FAMILY), words));
    assertEquals(java.util.List.of("15 хвилин на день", "Якісна озвучка"), PlanLines.said(lines, PlanRights.defaults(PlanTier.BASIC), Map.of(PlanLines.MINUTES, "15 хвилин")));
    assertEquals(java.util.List.of("Якісна озвучка"), PlanLines.said(lines, null, Map.of()));
  }
}
