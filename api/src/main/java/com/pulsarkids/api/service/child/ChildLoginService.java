package com.pulsarkids.api.service.child;

import com.pulsarkids.api.common.security.Attempts;
import com.pulsarkids.api.core.child.Pins;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import java.time.Duration;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * A child's way in (docs/specs/features/child-pin.feature): by nickname — only with a PIN —, or by a tap on a profile
 * of the same family. Five wrong codes for one child, or twenty from one address (a school, a mobile operator share
 * one), and no code is looked at for a quarter of an hour; the parents still open the game from the cabinet.
 */
@Service
@RequiredArgsConstructor
public class ChildLoginService {
  public static final int TRIES_PER_CHILD = 5;
  public static final int TRIES_PER_ADDRESS = 20;
  private static final long WAIT_MS = Duration.ofMinutes(15).toMillis();

  private final ChildRepository children;
  private final Attempts perChild = new Attempts(TRIES_PER_CHILD, WAIT_MS);
  private final Attempts perAddress = new Attempts(TRIES_PER_ADDRESS, WAIT_MS);

  /** The child that signs in by its nickname (or email) and code. */
  public Child byNickname(String identifier, String pin, String address) {
    String name = identifier.strip().toLowerCase();
    long now = System.currentTimeMillis();
    if (perAddress.blocked(address, now)) throw new HttpError(ApiError.TOO_MANY_PINS);
    List<Child> found = children.findByLogin(name);
    if (found.isEmpty()) {
      perAddress.failed(address, now);
      throw new HttpError(ApiError.CHILD_NOT_FOUND);
    }
    if (found.stream().allMatch((c) -> c.getPinHash() == null)) throw new HttpError(ApiError.PIN_NOT_SET);
    for (Child child : found) if (check(child, pin, address)) return child;
    throw new HttpError(ApiError.INVALID_PIN);
  }

  /** A profile of the family tapped on «Хто грає?»: its code, or nothing where it has none. */
  public Child ofFamily(int parentId, String childId, String pin, String address) {
    Child child = children.findById(childId).filter((c) -> c.getParentId() == parentId).orElseThrow(() -> new HttpError(ApiError.CHILD_NOT_FOUND));
    if (child.getPinHash() != null && !check(child, pin, address)) throw new HttpError(ApiError.INVALID_PIN);
    return child;
  }

  /** Counted before it is looked at, so that tries sent all at once are counted too. */
  private boolean check(Child child, String pin, String address) {
    long now = System.currentTimeMillis();
    synchronized (this) {
      if (perChild.blocked(child.getId(), now) || perAddress.blocked(address, now)) throw new HttpError(ApiError.TOO_MANY_PINS);
      perChild.failed(child.getId(), now);
    }
    if (Pins.matches(pin, child.getPinHash())) {
      perChild.passed(child.getId());
      return true;
    }
    perAddress.failed(address, now);
    return false;
  }
}
