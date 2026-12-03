package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.Customer;
import in.parsalparivahanam.entity.User;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.CustomerRepository;
import in.parsalparivahanam.repository.ParcelRepository;
import in.parsalparivahanam.service.AuditLogService;
import in.parsalparivahanam.service.ParcelService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/internal/customers")
public class CustomerController {

    private final CustomerRepository customerRepository;
    private final ParcelRepository parcelRepository;
    private final ParcelService parcelService;
    private final AuditLogService auditLogService;

    public CustomerController(
            CustomerRepository customerRepository,
            ParcelRepository parcelRepository,
            ParcelService parcelService,
            AuditLogService auditLogService) {
        this.customerRepository = customerRepository;
        this.parcelRepository = parcelRepository;
        this.parcelService = parcelService;
        this.auditLogService = auditLogService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public List<Customer> search(@RequestParam(required = false, defaultValue = "") String q) {
        return customerRepository.search(q);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Customer getById(@PathVariable Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found."));
    }

    @GetMapping("/{id}/parcels")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public List<Map<String, Object>> getCustomerParcels(@PathVariable Long id) {
        return parcelRepository.findByCustomerId(id).stream()
                .map(p -> parcelService.toInternalParcelDto(p, false))
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Customer create(@RequestBody Customer req, @AuthenticationPrincipal User actor) {
        req.setCustomerId(null);
        req.setIsActive(true);
        Customer saved = customerRepository.save(req);
        auditLogService.log(actor, "CREATE_CUSTOMER", "CUSTOMER", String.valueOf(saved.getCustomerId()), saved.getFullName());
        return saved;
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Customer update(@PathVariable Long id, @RequestBody Customer req, @AuthenticationPrincipal User actor) {
        Customer existing = customerRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found."));
        existing.setFullName(req.getFullName());
        existing.setPhone(req.getPhone());
        existing.setEmail(req.getEmail());
        existing.setAddress(req.getAddress());
        existing.setCity(req.getCity());
        existing.setDistrict(req.getDistrict());
        existing.setState(req.getState());
        existing.setPinCode(req.getPinCode());
        if (req.getIsActive() != null) {
            existing.setIsActive(req.getIsActive());
        }
        Customer saved = customerRepository.save(existing);
        auditLogService.log(actor, "UPDATE_CUSTOMER", "CUSTOMER", String.valueOf(saved.getCustomerId()), saved.getFullName());
        return saved;
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Customer deactivate(@PathVariable Long id, @AuthenticationPrincipal User actor) {
        Customer existing = customerRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found."));
        existing.setIsActive(false);
        Customer saved = customerRepository.save(existing);
        auditLogService.log(actor, "DEACTIVATE_CUSTOMER", "CUSTOMER", String.valueOf(id), existing.getFullName());
        return saved;
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> delete(@PathVariable Long id, @AuthenticationPrincipal User actor) {
        if (parcelRepository.existsBySender_CustomerIdOrReceiver_CustomerId(id, id)) {
            throw new ApiException(HttpStatus.CONFLICT, "Customer is referenced in parcel records and cannot be deleted. Deactivate instead.");
        }
        customerRepository.deleteById(id);
        auditLogService.log(actor, "DELETE_CUSTOMER", "CUSTOMER", String.valueOf(id), "Deleted unused customer");
        return Map.of("message", "Customer deleted.");
    }
}
