package com.pulsarkids.api.architecture;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.GeneralCodingRules.NO_CLASSES_SHOULD_ACCESS_STANDARD_STREAMS;
import static com.tngtech.archunit.library.GeneralCodingRules.NO_CLASSES_SHOULD_USE_FIELD_INJECTION;
import static com.tngtech.archunit.library.GeneralCodingRules.NO_CLASSES_SHOULD_USE_JAVA_UTIL_LOGGING;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.library.freeze.FreezingArchRule;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

/**
 * The shape of the API's code, checked on every build (docs/testing/business-specs-and-code.md). A rule wrapped in
 * {@link FreezingArchRule} accepts what broke it on the day it came in (recorded in src/test/resources/archunit_store,
 * kept in git) and fails on every NEW break — so old code is fixed when it is touched, and new code is clean from the
 * first day. Fixing an old break shrinks the store by itself.
 */
@AnalyzeClasses(packages = "com.pulsarkids.api", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

  /** Constructor injection only: a field `@Autowired` hides what a class needs and cannot be tested without Spring. */
  @ArchTest
  static final ArchRule noFieldInjection = FreezingArchRule.freeze(NO_CLASSES_SHOULD_USE_FIELD_INJECTION);

  /** The service logs through SLF4J (`logback`): never `System.out` / `System.err`, never java.util.logging. */
  @ArchTest
  static final ArchRule noStandardStreams = FreezingArchRule.freeze(NO_CLASSES_SHOULD_ACCESS_STANDARD_STREAMS);

  @ArchTest
  static final ArchRule noJavaUtilLogging = NO_CLASSES_SHOULD_USE_JAVA_UTIL_LOGGING;

  /** The modules (`core`, `mail`, `promo`, `referral`, `site`, `web`, …) do not go round in circles. */
  @ArchTest
  static final ArchRule modulesFreeOfCycles = FreezingArchRule.freeze(slices().matching("com.pulsarkids.api.(*)..").should().beFreeOfCycles());

  /** An address of the API is a controller in a `web` package, so every endpoint is found in one kind of place. */
  @ArchTest
  static final ArchRule controllersLiveInWeb = classes().that().areAnnotatedWith(RestController.class).should().resideInAPackage("..web..");

  /** The data (entities, repositories) knows nothing of how it is served or used. */
  @ArchTest
  static final ArchRule dataKnowsNoWebOrService = FreezingArchRule.freeze(
      noClasses().that().resideInAPackage("..data..").should().dependOnClassesThat().resideInAnyPackage("..web..", "..service.."));

  /** A service never reaches back into a controller: the dependency goes web → service, never the other way. */
  @ArchTest
  static final ArchRule servicesDoNotUseControllers = FreezingArchRule.freeze(
      noClasses().that().areAnnotatedWith(Service.class).should().dependOnClassesThat().areAnnotatedWith(RestController.class));

  /** Every job on a clock lives in `asyncjobs`: one place to see what the service does by itself, and none of them lazy. */
  @ArchTest
  static final ArchRule scheduledOnlyInAsyncJobs = com.tngtech.archunit.lang.syntax.ArchRuleDefinition.methods()
      .that().areAnnotatedWith(org.springframework.scheduling.annotation.Scheduled.class)
      .should().beDeclaredInClassesThat().resideInAPackage("..asyncjobs..");

  /** The words of the wire (`model`: enums, field names) stand alone — anything may use them, they use nothing of the app's logic. */
  @ArchTest
  static final ArchRule modelStandsAlone = FreezingArchRule.freeze(
      noClasses().that().resideInAPackage("..model..").should().dependOnClassesThat().resideInAnyPackage("..web..", "..service..", "..data.."));

  /** A job on the clock is a {@link com.pulsarkids.api.common.aop.Job}: a failing pass is logged and the schedule goes on (aspect/JobAspect). */
  @ArchTest
  static final ArchRule everyScheduledMethodIsAJob = com.tngtech.archunit.lang.syntax.ArchRuleDefinition.methods()
      .that().areAnnotatedWith(org.springframework.scheduling.annotation.Scheduled.class)
      .should().beAnnotatedWith(com.pulsarkids.api.common.aop.Job.class);

  /** Every controller of the admin panel asks for the owner's key — on the class, so a new handler cannot forget it. */
  @ArchTest
  static final ArchRule adminControllersAreAdminOnly = classes()
      .that().areAnnotatedWith(RestController.class).and().haveSimpleNameStartingWith("Admin")
      .should().beAnnotatedWith(com.pulsarkids.api.common.aop.AdminOnly.class);

  /** The schema is applied by aspect/SchemaAspect before the database is touched; nobody else calls it. */
  @ArchTest
  static final ArchRule onlyTheAspectAppliesTheSchema = noClasses()
      .that().resideOutsideOfPackages("..aspect..", "..service.schema..")
      .should().dependOnClassesThat().haveFullyQualifiedName("com.pulsarkids.api.service.schema.SchemaService");

  /** The aspects are found by Spring alone: no code depends on them (only on their annotations in common/aop). */
  @ArchTest
  static final ArchRule nothingDependsOnAspects = noClasses()
      .that().resideOutsideOfPackage("..aspect..")
      .should().dependOnClassesThat().resideInAPackage("..aspect..");
}
