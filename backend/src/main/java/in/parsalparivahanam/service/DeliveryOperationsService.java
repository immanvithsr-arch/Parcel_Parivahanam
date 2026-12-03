package in.parsalparivahanam.service;

import in.parsalparivahanam.entity.*;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class DeliveryOperationsService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "pdf", "webp");

    private final ParcelRepository parcelRepository;
    private final DeliveryAgentRepository agentRepository;
    private final DeliveryAssignmentRepository assignmentRepository;
    private final DeliveryAttemptRepository attemptRepository;
    private final ProofOfDeliveryRepository podRepository;
    private final TrackingHistoryRepository historyRepository;
    private final AuditLogService auditLogService;
    private final Path podUploadDir;

    public DeliveryOperationsService(
            ParcelRepository parcelRepository,
            DeliveryAgentRepository agentRepository,
            DeliveryAssignmentRepository assignmentRepository,
            DeliveryAttemptRepository attemptRepository,
            ProofOfDeliveryRepository podRepository,
            TrackingHistoryRepository historyRepository,
            AuditLogService auditLogService,
            @Value("${app.upload.pod-dir:./uploads/pod}") String podUploadDir) {
        this.parcelRepository = parcelRepository;
        this.agentRepository = agentRepository;
        this.assignmentRepository = assignmentRepository;
        this.attemptRepository = attemptRepository;
        this.podRepository = podRepository;
        this.historyRepository = historyRepository;
        this.auditLogService = auditLogService;
        this.podUploadDir = Paths.get(podUploadDir).toAbsolutePath().normalize();
    }

    @Transactional
    public Map<String, Object> assignParcel(Long parcelId, Long agentId, String notes, User actor) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel not found."));
        if (Set.of("DELIVERED", "CANCELLED", "LOST").contains(parcel.getCurrentStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot assign a parcel in terminal status: " + parcel.getCurrentStatus());
        }

        DeliveryAgent agent = agentRepository.findById(agentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery agent not found."));
        if (agent.getEmploymentStatus() != DeliveryAgent.EmploymentStatus.ACTIVE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selected delivery agent is not ACTIVE.");
        }

        assignmentRepository.findByParcel_ParcelIdAndAssignmentStatus(parcelId, DeliveryAssignment.AssignmentStatus.ACTIVE)
                .ifPresent(existing -> {
                    existing.setAssignmentStatus(DeliveryAssignment.AssignmentStatus.REASSIGNED);
                    existing.setClosedAt(LocalDateTime.now());
                    assignmentRepository.save(existing);
                });

        DeliveryAssignment assignment = new DeliveryAssignment();
        assignment.setParcel(parcel);
        assignment.setAgent(agent);
        assignment.setAssignedBy(actor);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setAssignmentStatus(DeliveryAssignment.AssignmentStatus.ACTIVE);
        assignment.setNotes(notes);
        DeliveryAssignment saved = assignmentRepository.save(assignment);

        parcel.setCurrentAgent(agent);
        parcelRepository.save(parcel);

        TrackingHistory event = new TrackingHistory();
        event.setParcel(parcel);
        event.setStatusCode(parcel.getCurrentStatus());
        event.setLocation(parcel.getCurrentLocation());
        event.setRemarks("Assigned to delivery agent " + agent.getFullName() + " (" + agent.getVehicleNumber() + ")");
        event.setUpdatedBy(actor);
        event.setEventAt(LocalDateTime.now());
        historyRepository.save(event);

        auditLogService.log(actor, "ASSIGN_PARCEL", "PARCEL", parcel.getTrackingNumber(),
                "Assigned to agent " + agent.getFullName());

        return toAssignmentDto(saved);
    }

    @Transactional
    public Map<String, Object> recordAttempt(
            String trackingNumber,
            Long agentId,
            DeliveryAttempt.AttemptResult result,
            String failureReason,
            String remarks,
            LocalDate nextAttemptDate,
            User actor) {
        Parcel parcel = parcelRepository.findByTrackingNumber(trackingNumber.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel not found: " + trackingNumber));

        if (Set.of("DELIVERED", "CANCELLED", "LOST").contains(parcel.getCurrentStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot record delivery attempt for terminal parcel.");
        }

        DeliveryAgent agent = resolveAgent(agentId, parcel, actor);
        int nextNumber = (int) attemptRepository.countByParcel_ParcelId(parcel.getParcelId()) + 1;

        DeliveryAttempt attempt = new DeliveryAttempt();
        attempt.setParcel(parcel);
        attempt.setAgent(agent);
        attempt.setAttemptNumber(nextNumber);
        attempt.setAttemptAt(LocalDateTime.now());
        attempt.setAttemptResult(result);
        attempt.setFailureReason(failureReason);
        attempt.setRemarks(remarks);
        attempt.setNextAttemptDate(nextAttemptDate);
        DeliveryAttempt saved = attemptRepository.save(attempt);

        if (result != DeliveryAttempt.AttemptResult.SUCCESSFUL) {
            parcel.setCurrentStatus("DELIVERY_FAILED");
            parcelRepository.save(parcel);

            TrackingHistory event = new TrackingHistory();
            event.setParcel(parcel);
            event.setStatusCode("DELIVERY_FAILED");
            event.setLocation(parcel.getCurrentLocation());
            event.setRemarks("Attempt #" + nextNumber + " failed: " + result.name() + (failureReason != null && !failureReason.isBlank() ? " - " + failureReason : ""));
            event.setUpdatedBy(actor);
            event.setEventAt(LocalDateTime.now());
            historyRepository.save(event);
        }

        auditLogService.log(actor, "RECORD_ATTEMPT", "PARCEL", parcel.getTrackingNumber(),
                "Attempt #" + nextNumber + ": " + result.name());

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("attemptId", saved.getAttemptId());
        dto.put("trackingNumber", parcel.getTrackingNumber());
        dto.put("attemptNumber", saved.getAttemptNumber());
        dto.put("attemptAt", saved.getAttemptAt());
        dto.put("attemptResult", saved.getAttemptResult().name());
        dto.put("failureReason", saved.getFailureReason());
        dto.put("remarks", saved.getRemarks());
        dto.put("nextAttemptDate", saved.getNextAttemptDate());
        dto.put("agentName", agent.getFullName());
        return dto;
    }

    @Transactional
    public Map<String, Object> submitProofOfDelivery(
            String trackingNumber,
            Long agentId,
            String recipientName,
            String relationshipToReceiver,
            ProofOfDelivery.ProofType proofType,
            String remarks,
            MultipartFile evidenceFile,
            User actor) {
        Parcel parcel = parcelRepository.findByTrackingNumber(trackingNumber.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel not found: " + trackingNumber));

        if (podRepository.existsByParcel_ParcelId(parcel.getParcelId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Proof of Delivery already recorded for this parcel.");
        }
        if (Set.of("CANCELLED", "LOST").contains(parcel.getCurrentStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot record POD for a cancelled or lost parcel.");
        }

        DeliveryAgent agent = resolveAgent(agentId, parcel, actor);
        String savedPath = storeEvidenceFile(parcel.getTrackingNumber(), evidenceFile);

        ProofOfDelivery pod = new ProofOfDelivery();
        pod.setParcel(parcel);
        pod.setAgent(agent);
        pod.setRecipientName(recipientName.trim());
        pod.setRelationshipToReceiver(relationshipToReceiver.trim());
        pod.setDeliveredAt(LocalDateTime.now());
        pod.setProofType(proofType);
        pod.setEvidenceFilePath(savedPath);
        pod.setRemarks(remarks);
        ProofOfDelivery savedPod = podRepository.save(pod);

        parcel.setCurrentStatus("DELIVERED");
        parcel.setCurrentLocation(parcel.getDestinationCity() + " (Delivered)");
        if (parcel.getPaymentMethod() == Parcel.PaymentMethod.COD) {
            parcel.setPaymentStatus(Parcel.PaymentStatus.COD_COLLECTED);
        }
        parcelRepository.save(parcel);

        TrackingHistory event = new TrackingHistory();
        event.setParcel(parcel);
        event.setStatusCode("DELIVERED");
        event.setLocation(parcel.getCurrentLocation());
        event.setRemarks("Delivered to " + recipientName.trim() + " (" + relationshipToReceiver.trim() + ") via " + proofType.name());
        event.setUpdatedBy(actor);
        event.setEventAt(LocalDateTime.now());
        historyRepository.save(event);

        assignmentRepository.findByParcel_ParcelIdAndAssignmentStatus(parcel.getParcelId(), DeliveryAssignment.AssignmentStatus.ACTIVE)
                .ifPresent(active -> {
                    active.setAssignmentStatus(DeliveryAssignment.AssignmentStatus.COMPLETED);
                    active.setClosedAt(LocalDateTime.now());
                    assignmentRepository.save(active);
                });

        auditLogService.log(actor, "SUBMIT_POD", "PARCEL", parcel.getTrackingNumber(),
                "Delivered to " + recipientName.trim() + " (" + proofType.name() + ")");

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("podId", savedPod.getPodId());
        dto.put("trackingNumber", parcel.getTrackingNumber());
        dto.put("recipientName", savedPod.getRecipientName());
        dto.put("relationshipToReceiver", savedPod.getRelationshipToReceiver());
        dto.put("deliveredAt", savedPod.getDeliveredAt());
        dto.put("proofType", savedPod.getProofType().name());
        dto.put("evidenceFilePath", savedPod.getEvidenceFilePath());
        dto.put("remarks", savedPod.getRemarks());
        dto.put("agentName", agent.getFullName());
        return dto;
    }

    public Map<String, Object> toAssignmentDto(DeliveryAssignment a) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("assignmentId", a.getAssignmentId());
        dto.put("parcelId", a.getParcel().getParcelId());
        dto.put("trackingNumber", a.getParcel().getTrackingNumber());
        dto.put("agentId", a.getAgent().getAgentId());
        dto.put("agentName", a.getAgent().getFullName());
        dto.put("assignedBy", a.getAssignedBy() != null ? a.getAssignedBy().getFullName() : "System");
        dto.put("assignedAt", a.getAssignedAt());
        dto.put("assignmentStatus", a.getAssignmentStatus().name());
        dto.put("notes", a.getNotes());
        dto.put("closedAt", a.getClosedAt());
        return dto;
    }

    private DeliveryAgent resolveAgent(Long agentId, Parcel parcel, User actor) {
        if (actor.getRole() == User.Role.AGENT) {
            return agentRepository.findByUser_UserId(actor.getUserId())
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No delivery agent profile linked to your user account."));
        }
        if (agentId != null) {
            return agentRepository.findById(agentId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery agent not found."));
        }
        if (parcel.getCurrentAgent() != null) {
            return parcel.getCurrentAgent();
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "Please select a delivery agent.");
    }

    private String storeEvidenceFile(String trackingNumber, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Evidence file must be 5MB or smaller.");
        }
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot >= 0 && dot < original.length() - 1) {
            ext = original.substring(dot + 1).toLowerCase();
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported evidence file type. Allowed: jpg, jpeg, png, webp, pdf.");
        }
        try {
            Files.createDirectories(podUploadDir);
            String filename = trackingNumber + "_" + System.currentTimeMillis() + "." + ext;
            Path target = podUploadDir.resolve(filename).normalize();
            if (!target.startsWith(podUploadDir)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file path.");
            }
            file.transferTo(target);
            return filename;
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store POD evidence file.");
        }
    }
}
