package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.DeliveryAgent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface DeliveryAgentRepository extends JpaRepository<DeliveryAgent, Long> {
    Optional<DeliveryAgent> findByUser_UserId(Long userId);
    List<DeliveryAgent> findByEmploymentStatus(DeliveryAgent.EmploymentStatus status);
    @Query("SELECT a FROM DeliveryAgent a WHERE (:q IS NULL OR :q = '' OR LOWER(a.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR a.phone LIKE CONCAT('%', :q, '%') OR LOWER(a.assignedArea) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(a.vehicleNumber) LIKE LOWER(CONCAT('%', :q, '%'))) ORDER BY a.agentId DESC")
    List<DeliveryAgent> search(@Param("q") String q);
}
