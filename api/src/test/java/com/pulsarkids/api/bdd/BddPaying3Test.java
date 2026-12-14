package com.pulsarkids.api.bdd;

import static io.cucumber.junit.platform.engine.Constants.FILTER_TAGS_PROPERTY_NAME;
import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;
import static io.cucumber.junit.platform.engine.Constants.PLUGIN_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectFile;
import org.junit.platform.suite.api.Suite;

/**
 * Scenarios of paying (@stripe), group 3 of three: they wait on Stripe's sandbox (~10–30 s a scenario), so the three
 * groups run side by side — here in JVMs of their own (surefire forkCount), on GitHub on machines of their own
 * (tests.yml, api-tests). Each JVM has its own database and makes (and deletes) its own customers. Which files go
 * where: about even by time; promo-codes.feature uses fixed code texts and stays whole in one group.
 * {@link BddPayingGroupsTest} fails when a feature file with @stripe is in no group.
 */
@Suite
@IncludeEngines("cucumber")
@SelectFile("../docs/specs/features/plan-change.feature")
@SelectFile("../docs/specs/features/promo-codes.feature")
@SelectFile("../docs/specs/features/email-demo-access.feature")
@SelectFile("../docs/specs/features/subscription-withdrawal.feature")
@SelectFile("../docs/specs/features/founders.feature")
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "com.pulsarkids.api.bdd")
@ConfigurationParameter(key = PLUGIN_PROPERTY_NAME, value = "summary")
@ConfigurationParameter(key = FILTER_TAGS_PROPERTY_NAME, value = "@api and @stripe and not @wip")
class BddPaying3Test {}
