package com.pulsarkids.api.service.account;

import com.pulsarkids.api.core.brevo.BrevoContacts;
import com.pulsarkids.api.core.brevo.BrevoMessages;
import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.account.auth0.Auth0Users;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.account.ErasureStatus;
import com.pulsarkids.api.model.account.ErasureStep;
import com.pulsarkids.api.service.billing.subscription.erasure.StripeErasureService;
import com.pulsarkids.api.core.billing.subscription.StripeThing;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Deleting an account whole, step by step (`ErasureStep`): Stripe's subscriptions, Stripe's customers, the Auth0 users,
 * our letters to the address (the journal, the worksheets' list, other families' invitations), and last the account
 * with its children, their data, the outbox and the digests (the cascade from `wk_parents`).
 *
 * <p>Nothing about an erasure is remembered: every step's state is read afresh from the service it touches
 * (`check`), so a step is simply taken again after a failure, after it was done by hand in Stripe's or Auth0's
 * dashboard, or after the page was closed. Every step but the account can be taken alone and again; the account goes
 * last, once nothing else is left (or when the owner forces it) — after it the address is no longer known here.
 *
 * <p>Kept on purpose: the paid invoices — Stripe keeps them with a deleted customer (tax law, the privacy policy says so)
 * — and the letters written from the site («Звернення», kept 24 months).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AccountErasureService {
  private final ParentRepository parents;
  private final AccountService accounts;
  private final StripeErasureService stripeErasure;
  private final TransactionTemplate tx;

  /** The account step refused: other steps still have something (`force` deletes the account anyway). */
  public static final String STEPS_LEFT = "steps_left";

  /** One step as it stands: what is there (`items` — Stripe's and Auth0's objects; `count` — rows of ours), and why it failed. */
  public record StepView(ErasureStep step, ErasureStatus status, List<Map<String, Object>> items, Long count, String error) {
    public Map<String, Object> view() {
      return Json.map(AccountFields.STEP, step.wire(), Fields.STATUS, status.wire(), Fields.ITEMS, items, AccountFields.COUNT, count, Fields.ERROR, error);
    }
  }

  /** An erasure could not finish (`eraseAll`): the step that failed, and why. */
  public static final class Refused extends RuntimeException {
    private final transient ApiError error;

    Refused(ApiError error, String why) {
      super(why);
      this.error = error;
    }

    public ApiError error() {
      return error;
    }
  }

  private record Who(int id, String email) {}

  private Who who(int parentId) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    return parent == null ? null : new Who(parentId, parent.getEmail() == null ? "" : parent.getEmail().strip().toLowerCase(Locale.ROOT));
  }

  /** The address of an account; null — no such account. */
  public String emailOf(int parentId) {
    Who who = who(parentId);
    return who == null ? null : who.email();
  }

  /** Every step as it stands; null — no such account (deleted already). */
  public List<StepView> plan(int parentId) {
    Who who = who(parentId);
    if (who == null) return null;
    List<StepView> steps = new ArrayList<>();
    for (ErasureStep step : ErasureStep.values()) steps.add(check(who, step));
    return steps;
  }

  /** What a step still has, read afresh. Never throws: a service that cannot be asked makes the step `failed`. */
  private StepView check(Who who, ErasureStep step) {
    try {
      return switch (step) {
        case STRIPE_SUBSCRIPTIONS -> stripeView(step, stripeErasure.subscriptionsOf(who.id()));
        case STRIPE_CUSTOMERS -> stripeView(step, stripeErasure.customersOf(who.id()));
        case AUTH0 -> {
          if (!Auth0Users.enabled()) yield new StepView(step, ErasureStatus.OFF, List.of(), null, "auth0_mgmt_not_configured");
          List<Map<String, Object>> users = Auth0Users.find(who.email()).stream().map((id) -> Json.map(Fields.ID, id)).toList();
          yield new StepView(step, users.isEmpty() ? ErasureStatus.DONE : ErasureStatus.PENDING, users, null, null);
        }
        case BREVO -> {
          if (!Brevo.configured()) yield new StepView(step, ErasureStatus.OFF, List.of(), null, "brevo_not_configured");
          boolean there = !who.email().isEmpty() && BrevoContacts.contactId(who.email()) != null;
          yield new StepView(step, there ? ErasureStatus.PENDING : ErasureStatus.DONE, there ? List.of(Json.map(Fields.EMAIL, who.email())) : List.of(), null, null);
        }
        case LETTERS -> counted(step, tx.execute((s) -> parents.countLetters(who.id(), who.email())));
        case INVITATIONS -> counted(step, tx.execute((s) -> parents.countInvitations(who.id(), who.email())));
        case ACCOUNT -> {
          Object[] row = tx.execute((s) -> parents.cascadeOf(who.id()).get(0));
          List<Map<String, Object>> what = List.of(Json.map(
              Fields.EMAIL, who.email(),
              Fields.CHILDREN, ((Number) row[0]).longValue(),
              AccountFields.LETTERS, ((Number) row[1]).longValue(),
              AccountFields.DIGESTS, ((Number) row[2]).longValue()));
          yield new StepView(step, ErasureStatus.PENDING, what, null, null);
        }
      };
    } catch (Exception err) {
      log.error("[erase] step {} of account {} not read: {}", step.wire(), who.id(), err.getMessage());
      return new StepView(step, ErasureStatus.FAILED, List.of(), null, err.getMessage());
    }
  }

  private static StepView stripeView(ErasureStep step, List<StripeThing> things) {
    List<Map<String, Object>> items = things.stream()
        .map((t) -> Json.map(Fields.MODE, t.mode(), Fields.ID, t.id(), Fields.STATUS, t.status(), Fields.ERROR, t.error()))
        .toList();
    String errors = things.stream().filter((t) -> t.error() != null).map((t) -> t.mode() + " " + t.id() + ": " + t.error()).collect(Collectors.joining("; "));
    ErasureStatus status = !errors.isEmpty() ? ErasureStatus.FAILED : things.stream().anyMatch(StripeThing::alive) ? ErasureStatus.PENDING : ErasureStatus.DONE;
    return new StepView(step, status, items, null, errors.isEmpty() ? null : errors);
  }

  private static StepView counted(ErasureStep step, Long count) {
    long n = count == null ? 0 : count;
    return new StepView(step, n > 0 ? ErasureStatus.PENDING : ErasureStatus.DONE, List.of(), n, null);
  }

  /**
   * Take one step, then read it again. A step that failed comes back `failed` with Stripe's or Auth0's own words;
   * the account step refuses (`steps_left`) while another step still has something, unless `force`.
   * Null — no such account.
   */
  public StepView run(int parentId, ErasureStep step, boolean force) {
    Who who = who(parentId);
    if (who == null) return null;
    if (step == ErasureStep.ACCOUNT && !force) {
      String left = leftBefore(who);
      if (!left.isEmpty()) return new StepView(step, ErasureStatus.PENDING, check(who, step).items(), null, STEPS_LEFT + ": " + left);
    }
    try {
      take(who, step);
    } catch (Exception err) {
      log.error("[erase] step {} of account {} failed: {}", step.wire(), parentId, err.getMessage());
      StepView now = check(who, step);
      return new StepView(step, ErasureStatus.FAILED, now.items(), now.count(), err.getMessage());
    }
    log.info("[erase] step {} of account {} taken", step.wire(), parentId);
    return step == ErasureStep.ACCOUNT ? new StepView(step, ErasureStatus.DONE, List.of(), null, null) : check(who, step);
  }

  /** The steps before the account that still have something (or could not be checked), by name. */
  private String leftBefore(Who who) {
    List<String> left = new ArrayList<>();
    for (ErasureStep step : ErasureStep.values()) {
      if (step == ErasureStep.ACCOUNT) continue;
      if (check(who, step).status() != ErasureStatus.DONE) left.add(step.wire());
    }
    return String.join(", ", left);
  }

  private void take(Who who, ErasureStep step) throws Exception {
    switch (step) {
      case STRIPE_SUBSCRIPTIONS -> stripeErasure.cancelAll(who.id());
      case STRIPE_CUSTOMERS -> stripeErasure.deleteCustomers(who.id());
      case AUTH0 -> {
        for (String id : Auth0Users.find(who.email())) Auth0Users.delete(id);
      }
      case BREVO -> {
        if (who.email().isEmpty()) return;
        for (String id : tx.execute((s) -> parents.recentBrevoLetters(who.id(), who.email()))) {
          try {
            BrevoMessages.cancelMail(id);
          } catch (RuntimeException sentAlready) {
            // Only a letter still waiting can be cancelled; the log below forgets the rest.
          }
        }
        Brevo.forget(who.email());
      }
      case LETTERS -> tx.executeWithoutResult((s) -> parents.forgetLetters(who.id(), who.email()));
      case INVITATIONS -> tx.executeWithoutResult((s) -> parents.forgetInvitations(who.id(), who.email()));
      case ACCOUNT -> accounts.deleteParent(who.id());
    }
  }

  /**
   * Every step in order — the parent's own «delete the account» (`DELETE /api/state`) and `DELETE /api/admin/users`.
   * Stops at the first step that fails (nothing after it is taken): Stripe → 502 `billing_unreachable`, anything else
   * → 502 `erasure_failed`. An Auth0 not set up here is passed over (logged). False — no such account.
   */
  public boolean eraseAll(int parentId) {
    if (who(parentId) == null) return false;
    for (ErasureStep step : ErasureStep.values()) {
      if (step == ErasureStep.AUTH0 && !Auth0Users.enabled()) {
        log.error("[erase] account {}: its Auth0 users are not deleted, AUTH0_MGMT_* are not set", parentId);
        continue;
      }
      if (step == ErasureStep.BREVO && !Brevo.configured()) {
        log.error("[erase] account {}: nothing is deleted in Brevo, BREVO_API_KEY is not set", parentId);
        continue;
      }
      StepView done = run(parentId, step, true);
      if (done != null && done.status() == ErasureStatus.FAILED) {
        boolean stripe = step == ErasureStep.STRIPE_SUBSCRIPTIONS || step == ErasureStep.STRIPE_CUSTOMERS;
        throw new Refused(stripe ? ApiError.BILLING_UNREACHABLE : ApiError.ERASURE_FAILED, step.wire() + ": " + done.error());
      }
    }
    return true;
  }
}
