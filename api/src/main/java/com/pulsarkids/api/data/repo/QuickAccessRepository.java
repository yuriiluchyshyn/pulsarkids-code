package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.QuickAccess;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuickAccessRepository extends JpaRepository<QuickAccess, Long> {
  Optional<QuickAccess> findByParentIdAndAudienceAndDeviceIdAndChildId(int parentId, String audience, String deviceId, String childId);

  boolean existsByParentIdAndAudienceAndChoice(Integer parentId, String audience, String choice);

  Optional<QuickAccess> findByParentIdAndAudienceAndDeviceIdAndChildIdIsNull(int parentId, String audience, String deviceId);
}
