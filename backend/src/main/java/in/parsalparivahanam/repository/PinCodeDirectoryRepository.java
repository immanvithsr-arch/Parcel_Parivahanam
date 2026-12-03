package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.PinCodeDirectory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface PinCodeDirectoryRepository extends JpaRepository<PinCodeDirectory, Long> {
    @Query("SELECT p FROM PinCodeDirectory p WHERE " +
           "(:q IS NULL OR :q = '' OR p.pinCode LIKE CONCAT('%', :q, '%') OR " +
           "LOWER(p.areaName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.city) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.postOfficeName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.district) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.state) LIKE LOWER(CONCAT('%', :q, '%'))) " +
           "ORDER BY p.pinCode ASC")
    List<PinCodeDirectory> search(@Param("q") String q);
}
