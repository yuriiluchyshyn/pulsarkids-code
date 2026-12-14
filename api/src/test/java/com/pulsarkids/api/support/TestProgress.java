package com.pulsarkids.api.support;

import java.util.concurrent.atomic.AtomicLong;
import org.junit.platform.engine.TestExecutionResult;
import org.junit.platform.engine.support.descriptor.ClassSource;
import org.junit.platform.engine.support.descriptor.MethodSource;
import org.junit.platform.launcher.TestExecutionListener;
import org.junit.platform.launcher.TestIdentifier;
import org.junit.platform.launcher.TestPlan;

/**
 * How far `mvn test` has got, one line per test as it starts: «▶ 4711 BddPaying2Test 12/40 · Скасування під час
 * подарунка» — the JVM (surefire runs the test classes in several side by side), the class, the test of how many.
 * scripts/test.sh (and deploy.sh through it) shows the last line of every JVM live. Registered in META-INF/services;
 * prints nothing else and changes no outcome.
 */
public final class TestProgress implements TestExecutionListener {
  private static final long JVM = ProcessHandle.current().pid();
  private final AtomicLong done = new AtomicLong();
  private volatile long total;
  private volatile String outer;

  @Override
  public void testPlanExecutionStarted(TestPlan plan) {
    total = plan.countTestIdentifiers(TestIdentifier::isTest);
    done.set(0);
    outer = null;
  }

  @Override
  public void executionStarted(TestIdentifier test) {
    if (outer == null && test.isContainer()) {
      test.getSource().filter(ClassSource.class::isInstance).map((s) -> ((ClassSource) s).getJavaClass().getSimpleName()).ifPresent((c) -> outer = c);
    }
    if (test.isTest()) System.out.println("▶ " + JVM + " " + (outer == null ? "?" : outer) + " " + (done.get() + 1) + "/" + total + " · " + name(test));
  }

  @Override
  public void executionFinished(TestIdentifier test, TestExecutionResult result) {
    if (!test.isTest()) return;
    done.incrementAndGet();
    if (result.getStatus() == TestExecutionResult.Status.FAILED) System.out.println("✗ " + (outer == null ? "" : outer + " · ") + name(test));
  }

  @Override
  public void executionSkipped(TestIdentifier test, String reason) {
    if (test.isTest()) done.incrementAndGet();
  }

  private static String name(TestIdentifier test) {
    return test.getSource().filter(MethodSource.class::isInstance).map(MethodSource.class::cast)
        .map(MethodSource::getMethodName).orElse(test.getDisplayName());
  }
}
