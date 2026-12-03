package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    @Query("SELECT c FROM Customer c WHERE (:q IS NULL OR :q = '' OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR c.phone LIKE CONCAT('%', :q, '%') OR LOWER(c.city) LIKE LOWER(CONCAT('%', :q, '%')) OR c.pinCode LIKE CONCAT('%', :q, '%')) ORDER BY c.customerId DESC")
    List<Customer> search(@Param("q") String q);
    List<Customer> findByIsActiveTrueOrderByFullNameAsc();
}
