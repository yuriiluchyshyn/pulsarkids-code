package com.pulsarkids.api.common.net;

/** The HTTP methods our clients of outside services use; `name()` is the method as `HttpRequest.Builder.method` takes it. */
public enum HttpMethod {
  GET,
  POST,
  PUT,
  PATCH,
  DELETE
}
