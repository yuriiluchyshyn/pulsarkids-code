package com.pulsarkids.api.support;

import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.service.brevo.BrevoLists;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import java.util.EnumSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/**
 * Brevo's lists for the scenarios that do not start the stand-in Brevo (`BrevoSteps`): the families' switches in
 * memory, as Brevo would keep them. Where a scenario started Brevo (`Brevo.on()`), the real `MailSwitches` asks it.
 */
@TestConfiguration
public class StubSwitches {
  /** The lists by address; an address not here is a contact Brevo does not have yet. */
  public static final Map<String, Set<MailSwitch>> LISTS = new ConcurrentHashMap<>();
  public static final Set<String> BLOCKED = ConcurrentHashMap.newKeySet();

  public static void clear() {
    LISTS.clear();
    BLOCKED.clear();
  }

  /** Sets an account's switches the way the cabinet would: in Brevo's lists (or this stand-in of them). */
  public static void set(MailSwitches switches, com.pulsarkids.api.data.account.ParentRepository parents, int parentId, Map<MailSwitch, Boolean> changes) {
    switches.set(parents.findById(parentId).orElseThrow(), changes);
  }

  /** The account's switches as Brevo (or this stand-in) has them. */
  public static Set<MailSwitch> of(MailSwitches switches, com.pulsarkids.api.data.account.ParentRepository parents, int parentId) {
    switches.forget();
    return switches.of(parents.findById(parentId).orElseThrow());
  }

  private static String key(String email) {
    return email.strip().toLowerCase(Locale.ROOT);
  }

  @Bean
  @Primary
  MailSwitches stubSwitches(BrevoLists lists) {
    return new MailSwitches(lists) {
      @Override
      public Set<MailSwitch> of(Parent parent) {
        if (Brevo.on()) return super.of(parent);
        if (parent.getEmail() == null) return EnumSet.noneOf(MailSwitch.class);
        Set<MailSwitch> in = LISTS.get(key(parent.getEmail()));
        Set<MailSwitch> on = in == null ? seed(parent) : EnumSet.copyOf(in.isEmpty() ? EnumSet.noneOf(MailSwitch.class) : in);
        if (BLOCKED.contains(key(parent.getEmail()))) on.removeIf(MailSwitch::campaign);
        return on;
      }

      @Override
      public boolean peek(Parent parent, MailSwitch kind) {
        return Brevo.on() ? super.peek(parent, kind) : of(parent).contains(kind);
      }

      @Override
      public void set(Parent parent, Map<MailSwitch, Boolean> changes) {
        if (Brevo.on()) {
          super.set(parent, changes);
          return;
        }
        if (parent.getEmail() == null || changes.isEmpty()) return;
        Set<MailSwitch> in = LISTS.computeIfAbsent(key(parent.getEmail()), (k) -> {
          Set<MailSwitch> seed = ConcurrentHashMap.newKeySet();
          seed.addAll(seed(parent));
          return seed;
        });
        changes.forEach((kind, on) -> {
          if (on) in.add(kind);
          else in.remove(kind);
        });
      }

      @Override
      public boolean knows(Parent parent) {
        return Brevo.on() ? super.knows(parent) : parent.getEmail() != null && LISTS.containsKey(key(parent.getEmail()));
      }

      @Override
      public void block(String email) {
        if (Brevo.on()) super.block(email);
        else BLOCKED.add(key(email));
      }
    };
  }
}
