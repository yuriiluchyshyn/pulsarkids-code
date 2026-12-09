package com.pulsarkids.api.model.marketing;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The JSON fields and query parameters of marketing: links, visits, availability, the showcase and analytics. Like `model/Fields` (which keeps the names several domains share), they are the contract with the
 * clients: the value of a constant never changes, whatever the constant is called.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MarketingFields {
  public static final String A = "a";
  public static final String ABCDEFGHJKMNPQRSTUVWXYZ23456789 = "abcdefghjkmnpqrstuvwxyz23456789";
  public static final String SEEN = "seen";
  public static final String STOREFRONTS = "storefronts";
  public static final String MEMBERS = "members";
  public static final String NEWCOMERS = "newcomers";
  public static final String B = "b";
  public static final String BEFORE = "before";
  public static final String CH = "ch";
  public static final String CLIENT = "client";
  public static final String CTA = "cta";
  public static final String CTA_AT = "ctaAt";
  public static final String D = "d";
  public static final String DEMOS = "demos";
  public static final String E = "e";
  public static final String EVENTS = "events";
  public static final String EXPIRED = "expired";
  public static final String EXPIRED_AT = "expiredAt";
  public static final String F = "f";
  public static final String G = "g";
  public static final String H = "h";
  public static final String I = "i";
  public static final String K = "k";
  public static final String KH = "kh";
  public static final String L = "l";
  public static final String LANG_RULES = "langRules";
  public static final String LAST_VISIT_AT = "lastVisitAt";
  public static final String LINK_NAME = "linkName";
  public static final String M = "m";
  public static final String N = "n";
  public static final String PARAMS = "params";
  public static final String O = "o";
  public static final String OPENS = "opens";
  public static final String P = "p";
  public static final String R = "r";
  public static final String REFERRER = "referrer";
  public static final String S = "s";
  public static final String SH = "sh";
  public static final String SHCH = "shch";
  public static final String FBP = "fbp";
  public static final String FBC = "fbc";
  public static final String T = "t";
  public static final String TS = "ts";
  public static final String U = "u";
  public static final String V = "v";
  public static final String VIA = "via";
  public static final String VISITOR = "visitor";
  public static final String VISITORS = "visitors";
  public static final String WHERE = "where";
  public static final String Y = "y";
  public static final String YA = "ya";
  public static final String YE = "ye";
  public static final String YI = "yi";
  public static final String YO = "yo";
  public static final String YU = "yu";
  public static final String Z = "z";
  public static final String ZH = "zh";
  // The owner's offers (`/admin/offers`) and the coupons behind them.
  public static final String ACTIVE = "active";
  public static final String OFFERS = "offers";
  public static final String THEME = "theme";
  public static final String BASE = "base";
  public static final String BASIC = "basic";
  public static final String CAMPAIGNS = "campaigns";
  public static final String CAMPAIGN_ID = "campaignId";
  public static final String STARTS_AT = "startsAt";
  public static final String ENDS_AT = "endsAt";
  public static final String NOW = "now";
  public static final String CONFLICT = "conflict";
  public static final String CATALOG = "catalog";
}
