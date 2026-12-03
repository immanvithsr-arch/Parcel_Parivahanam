package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.Complaint;
import in.parsalparivahanam.entity.Parcel;
import in.parsalparivahanam.entity.User;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.ComplaintRepository;
import in.parsalparivahanam.repository.ParcelRepository;
import in.parsalparivahanam.repository.UserRepository;
import in.parsalparivahanam.service.AuditLogService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/internal/complaints")
public class ComplaintController {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final ComplaintRepository complaintRepository;
    private final ParcelRepository parcelRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public ComplaintController(
            ComplaintRepository complaintRepository,
            ParcelRepository parcelRepository,
            UserRepository userRepository,
            AuditLogService auditLogService) {
        this.complaintRepository = complaintRepository;
        this.parcelRepository = parcelRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public List<Map<String, Object>> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Complaint.Status status,
            @RequestParam(required = false) Complaint.Category category) {
        return complaintRepository.search(q, status, category).stream()
                .map(this::toDto)
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, Object> create(@RequestBody Map<String, String> body, @AuthenticationPrincipal User actor) {
        String trackingNumber = body.get("trackingNumber");
        Parcel parcel = null;
        if (trackingNumber != null && !trackingNumber.isBlank()) {
            parcel = parcelRepository.findByTrackingNumber(trackingNumber.trim().toUpperCase()).orElse(null);
        }

        Complaint c = new Complaint();
        c.setTicketNumber("TKT-" + Year.now().getValue() + "-" + (1000 + RANDOM.nextInt(9000)));
        c.setParcel(parcel);
        c.setTrackingNumber(trackingNumber != null ? trackingNumber.trim().toUpperCase() : null);
        c.setReporterName(body.getOrDefault("reporterName", "Walk-in Customer"));
        c.setReporterContact(body.getOrDefault("reporterContact", "N/A"));
        c.setCategory(Complaint.Category.valueOf(body.getOrDefault("category", "OTHER").toUpperCase()));
        c.setPriority(Complaint.Priority.valueOf(body.getOrDefault("priority", "MEDIUM").toUpperCase()));
        c.setDescription(body.get("description"));
        c.setStatus(Complaint.Status.OPEN);
        c.setAssignedStaff(actor);

        Complaint saved = complaintRepository.save(c);
        auditLogService.log(actor, "CREATE_COMPLAINT", "COMPLAINT", saved.getTicketNumber(), saved.getCategory().name());
        return toDto(saved);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody Map<String, Object> body, @AuthenticationPrincipal User actor) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found."));

        if (body.get("status") != null) {
            Complaint.Status newStatus = Complaint.Status.valueOf(body.get("status").toString().toUpperCase());
            c.setStatus(newStatus);
            if (newStatus == Complaint.Status.RESOLVED || newStatus == Complaint.Status.CLOSED) {
                c.setResolvedAt(LocalDateTime.now());
            }
        }
        if (body.get("priority") != null) {
            c.setPriority(Complaint.Priority.valueOf(body.get("priority").toString().toUpperCase()));
        }
        if (body.get("resolutionRemarks") != null) {
            c.setResolutionRemarks(body.get("resolutionRemarks").toString());
        }
        if (body.get("assignedStaffId") != null && !body.get("assignedStaffId").toString().isBlank()) {
            Long staffId = Long.parseLong(body.get("assignedStaffId").toString());
            userRepository.findById(staffId).ifPresent(c::setAssignedStaff);
        }

        Complaint saved = complaintRepository.save(c);
        auditLogService.log(actor, "UPDATE_COMPLAINT", "COMPLAINT", saved.getTicketNumber(), "Status: " + saved.getStatus().name());
        return toDto(saved);
    }

    private Map<String, Object> toDto(Complaint c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("complaintId", c.getComplaintId());
        m.put("ticketNumber", c.getTicketNumber());
        m.put("trackingNumber", c.getTrackingNumber());
        m.put("reporterName", c.getReporterName());
        m.put("reporterContact", c.getReporterContact());
        m.put("category", c.getCategory().name());
        m.put("description", c.getDescription());
        m.put("priority", c.getPriority().name());
        m.put("status", c.getStatus().name());
        m.put("assignedStaffId", c.getAssignedStaff() != null ? c.getAssignedStaff().getUserId() : null);
        m.put("assignedStaffName", c.getAssignedStaff() != null ? c.getAssignedStaff().getFullName() : null);
        m.put("resolutionRemarks", c.getResolutionRemarks());
        m.put("createdAt", c.getCreatedAt());
        m.put("resolvedAt", c.getResolvedAt());
        return m;
    }
}
