package com.pulsarkids.api.site;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The addresses of the public site's API — everything pulsarkids.com asks, and
 * nothing the game asks. All under one prefix, open to any origin (`CorsFilter`).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class SiteRoutes {
  /** The prefix of every address of the site. */
  public static final String ROOT = "/api/site";
  /** Who is reading: their country, the site's languages offered there, the paid mode. */
  public static final String VISITOR = ROOT + "/visitor";
  /** An arrival by one of the owner's links. */
  public static final String VISITS = ROOT + "/visits";
  /** «Написати нам»: a letter and its files. */
  public static final String LETTERS = ROOT + "/letters";
  /** A parent's address, left to print the worksheets. */
  public static final String LEADS = ROOT + "/leads";
  /** The plans and their prices (the page of prices, and its build). */
  public static final String PLANS = ROOT + "/plans";
  /** What the site is built from: the games and galaxies left off it. */
  public static final String BUILD = ROOT + "/build";
}
