package com.pulsarkids.api.http;

import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.i18n.Messages;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

/**
 * What every controller of the API shares: its answers are JSON objects; a
 * refusal is `{ error: <code>, message: <text in the client's language> }`
 * (`ApiError`, `Messages`); and whatever goes wrong unexpectedly is logged and
 * answered with the controller's own refusal (`failure()`), never with a
 * stack trace.
 */
public abstract class ApiController {
  protected final Logger log = LoggerFactory.getLogger(getClass());

  protected Messages messages;

  /** Set by Spring on every controller (setter injection keeps the controllers' own constructors as they are). */
  @Autowired
  public final void setMessages(Messages messages) {
    this.messages = messages;
  }

  /** What an unexpected failure is answered with, as this endpoint's clients know it. */
  protected ApiError failure() {
    return ApiError.SERVER_ERROR;
  }

  protected static ResponseEntity<Object> ok(Object... pairs) {
    return ResponseEntity.ok(Json.map(pairs));
  }

  protected static ResponseEntity<Object> ok(Map<String, Object> body) {
    return ResponseEntity.ok(body);
  }

  /** An answer no cache may keep: what is offered and how the site is dressed change at any minute. */
  protected static ResponseEntity<Object> noStore(Map<String, Object> body) {
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(body);
  }

  /** The body of a refusal: its code for the client's logic, its text for the person. */
  protected Map<String, Object> refusal(ApiError error) {
    return Json.map(Fields.ERROR, error.getCode(), Fields.MESSAGE, messages.of(error));
  }

  protected ResponseEntity<Object> refuse(ApiError error) {
    return ResponseEntity.status(error.getStatus()).body(refusal(error));
  }

  @ExceptionHandler(HttpError.class)
  public ResponseEntity<Object> refused(HttpError err) {
    Map<String, Object> body = refusal(err.getError());
    body.putAll(err.getDetails());
    return ResponseEntity.status(err.getError().getStatus()).body(body);
  }

  /** A body that is not JSON. */
  @ExceptionHandler({HttpMessageNotReadableException.class, HttpMediaTypeNotSupportedException.class})
  public ResponseEntity<Object> unreadable(Exception err) {
    return refuse(ApiError.INVALID_JSON);
  }

  /** A form without its fields, or a JSON body sent where a file upload is expected. */
  @ExceptionHandler({MultipartException.class, MissingServletRequestParameterException.class, MissingServletRequestPartException.class})
  public ResponseEntity<Object> incomplete(Exception err) {
    return refuse(ApiError.INVALID_REQUEST);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<Object> failed(Exception err) {
    log.error("[{}] failed", getClass().getSimpleName(), err);
    return refuse(failure());
  }
}
