package com.pulsarkids.api.aspect;

import com.pulsarkids.api.service.schema.SchemaService;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Component;

/**
 * The schema (`db/schema.sql`) is applied before the first connection to the database is handed out — to Hibernate,
 * a `JdbcTemplate` or a transaction — and never earlier, so the service still starts, and answers `/api/health` and
 * every refusal of a bad request, with the database out of reach. `SchemaService.ensure` does the work once per
 * instance and tries again after a failure; the connection it takes for that is let through.
 *
 * <p>Not on the repositories: Spring Data's own proxy answers a query method itself, so advice added behind it never
 * runs.
 */
@Aspect
@Component
@RequiredArgsConstructor
public class SchemaAspect {
  /** The connection `ensure` itself asks for passes without asking again. */
  private static final ThreadLocal<Boolean> APPLYING = ThreadLocal.withInitial(() -> Boolean.FALSE);

  /** Asked for on the first connection only: the schema needs the very DataSource this aspect stands in front of. */
  private final ObjectProvider<SchemaService> schema;

  @Before("execution(* javax.sql.DataSource.getConnection(..))")
  public void schemaFirst() {
    if (APPLYING.get()) return;
    SchemaService service = schema.getObject();
    if (service.ready()) return;
    APPLYING.set(Boolean.TRUE);
    try {
      service.ensure();
    } finally {
      APPLYING.remove();
    }
  }
}
