package com.pulsarkids.api.aspect;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.pulsarkids.api.common.aop.Job;
import org.junit.jupiter.api.Test;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

/** A failing pass of a job is swallowed (and logged); an error that is not a RuntimeException still goes up. */
class JobAspectTest {

  static class Jobs {
    int runs;

    @Job("[test] failing")
    public void failing() {
      runs++;
      throw new IllegalStateException("boom");
    }

    @Job("[test] broken")
    public void broken() {
      throw new AssertionError("not a failure of one pass");
    }

    public void unmarked() {
      throw new IllegalStateException("not a job");
    }
  }

  private static Jobs proxied(Jobs target) {
    AspectJProxyFactory factory = new AspectJProxyFactory(target);
    factory.setProxyTargetClass(true);
    factory.addAspect(new JobAspect());
    return factory.getProxy();
  }

  @Test
  void aFailingPassIsLoggedAndTheNextOneRuns() {
    Jobs target = new Jobs();
    Jobs jobs = proxied(target);
    assertDoesNotThrow(jobs::failing);
    assertDoesNotThrow(jobs::failing);
    assertEquals(2, target.runs);
  }

  @Test
  void onlyAJobIsGuardedAndOnlyFromRuntimeFailures() {
    Jobs jobs = proxied(new Jobs());
    assertThrows(IllegalStateException.class, jobs::unmarked);
    assertThrows(AssertionError.class, jobs::broken);
  }
}
