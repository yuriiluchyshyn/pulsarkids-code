package com.pulsarkids.api.model.account;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** Where a step of deleting an account stands — read afresh from the service it touches, never remembered. */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum ErasureStatus implements Wire {
  /** Something is still there to delete. */
  PENDING("pending"),
  /** Nothing is left there. */
  DONE("done"),
  /** The service could not be asked, or refused: the step's `error` says why. */
  FAILED("failed"),
  /** The service is not set up on this server (Auth0's Management API): nothing can be checked or deleted there. */
  OFF("off");

  private final String wire;
}
