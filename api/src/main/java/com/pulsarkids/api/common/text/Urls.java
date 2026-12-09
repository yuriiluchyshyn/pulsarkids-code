package com.pulsarkids.api.common.text;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** Pieces of addresses. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Urls {

  /** A value for a query string or a path segment, UTF-8. */
  public static String encode(String value) {
    return URLEncoder.encode(value, StandardCharsets.UTF_8);
  }
}
