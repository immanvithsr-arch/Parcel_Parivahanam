package in.parsalparivahanam.repository;

import in.parsalparivahanam.entity.ProofOfDelivery;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProofOfDeliveryRepository extends JpaRepository<ProofOfDelivery, Long> {
    Optional<ProofOfDelivery> findByParcel_ParcelId(Long parcelId);
    boolean existsByParcel_ParcelId(Long parcelId);
}
