package com.pulsarkids.api.data.child.quick;

import com.pulsarkids.api.model.child.QuickAudience;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/**
 * What one device answered to the offer of quick access: a child's game (with
 * the child) or the parents' cabinet (no child). A child plays on several
 * devices, and an icon added on one is not on the others — so there is a row
 * per device, and the others are still offered it.
 */
@Getter
@Setter
@Entity
@Table(name = "wk_quick_access")
public class QuickAccess {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private Integer parentId;
  /** The child whose game it is; null for the parents' cabinet. */
  private String childId;
  /** A `QuickAudience`. */
  private String audience = QuickAudience.KID.wire();
  /** Made by the browser and kept on the device (`pulsar-device-v1`). */
  private String deviceId;
  /** A `QuickChoice`. */
  private String choice;
  /** A `Device` — what kind of device it is, as its browser's name tells. */
  private String device;

  @Column(updatable = false)
  private Instant createdAt = Instant.now();

  private Instant updatedAt = Instant.now();
}
