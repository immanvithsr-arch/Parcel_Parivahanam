package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.*;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.*;
import in.parsalparivahanam.service.AuditLogService;
import in.parsalparivahanam.service.DeliveryOperationsService;
import in.parsalparivahanam.service.ParcelService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/internal")
public class DeliveryOperationsController {

    private final DeliveryAgentRepository agentRepository;
    private final DeliveryAssignmentRepository assignmentRepository;
    private final DeliveryAttemptRepository attemptRepository;
    private final ParcelRepository parcelRepository;
    private final UserRepository userRepository;
    private final DeliveryOperationsService opsService;
    private final ParcelService parcelService;
    private final AuditLogService auditLogService;
    private final Path podUploadDir;

    public DeliveryOperationsController(
            DeliveryAgentRepository agentRepository,
            DeliveryAssignmentRepository assignmentRepository,
            DeliveryAttemptRepository attemptRepository,
            ParcelRepository parcelRepository,
            UserRepository userRepository,
            DeliveryOperationsService opsService,
            ParcelService parcelService,
            AuditLogService auditLogService,
            @Value("${app.upload.pod-dir:./uploads/pod}") String podUploadDir) {
        this.agentRepository = agentRepository;
        this.assignmentRepository = assignmentRepository;
        this.attemptRepository = attemptRepository;
        this.parcelRepository = parcelRepository;
        this.userRepository = userRepository;
        this.opsService = opsService;
        this.parcelService = parcelService;
        this.auditLogService = auditLogService;
        this.podUploadDir = Paths.get(podUploadDir).toAbsolutePath().normalize();
    }

    @GetMapping("/agents")
    public List<Map<String, Object>> listAgents(@RequestParam(required = false, defaultValue = "") String q) {
        return agentRepository.search(q).stream().map(this::toAgentDto).toList();
    }

    @PostMapping("/agents")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, Object> createAgent(@RequestBody Map<String, Object> body, @AuthenticationPrincipal User actor) {
        DeliveryAgent ag = new DeliveryAgent();
        ag.setFullName(required(body.get("fullName"), "Full name is required"));
        ag.setPhone(required(body.get("phone"), "Phone is required"));
        ag.setEmail(body.get("email") != null ? body.get("email").toString().trim() : null);
        ag.setVehicleNumber(required(body.get("vehicleNumber"), "Vehicle number is required"));
        ag.setAssignedArea(required(body.get("assignedArea"), "Assigned area is required"));
        ag.setEmploymentStatus(DeliveryAgent.EmploymentStatus.ACTIVE);

        if (body.get("userId") != null && !body.get("userId").toString().isBlank()) {
            Long userId = Long.parseLong(body.get("userId").toString());
            userRepository.findById(userId).ifPresent(ag::setUser);
        }

        DeliveryAgent saved = agentRepository.save(ag);
        auditLogService.log(actor, "CREATE_AGENT", "AGENT", String.valueOf(saved.getAgentId()), saved.getFullName());
        return toAgentDto(saved);
    }

    @PutMapping("/agents/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, Object> updateAgent(@PathVariable Long id, @RequestBody Map<String, Object> body, @AuthenticationPrincipal User actor) {
        DeliveryAgent ag = agentRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Agent not found."));
        ag.setFullName(required(body.get("fullName"), "Full name is required"));
        ag.setPhone(required(body.get("phone"), "Phone is required"));
        ag.setEmail(body.get("email") != null ? body.get("email").toString().trim() : null);
        ag.setVehicleNumber(required(body.get("vehicleNumber"), "Vehicle number is required"));
        ag.setAssignedArea(required(body.get("assignedArea"), "Assigned area is required"));
        if (body.get("employmentStatus") != null) {
            ag.setEmploymentStatus(DeliveryAgent.EmploymentStatus.valueOf(body.get("employmentStatus").toString().toUpperCase()));
        }
        DeliveryAgent saved = agentRepository.save(ag);
        auditLogService.log(actor, "UPDATE_AGENT", "AGENT", String.valueOf(id), saved.getFullName());
        return toAgentDto(saved);
    }

    @PatchMapping("/agents/{id}/deactivate")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, Object> deactivateAgent(@PathVariable Long id, @AuthenticationPrincipal User actor) {
        DeliveryAgent ag = agentRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Agent not found."));
        ag.setEmploymentStatus(DeliveryAgent.EmploymentStatus.INACTIVE);
        DeliveryAgent saved = agentRepository.save(ag);
        auditLogService.log(actor, "DEACTIVATE_AGENT", "AGENT", String.valueOf(id), ag.getFullName());
        return toAgentDto(saved);
    }

    @GetMapping("/agents/{id}/parcels")
    public List<Map<String, Object>> getAgentParcels(@PathVariable Long id) {
        return parcelRepository.findByCurrentAgent_AgentIdAndIsArchivedFalseOrderByBookingDateDesc(id)
                .stream()
                .map(p -> parcelService.toInternalParcelDto(p, false))
                .toList();
    }

