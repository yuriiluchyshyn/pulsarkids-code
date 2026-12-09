package com.pulsarkids.api.core.brevo;



/** The type of a contact attribute in Brevo. */
public enum AttributeType {
  TEXT, DATE, BOOLEAN, FLOAT;

  String wire() {
    return name().toLowerCase();
  }
}
