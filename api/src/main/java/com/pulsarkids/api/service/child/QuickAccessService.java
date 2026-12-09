package com.pulsarkids.api.service.child;

import com.pulsarkids.api.data.child.quick.QuickAccess;
import com.pulsarkids.api.data.child.quick.QuickAccessRepository;
import com.pulsarkids.api.model.Device;
import com.pulsarkids.api.model.child.QuickAudience;
import com.pulsarkids.api.model.child.QuickChoice;
import com.pulsarkids.api.model.Wire;
import java.time.Instant;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Quick access, remembered per device: what each device of a family answered to the offer. */
@Service
@RequiredArgsConstructor
public class QuickAccessService {
  private final QuickAccessRepository rows;

  /** Whose quick access, on which device. `childId` is null for the parents' cabinet. */
  public record Target(int parentId, QuickAudience audience, String childId, String deviceId) {}

  private Optional<QuickAccess> find(Target target) {
    return target.childId() == null
        ? rows.findByParentIdAndAudienceAndDeviceIdAndChildIdIsNull(target.parentId(), target.audience().wire(), target.deviceId())
        : rows.findByParentIdAndAudienceAndDeviceIdAndChildId(target.parentId(), target.audience().wire(), target.deviceId(), target.childId());
  }

  /** What this device answered, or null when it has not answered yet. */
  @Transactional(readOnly = true)
  public QuickChoice choiceOf(Target target) {
    return find(target).map((row) -> Wire.of(QuickChoice.class, row.getChoice())).orElse(null);
  }

  @Transactional
  public void choose(Target target, QuickChoice choice, Device device) {
    QuickAccess row = find(target).orElseGet(QuickAccess::new);
    row.setParentId(target.parentId());
    row.setAudience(target.audience().wire());
    row.setChildId(target.childId());
    row.setDeviceId(target.deviceId());
    row.setChoice(choice.wire());
    if (device != null) row.setDevice(device.wire());
    row.setUpdatedAt(Instant.now());
    rows.save(row);
  }
}
