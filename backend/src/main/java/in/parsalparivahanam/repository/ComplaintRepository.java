package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    Optional<Complaint> findByTicketNumber(String ticketNumber);
    Optional<Complaint> findByTicketNumberAndTrackingNumber(String ticketNumber, String trackingNumber);
    long countByStatusIn(List<Complaint.Status> statuses);
    List<Complaint> findTop10ByStatusInOrderByCreatedAtDesc(List<Complaint.Status> statuses);

    @Query("SELECT c FROM Complaint c WHERE " +
           "(:q IS NULL OR :q = '' OR LOWER(c.ticketNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(c.trackingNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(c.reporterName) LIKE LOWER(CONCAT('%', :q, '%'))) AND " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:category IS NULL OR c.category = :category) " +
           "ORDER BY c.createdAt DESC")
    List<Complaint> search(@Param("q") String q, @Param("status") Complaint.Status status, @Param("category") Complaint.Category category);
}
