package com.pulsarkids.api.core.brevo;

import static com.pulsarkids.api.core.brevo.BrevoWords.BLOCKED;
import static com.pulsarkids.api.core.brevo.BrevoWords.EMAIL;
import static com.pulsarkids.api.core.brevo.BrevoWords.ID;
import static com.pulsarkids.api.core.brevo.BrevoWords.NAME;
import static com.pulsarkids.api.core.brevo.BrevoWords.PAGE;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.net.HttpMethod;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** Brevo's folders and lists of contacts, and who is in a list. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoContactLists {

  private static final String FOLDER_ID = "folderId";

  /** The id of the folder of lists with this name, made when there is none. */
  public static long folder(String name) {
    for (JsonNode one : Brevo.call(HttpMethod.GET, BrevoPath.FOLDERS.getPath() + "?limit=50", null).path("folders")) if (name.equals(Json.text(one.get(NAME)))) return one.get(ID).asLong();
    return Brevo.call(HttpMethod.POST, BrevoPath.FOLDERS.getPath(), Json.map(NAME, name)).get(ID).asLong();
  }

  /** The id of the list with this name, made in `folderId` when there is none. */
  public static long list(String name, long folderId) {
    for (JsonNode one : Brevo.call(HttpMethod.GET, BrevoPath.LISTS.getPath() + "?limit=50", null).path("lists")) if (name.equals(Json.text(one.get(NAME)))) return one.get(ID).asLong();
    return Brevo.call(HttpMethod.POST, BrevoPath.LISTS.getPath(), Json.map(NAME, name, FOLDER_ID, folderId)).get(ID).asLong();
  }

  /** Every address in a list. */
  public static List<String> listed(long listId) {
    return new ArrayList<>(members(listId).keySet());
  }

  /** Every address in a list, with whether Brevo blocks campaigns to it (`emailBlacklisted`: unsubscribed from all). */
  public static Map<String, Boolean> members(long listId) {
    Map<String, Boolean> out = new java.util.LinkedHashMap<>();
    for (int offset = 0;; offset += PAGE) {
      JsonNode page = Brevo.call(HttpMethod.GET, BrevoPath.LISTS.getPath() + "/" + listId + BrevoPath.CONTACTS.getPath() + "?limit=" + PAGE + "&offset=" + offset, null);
      JsonNode contacts = page.path("contacts");
      for (JsonNode one : contacts) out.put(Json.text(one.get(EMAIL)), one.path(BLOCKED).asBoolean(false));
      if (contacts.size() < PAGE) return out;
    }
  }
}
