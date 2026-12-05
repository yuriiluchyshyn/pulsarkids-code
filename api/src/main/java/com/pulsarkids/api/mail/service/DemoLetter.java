package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.DemoService;
import com.pulsarkids.api.service.Messages;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

/**
 * «Ви почали демо» — the one letter a demo account gets (`email-demo-access.feature`): what the free plan gives, the
 * way to the parents' area, one quiet line about Family, and «it was not you? ignore it». Sent at once; a refusal is
 * only written down — the demo goes on without it.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DemoLetter {
  /** The template's alias in Resend, by language (`pulsar-kids-mail-templates/resend/demo-started.<lang>.html`). */
  private static final String TEMPLATE = "demo-started-";

  private final MailSender sender;
  private final Messages messages;

  @EventListener
  public void begun(DemoService.DemoBegun demo) {
    send(demo.parent(), demo.lang());
  }

  public void send(Parent parent, Lang lang) {
    if (!MailOutbox.sendingOn()) return;
    try {
      // The button signs the parents in to the demo itself — no sign-in page (`DemoService.resume`).
      String cabinet = MailLinks.demo(parent.getId());
      sender.sendTemplate(MailKind.DEMO, parent.getEmail(), TEMPLATE + lang.wire(), Map.of("CABINET_URL", cabinet),
          messages.text(MailText.DEMO_SUBJECT.getKey(), lang), messages.text(MailText.DEMO_TEXT.getKey(), lang, cabinet));
    } catch (RuntimeException err) {
      log.error("[mail] demo letter to account {} not sent: {}", parent.getId(), err.getMessage());
    }
  }
}
