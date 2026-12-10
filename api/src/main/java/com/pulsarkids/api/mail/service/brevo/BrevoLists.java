package com.pulsarkids.api.mail.service.brevo;

import com.pulsarkids.api.core.brevo.BrevoContactLists;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import java.util.EnumMap;
import java.util.Map;
import org.springframework.stereotype.Component;

/** Brevo's id of each of our lists (`BrevoList`), in the folder «Pulsar Kids»: made where missing, once a run. */
@Component
public class BrevoLists {
  private final Map<BrevoList, Long> ids = new EnumMap<>(BrevoList.class);

  public synchronized long id(BrevoList list) {
    if (ids.isEmpty()) {
      long folder = BrevoContactLists.folder(BrevoList.FOLDER);
      for (BrevoList one : BrevoList.values()) ids.put(one, BrevoContactLists.list(one.getTitle(), folder));
    }
    return ids.get(list);
  }

  /** For tests: the ids are asked again. */
  public synchronized void forget() {
    ids.clear();
  }
}
