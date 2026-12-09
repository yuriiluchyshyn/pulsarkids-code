package com.pulsarkids.api.mail.timeline.brevo;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** Addresses of Brevo's dashboard a point of the timeline opens. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoPages {
  private static final String APP = "https://app.brevo.com";
  /** A transactional template in Brevo's editor. */
  private static final String TEMPLATE = "https://my.brevo.com/camp/template/%d/message-setup";

  public static String contact(Long id) {
    return id == null ? null : APP + "/contact/index/" + id;
  }

  public static String template(Long id) {
    return id == null ? templates() : String.format(TEMPLATE, id);
  }

  public static String templates() {
    return APP + "/templates/listing";
  }

  public static String automation(Long id) {
    return id == null ? null : APP + "/automation/edit/" + id;
  }
}
