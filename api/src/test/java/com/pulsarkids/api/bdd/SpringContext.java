package com.pulsarkids.api.bdd;

import com.pulsarkids.api.support.TestEnv;
import io.cucumber.spring.CucumberContextConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.test.context.ContextConfiguration;

/** The one Spring context every scenario of BddTest runs in: the whole service on a random port, its own database. */
@CucumberContextConfiguration
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@org.springframework.context.annotation.Import({com.pulsarkids.api.support.StubPerks.class, com.pulsarkids.api.support.StubDemoTerms.class, com.pulsarkids.api.support.StubSwitches.class, com.pulsarkids.api.support.StubLetters.class})
@ContextConfiguration(initializers = SpringContext.OwnDatabase.class)
public class SpringContext {
  /** Starts the test's own PostgreSQL before the context is made: the service reads its database address then. */
  static class OwnDatabase implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override
    public void initialize(ConfigurableApplicationContext context) {
      TestEnv.start();
    }
  }
}
