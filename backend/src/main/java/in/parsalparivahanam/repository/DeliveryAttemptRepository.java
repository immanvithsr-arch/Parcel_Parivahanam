package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.DeliveryAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DeliveryAttemptRepository extends JpaRepository<DeliveryAttempt, Long> {
    List<DeliveryAttempt> findByParcel_ParcelIdOrderByAttemptNumberAsc(Long parcelId);
    List<DeliveryAttempt> findByAgent_AgentIdOrderByAttemptAtDesc(Long agentId);
    long countByParcel_ParcelId(Long parcelId);
    List<DeliveryAttempt> findAllByOrderByAttemptAtDesc();
}
