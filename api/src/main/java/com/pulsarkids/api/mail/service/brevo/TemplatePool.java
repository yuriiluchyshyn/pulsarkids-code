package com.pulsarkids.api.mail.service.brevo;

import com.pulsarkids.api.core.brevo.BrevoTemplates;
import com.pulsarkids.api.mail.core.Programmes;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.function.Function;

/**
 * What a letter programme makes of Brevo's templates (its topics: the active templates named with its prefix), read
 * from Brevo at most once an hour — the programmes `ProgrammeLetters`, `DiscoverLetters` and `RhythmLetters` share it.
 */
public final class TemplatePool<T> {
  private static final Duration KEPT_FOR = Duration.ofHours(1);
  private static final String NAME = "name";
  private static final String ACTIVE = "isActive";

  private final Function<List<Programmes.Template>, T> shape;
  private volatile T value;
  private volatile Instant readAt;

  public TemplatePool(Function<List<Programmes.Template>, T> shape) {
    this.shape = shape;
  }

  /** The pool as Brevo has it; `fresh` reads it anew whatever its age. */
  public T get(boolean fresh, Instant now) {
    T kept = value;
    Instant at = readAt;
    if (!fresh && kept != null && at != null && now.isBefore(at.plus(KEPT_FOR))) return kept;
    T out = shape.apply(BrevoTemplates.templates().stream()
        .map((one) -> new Programmes.Template(one.path(NAME).asText(null), one.path(ACTIVE).asBoolean(false))).toList());
    value = out;
    readAt = now;
    return out;
  }

  /** The next read asks Brevo again. */
  public void forget() {
    value = null;
    readAt = null;
  }
}
