package com.pulsarkids.api.bdd;

import static io.cucumber.junit.platform.engine.Constants.FILTER_TAGS_PROPERTY_NAME;
import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;
import static io.cucumber.junit.platform.engine.Constants.PLUGIN_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectFile;
import org.junit.platform.suite.api.Suite;

/**
 * Scenarios of paying (@stripe), group 1 of three: they wait on Stripe's sandbox (~10–30 s a scenario), so the three
 * groups run side by side — here in JVMs of their own (surefire forkCount), on GitHub on machines of their own
 * (tests.yml, api-tests). Each JVM has its own database and makes (and deletes) its own customers. Which files go
 * where: about even by time; promo-codes.feature uses fixed code texts and stays whole in one group.
 * {@link BddPayingGroupsTest} fails when a feature file with @stripe is in no group.
 */
@Suite
@IncludeEngines("cucumber")
@SelectFile("../docs/specs/features/showcase-offers.feature")
@SelectFile("../docs/specs/features/engagement-letters.feature")
@SelectFile("../docs/specs/features/plan-offer.feature")
@SelectFile("../docs/specs/features/funnel-events.feature")
@SelectFile("../docs/specs/features/subscription-cancel.feature")
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "com.pulsarkids.api.bdd")
@ConfigurationParameter(key = PLUGIN_PROPERTY_NAME, value = "summary")
@ConfigurationParameter(key = FILTER_TAGS_PROPERTY_NAME, value = "@api and @stripe and not @wip")
class BddPaying1Test {}
