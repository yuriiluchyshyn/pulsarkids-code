package com.pulsarkids.api.core.brevo;

import static com.pulsarkids.api.core.brevo.BrevoWords.PAGE;
import static com.pulsarkids.api.core.brevo.BrevoWords.ID;
import static com.pulsarkids.api.core.brevo.BrevoWords.NAME;

import static com.pulsarkids.api.core.brevo.BrevoWords.BLOCKED;
import static com.pulsarkids.api.core.brevo.BrevoWords.EMAIL;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.net.HttpMethod;
import com.pulsarkids.api.common.text.Urls;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Brevo's contacts: the attributes they carry, a contact saved, read, blocked or deleted, and the page of one in
 * Brevo's app.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoContacts {


  private static final String TYPE = "type";

  private static final String ATTRS = "attributes";

  private static final String LIST_IDS = "listIds";

  private static final String UNLINK = "unlinkListIds";

  private static final String UPDATE_ENABLED = "updateEnabled";

  private static final String CONTACT_PAGE = "https://app.brevo.com/contact/index/";

  /** The names of the contact attributes Brevo has (upper case, as Brevo keeps them). */
  public static List<String> attributes() {
    List<String> names = new ArrayList<>();
    for (JsonNode one : Brevo.call(HttpMethod.GET, BrevoPath.ATTRIBUTES.getPath(), null).path(ATTRS)) names.add(Json.text(one.get(NAME)));
    return names;
  }

  public static void createAttribute(String name, AttributeType type) {
    Brevo.call(HttpMethod.POST, BrevoPath.NORMAL.getPath() + Urls.encode(name), Json.map(TYPE, type.wire()));
  }

  /** Makes or updates a contact: its attributes, the lists it joins and the lists it leaves. */
  public static void saveContact(String email, Map<String, Object> attributes, List<Long> join, List<Long> leave) {
    Map<String, Object> body = Json.map(EMAIL, email, ATTRS, attributes, UPDATE_ENABLED, true);
    if (!join.isEmpty()) body.put(LIST_IDS, join);
    if (!leave.isEmpty()) body.put(UNLINK, leave);
    Brevo.call(HttpMethod.POST, BrevoPath.CONTACTS.getPath(), body);
  }

  /** Brevo's id of the contact, or null when there is none. */
  public static Long contactId(String email) {
    JsonNode found = Brevo.callOrNull(HttpMethod.GET, BrevoPath.CONTACTS.getPath() + "/" + Urls.encode(email) + "?identifierType=email_id");
    return found == null || !found.has(ID) ? null : found.get(ID).asLong();
  }

  /** The page of the contact in Brevo's dashboard, or null (Brevo off, no contact, out of reach). */
  public static String contactPage(String email) {
    if (!Brevo.on() || email == null) return null;
    try {
      Long id = contactId(email);
      return id == null ? null : CONTACT_PAGE + id;
    } catch (RuntimeException err) {
      return null;
    }
  }

  /** Deletes the contact with what Brevo knew of it; one already gone is no error. */
  public static void deleteContact(String email) {
    Brevo.callOrNull(HttpMethod.DELETE, BrevoPath.CONTACTS.getPath() + "/" + Urls.encode(email) + "?identifierType=email_id");
  }

  /** Every contact in a list as Brevo keeps it (`email`, `attributes`, `listIds`…), by its address in lower case. */
  public static Map<String, JsonNode> contacts(long listId) {
    Map<String, JsonNode> out = new java.util.LinkedHashMap<>();
    for (int offset = 0;; offset += PAGE) {
      JsonNode contacts = Brevo.call(HttpMethod.GET, BrevoPath.LISTS.getPath() + "/" + listId + BrevoPath.CONTACTS.getPath() + "?limit=" + PAGE + "&offset=" + offset, null).path("contacts");
      for (JsonNode one : contacts) {
        String email = Json.text(one.get(EMAIL));
        if (email != null) out.put(email.toLowerCase(java.util.Locale.ROOT), one);
      }
      if (contacts.size() < PAGE) return out;
    }
  }

  /** One contact as Brevo keeps it, or null when Brevo has none. */
  public static JsonNode contact(String email) {
    return Brevo.callOrNull(HttpMethod.GET, BrevoPath.CONTACTS.getPath() + "/" + Urls.encode(email) + "?identifierType=email_id");
  }

  /** Puts an address on Brevo's blocklist: no letter of Brevo's campaigns reaches it; the contact is made if missing. */
  public static void block(String email) {
    Brevo.call(HttpMethod.POST, BrevoPath.CONTACTS.getPath(), Json.map(EMAIL, email, BLOCKED, true, UPDATE_ENABLED, true));
  }
}
