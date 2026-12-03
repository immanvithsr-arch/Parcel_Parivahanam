package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.Parcel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ParcelRepository extends JpaRepository<Parcel, Long> {
    Optional<Parcel> findByTrackingNumber(String trackingNumber);
    boolean existsByTrackingNumber(String trackingNumber);
    List<Parcel> findByTrackingNumberIn(List<String> trackingNumbers);
    List<Parcel> findByCurrentAgent_AgentIdAndIsArchivedFalseOrderByBookingDateDesc(Long agentId);
    List<Parcel> findTop10ByIsArchivedFalseOrderByBookingDateDesc();

    @Query("SELECT p FROM Parcel p WHERE (p.sender.customerId = :customerId OR p.receiver.customerId = :customerId) ORDER BY p.bookingDate DESC")
    List<Parcel> findByCustomerId(@Param("customerId") Long customerId);

    boolean existsBySender_CustomerIdOrReceiver_CustomerId(Long senderId, Long receiverId);

    long countByIsArchivedFalse();
    long countByBookingDateBetweenAndIsArchivedFalse(LocalDateTime start, LocalDateTime end);
    long countByCurrentStatusAndIsArchivedFalse(String status);
    long countByCurrentStatusInAndIsArchivedFalse(List<String> statuses);

    @Query("SELECT p FROM Parcel p JOIN p.sender s JOIN p.receiver r WHERE " +
           "(:includeArchived = true OR p.isArchived = false) AND " +
           "(:q IS NULL OR :q = '' OR LOWER(p.trackingNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(s.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(r.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(p.destinationCity) LIKE LOWER(CONCAT('%', :q, '%'))) AND " +
           "(:status IS NULL OR :status = '' OR p.currentStatus = :status) AND " +
           "(:destination IS NULL OR :destination = '' OR LOWER(p.destinationCity) LIKE LOWER(CONCAT('%', :destination, '%')) OR p.destinationPin LIKE CONCAT('%', :destination, '%')) AND " +
           "(:agentId IS NULL OR p.currentAgent.agentId = :agentId) AND " +
           "(:fromDate IS NULL OR p.bookingDate >= :fromDate) AND " +
           "(:toDate IS NULL OR p.bookingDate <= :toDate) " +
           "ORDER BY p.bookingDate DESC")
    List<Parcel> searchParcels(
        @Param("q") String q,
        @Param("status") String status,
        @Param("destination") String destination,
        @Param("agentId") Long agentId,
        @Param("fromDate") LocalDateTime fromDate,
        @Param("toDate") LocalDateTime toDate,
        @Param("includeArchived") boolean includeArchived
    );
}
