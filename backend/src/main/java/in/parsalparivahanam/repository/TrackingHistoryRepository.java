package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.TrackingHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrackingHistoryRepository extends JpaRepository<TrackingHistory, Long> {
    List<TrackingHistory> findByParcel_ParcelIdOrderByEventAtAsc(Long parcelId);
    List<TrackingHistory> findByParcel_ParcelIdOrderByEventAtDesc(Long parcelId);
    List<TrackingHistory> findTop15ByOrderByEventAtDesc();
    long countByParcel_ParcelId(Long parcelId);
}
