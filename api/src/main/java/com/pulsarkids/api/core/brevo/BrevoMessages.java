package com.pulsarkids.api.core.brevo;

import static com.pulsarkids.api.core.brevo.BrevoWords.EMAIL;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.net.HttpMethod;
import com.pulsarkids.api.common.text.Urls;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * What is sent through Brevo: a letter, a letter of a template, one cancelled, and the events that start Brevo's
 * automations.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoMessages {


  private static final String EVENT_NAME = "event_name";

  private static final String IDENTIFIERS = "identifiers";

  private static final String EMAIL_ID = "email_id";

  private static final String EVENT_PROPERTIES = "event_properties";

  private static final String TO = "to";

  private static final String TEMPLATE_ID = "templateId";

  private static final String PARAMS = "params";

  private static final String MESSAGE_ID = "messageId";

  /** Tells Brevo something happened to a contact: its automations that start with this event start. */
  public static void track(String email, String event, Map<String, Object> properties) {
    Brevo.call(HttpMethod.POST, BrevoPath.EVENTS.getPath(), Json.map(EVENT_NAME, event, IDENTIFIERS, Json.map(EMAIL_ID, email), EVENT_PROPERTIES, properties));
  }

  /** Sends one letter as Brevo's API takes it (`POST /smtp/email`); answers Brevo's id of it. */
  public static String sendMail(Map<String, Object> letter) {
    return Json.text(Brevo.call(HttpMethod.POST, BrevoPath.SEND.getPath(), letter).get(MESSAGE_ID));
  }

  /** A letter scheduled for later is not sent. */
  public static void cancelMail(String messageId) {
    Brevo.call(HttpMethod.DELETE, BrevoPath.SEND.getPath() + "/" + Urls.encode(messageId), null);
  }

  /** Sends a letter made of a Brevo template, filled with `params`; answers Brevo's id of the letter. */
  public static String sendTemplate(String to, long templateId, Map<String, Object> params) {
    JsonNode sent = Brevo.call(HttpMethod.POST, BrevoPath.SEND.getPath(), Json.map(TO, List.of(Json.map(EMAIL, to)), TEMPLATE_ID, templateId, PARAMS, params));
    return Json.text(sent.get(MESSAGE_ID));
  }
}
