package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.AppSetting;
import in.parsalparivahanam.entity.Complaint;
import in.parsalparivahanam.entity.Parcel;
import in.parsalparivahanam.entity.PinCodeDirectory;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.*;
import in.parsalparivahanam.service.ParcelService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.Year;
import java.util.*;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final ParcelService parcelService;
    private final PinCodeDirectoryRepository pinRepository;
    private final ComplaintRepository complaintRepository;
    private final ParcelRepository parcelRepository;
    private final AppSettingRepository settingRepository;

    public PublicController(
            ParcelService parcelService,
            PinCodeDirectoryRepository pinRepository,
            ComplaintRepository complaintRepository,
            ParcelRepository parcelRepository,
            AppSettingRepository settingRepository) {
        this.parcelService = parcelService;
        this.pinRepository = pinRepository;
        this.complaintRepository = complaintRepository;
        this.parcelRepository = parcelRepository;
        this.settingRepository = settingRepository;
    }

    @GetMapping("/track/{trackingNumber}")
    public Map<String, Object> trackParcel(@PathVariable String trackingNumber) {
        return parcelService.getPublicTracking(trackingNumber);
    }

    @PostMapping("/bulk-track")
    public Map<String, Object> bulkTrack(@RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<String> ids = (List<String>) body.get("trackingNumbers");
        return parcelService.bulkTrack(ids, false);
    }

    @GetMapping("/pincodes")
    public List<PinCodeDirectory> searchPinCodes(@RequestParam(required = false, defaultValue = "") String q) {
        return pinRepository.search(q);
    }

    @PostMapping("/complaints")
    public Map<String, Object> submitComplaint(@RequestBody Map<String, String> body) {
        String name = body.get("reporterName");
        String contact = body.get("reporterContact");
        String categoryStr = body.get("category");
        String description = body.get("description");
        String trackingNumber = body.get("trackingNumber");

        if (name == null || name.isBlank() || contact == null || contact.isBlank() || description == null || description.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Name, contact, and description are required.");
        }

        Complaint.Category category;
        try {
            category = Complaint.Category.valueOf(categoryStr != null ? categoryStr.trim().toUpperCase() : "OTHER");
        } catch (IllegalArgumentException e) {
            category = Complaint.Category.OTHER;
        }

        Parcel parcel = null;
        if (trackingNumber != null && !trackingNumber.isBlank()) {
            parcel = parcelRepository.findByTrackingNumber(trackingNumber.trim().toUpperCase()).orElse(null);
        }

        Complaint c = new Complaint();
        c.setTicketNumber("TKT-" + Year.now().getValue() + "-" + (1000 + RANDOM.nextInt(9000)));
        c.setParcel(parcel);
        c.setTrackingNumber(trackingNumber != null ? trackingNumber.trim().toUpperCase() : null);
        c.setReporterName(name.trim());
        c.setReporterContact(contact.trim());
        c.setCategory(category);
        c.setDescription(description.trim());
        c.setPriority(Complaint.Priority.MEDIUM);
        c.setStatus(Complaint.Status.OPEN);

        Complaint saved = complaintRepository.save(c);
        return Map.of(
                "ticketNumber", saved.getTicketNumber(),
                "status", saved.getStatus().name(),
                "createdAt", saved.getCreatedAt(),
                "message", "Complaint registered successfully. Keep your ticket number for reference."
        );
    }

    @GetMapping("/complaints/lookup")
    public Map<String, Object> lookupComplaint(
            @RequestParam String ticketNumber,
            @RequestParam String trackingNumber) {
        Complaint c = complaintRepository.findByTicketNumberAndTrackingNumber(
                        ticketNumber.trim().toUpperCase(),
                        trackingNumber.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No matching complaint found for the provided Ticket Number and Tracking Number."));

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ticketNumber", c.getTicketNumber());
        res.put("trackingNumber", c.getTrackingNumber());
        res.put("category", c.getCategory().name());
        res.put("status", c.getStatus().name());
        res.put("priority", c.getPriority().name());
        res.put("resolutionRemarks", c.getResolutionRemarks());
        res.put("createdAt", c.getCreatedAt());
        res.put("resolvedAt", c.getResolvedAt());
        return res;
    }

    @GetMapping("/settings")
    public Map<String, String> getPublicSettings() {
        Map<String, String> map = new LinkedHashMap<>();
        for (AppSetting s : settingRepository.findAll()) {
            map.put(s.getSettingKey(), s.getSettingValue());
        }
        return map;
    }
}
