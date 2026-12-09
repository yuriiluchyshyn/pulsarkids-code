package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/**
 * Why tips and offers may be sent (`wk_parents.offer_consent_basis`): the parents left «don't want letters» unticked
 * when the account was made (a soft opt-in, ePrivacy art. 13(2)), or they answered «yes» themselves later.
 */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum ConsentBasis implements Wire {
  SIGNUP("signup"),
  ANSWER("answer");

  private final String wire;
}
