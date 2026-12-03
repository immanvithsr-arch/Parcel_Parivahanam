package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.ParcelStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ParcelStatusRepository extends JpaRepository<ParcelStatus, String> {
    List<ParcelStatus> findAllByOrderBySortOrderAsc();
}