    @PostMapping("/assignments")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, Object> assignParcel(@RequestBody Map<String, Object> body, @AuthenticationPrincipal User actor) {
        Long parcelId = Long.parseLong(body.get("parcelId").toString());
        Long agentId = Long.parseLong(body.get("agentId").toString());
        String notes = body.get("notes") != null ? body.get("notes").toString() : null;
        return opsService.assignParcel(parcelId, agentId, notes, actor);
    }

    @GetMapping("/assignments")
    public List<Map<String, Object>> getAssignments(@RequestParam(required = false) Long parcelId) {
        List<DeliveryAssignment> list = parcelId != null
                ? assignmentRepository.findByParcel_ParcelIdOrderByAssignedAtDesc(parcelId)
                : assignmentRepository.findAll();
        return list.stream().map(opsService::toAssignmentDto).toList();
    }

    @GetMapping("/attempts")
    public List<Map<String, Object>> listAttempts(@RequestParam(required = false) String trackingNumber) {
        List<DeliveryAttempt> list;
        if (trackingNumber != null && !trackingNumber.isBlank()) {
            Parcel p = parcelRepository.findByTrackingNumber(trackingNumber.trim().toUpperCase())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel not found."));
            list = attemptRepository.findByParcel_ParcelIdOrderByAttemptNumberAsc(p.getParcelId());
        } else {
            list = attemptRepository.findAllByOrderByAttemptAtDesc();
        }
        return list.stream().map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("attemptId", a.getAttemptId());
            m.put("trackingNumber", a.getParcel().getTrackingNumber());
            m.put("agentName", a.getAgent().getFullName());
            m.put("attemptNumber", a.getAttemptNumber());
            m.put("attemptAt", a.getAttemptAt());
            m.put("attemptResult", a.getAttemptResult().name());
            m.put("failureReason", a.getFailureReason());
            m.put("remarks", a.getRemarks());
            m.put("nextAttemptDate", a.getNextAttemptDate());
            return m;
        }).toList();
    }

    @PostMapping("/attempts")
    public Map<String, Object> recordAttempt(@RequestBody Map<String, Object> body, @AuthenticationPrincipal User actor) {
        String trackingNumber = required(body.get("trackingNumber"), "Tracking number is required");
        Long agentId = body.get("agentId") != null && !body.get("agentId").toString().isBlank()
                ? Long.parseLong(body.get("agentId").toString()) : null;
        DeliveryAttempt.AttemptResult result = DeliveryAttempt.AttemptResult.valueOf(
                required(body.get("attemptResult"), "Attempt result is required").toUpperCase());
        String failureReason = body.get("failureReason") != null ? body.get("failureReason").toString() : null;
        String remarks = body.get("remarks") != null ? body.get("remarks").toString() : null;
        LocalDate nextDate = body.get("nextAttemptDate") != null && !body.get("nextAttemptDate").toString().isBlank()
                ? LocalDate.parse(body.get("nextAttemptDate").toString()) : null;

        return opsService.recordAttempt(trackingNumber, agentId, result, failureReason, remarks, nextDate, actor);
    }

    @PostMapping(value = "/pod", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, Object> submitPod(
            @RequestParam String trackingNumber,
            @RequestParam(required = false) Long agentId,
            @RequestParam String recipientName,
            @RequestParam String relationshipToReceiver,
            @RequestParam String proofType,
            @RequestParam(required = false) String remarks,
            @RequestParam(required = false) MultipartFile evidenceFile,
            @AuthenticationPrincipal User actor) {
        ProofOfDelivery.ProofType type = ProofOfDelivery.ProofType.valueOf(proofType.trim().toUpperCase());
        return opsService.submitProofOfDelivery(
                trackingNumber, agentId, recipientName, relationshipToReceiver, type, remarks, evidenceFile, actor);
    }

    @GetMapping("/pod/evidence/{filename:.+}")
    public ResponseEntity<Resource> getPodEvidence(@PathVariable String filename) {
        try {
            Path file = podUploadDir.resolve(filename).normalize();
            if (!file.startsWith(podUploadDir) || !Files.exists(file)) {
                throw new ApiException(HttpStatus.NOT_FOUND, "Evidence file not found.");
            }
            Resource resource = new UrlResource(file.toUri());
            String contentType = Files.probeContentType(file);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getFileName() + "\"")
                    .contentType(MediaType.parseMediaType(contentType != null ? contentType : "application/octet-stream"))
                    .body(resource);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to read evidence file.");
        }
    }

    private Map<String, Object> toAgentDto(DeliveryAgent ag) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("agentId", ag.getAgentId());
        m.put("userId", ag.getUser() != null ? ag.getUser().getUserId() : null);
        m.put("fullName", ag.getFullName());
        m.put("phone", ag.getPhone());
        m.put("email", ag.getEmail());
        m.put("vehicleNumber", ag.getVehicleNumber());
        m.put("assignedArea", ag.getAssignedArea());
        m.put("employmentStatus", ag.getEmploymentStatus().name());
        m.put("createdAt", ag.getCreatedAt());
        return m;
    }

    private String required(Object val, String msg) {
        if (val == null || val.toString().trim().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, msg);
        }
        return val.toString().trim();
    }
}
