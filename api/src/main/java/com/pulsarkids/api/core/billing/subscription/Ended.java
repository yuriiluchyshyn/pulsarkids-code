package com.pulsarkids.api.core.billing.subscription;

import com.pulsarkids.api.model.billing.AfterCancel;
import java.util.List;

/** What a Family that has just ended leaves to be done on our side: whose children go, and which of them (all — `NONE`). */
public record Ended(int parentId, AfterCancel then, List<String> childrenToRemove) {}
