package com.pulsarkids.api.bdd;

import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;
import static io.cucumber.junit.platform.engine.Constants.PLUGIN_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectDirectories;
import org.junit.platform.suite.api.Suite;

/**
 * The business specifications, run against the real service: every scenario tagged @api in
 * docs/specs/features/*.feature (the same files the browser tests run, game/e2e). A scenario that fails here is
 * a business rule the API no longer keeps (docs/testing/business-specs-and-code.md). Which scenarios run is the tag filter of
 * junit-platform.properties: everything @api but the scenarios of paying (@stripe), which are BddPaying1Test…3, run
 * side by side; another part: {@code -Dtest=BddTest -Dcucumber.filter.tags="@api and @wip"}.
 */
@Suite
@IncludeEngines("cucumber")
@SelectDirectories("../docs/specs/features")
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "com.pulsarkids.api.bdd")
@ConfigurationParameter(key = PLUGIN_PROPERTY_NAME, value = "summary")
class BddTest {}
