package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.DeliveryAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, Long> {
    List<DeliveryAssignment> findByParcel_ParcelIdOrderByAssignedAtDesc(Long parcelId);
    List<DeliveryAssignment> findByAgent_AgentIdOrderByAssignedAtDesc(Long agentId);
    Optional<DeliveryAssignment> findByParcel_ParcelIdAndAssignmentStatus(Long parcelId, DeliveryAssignment.AssignmentStatus status);
}
