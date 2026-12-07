package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.DeliveryAgent;
import in.parsalparivahanam.entity.Parcel;
import in.parsalparivahanam.entity.User;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.DeliveryAgentRepository;
import in.parsalparivahanam.repository.ParcelRepository;
import in.parsalparivahanam.service.ParcelService;
import in.parsalparivahanam.service.QrCodeService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/internal/parcels")
public class ParcelController {

    private final ParcelService parcelService;
    private final ParcelRepository parcelRepository;
    private final DeliveryAgentRepository agentRepository;
    private final QrCodeService qrCodeService;

    public ParcelController(
            ParcelService parcelService,
            ParcelRepository parcelRepository,
            DeliveryAgentRepository agentRepository,
            QrCodeService qrCodeService) {
        this.parcelService = parcelService;
        this.parcelRepository = parcelRepository;
        this.agentRepository = agentRepository;
        this.qrCodeService = qrCodeService;
    }

    @GetMapping
    public List<Map<String, Object>> searchParcels(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) Long agentId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false, defaultValue = "false") boolean includeArchived,
            @AuthenticationPrincipal User actor) {

        Long effectiveAgentId = agentId;
        if (actor.getRole() == User.Role.AGENT) {
            DeliveryAgent ag = agentRepository.findByUser_UserId(actor.getUserId())
                    .orElseGet(() -> {
                        DeliveryAgent created = new DeliveryAgent();
                        created.setUser(actor);
                        created.setFullName(actor.getFullName());
                        created.setPhone(actor.getPhone());
                        created.setEmail(actor.getEmail());
                        created.setVehicleNumber("UNASSIGNED");
                        created.setAssignedArea("General");
                        created.setEmploymentStatus(DeliveryAgent.EmploymentStatus.ACTIVE);
                        return agentRepository.save(created);
                    });
            effectiveAgentId = ag.getAgentId();
        }

        return parcelRepository.searchParcels(
                        q,
                        status,
                        destination,
                        effectiveAgentId,
                        fromDate != null ? fromDate.atStartOfDay() : null,
                        toDate != null ? toDate.atTime(LocalTime.MAX) : null,
                        includeArchived)
                .stream()
                .map(p -> parcelService.toInternalParcelDto(p, false))
                .toList();
    }

    @GetMapping("/track/{trackingNumber}")
    public Map<String, Object> getByTrackingNumber(@PathVariable String trackingNumber) {
        Parcel p = parcelRepository.findByTrackingNumber(trackingNumber.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel not found: " + trackingNumber));
        Map<String, Object> dto = parcelService.toInternalParcelDto(p, true);
        dto.put("qrCodeDataUrl", qrCodeService.generateTrackingQrBase64(p.getTrackingNumber()));
        return dto;
    }

    @PostMapping("/bulk-track")
    public Map<String, Object> bulkTrack(@RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<String> ids = (List<String>) body.get("trackingNumbers");
        return parcelService.bulkTrack(ids, true);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, Object> bookParcel(@RequestBody Map<String, Object> body, @AuthenticationPrincipal User actor) {
        return parcelService.bookParcel(body, actor);
    }

    @PatchMapping("/{parcelId}/status")
    public Map<String, Object> updateStatus(
            @PathVariable Long parcelId,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User actor) {
        return parcelService.updateStatus(
                parcelId,
                body.get("statusCode"),
                body.get("location"),
                body.get("remarks"),
                actor
        );
    }

    @PostMapping("/{parcelId}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public Map<String, String> cancelParcel(
            @PathVariable Long parcelId,
            @RequestParam(defaultValue = "false") boolean archiveOnly,
            @AuthenticationPrincipal User actor) {
        parcelService.cancelOrArchiveParcel(parcelId, archiveOnly, actor);
        return Map.of("message", archiveOnly ? "Parcel archived." : "Parcel cancelled.");
    }

    @GetMapping("/{trackingNumber}/qr")
    public ResponseEntity<byte[]> getQrPng(@PathVariable String trackingNumber) {
        byte[] png = qrCodeService.generateTrackingQrPng(trackingNumber.trim().toUpperCase(), 260);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + trackingNumber + "-qr.png\"")
                .contentType(MediaType.IMAGE_PNG)
                .body(png);
    }
}
