package in.parsalparivahanam.service;

import in.parsalparivahanam.entity.*;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;

@Service
public class ParcelService {

    private static final String ALPHANUM = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Set<String> TERMINAL_STATUSES = Set.of("DELIVERED", "CANCELLED", "LOST");
    private static final Set<String> VALID_STATUSES = Set.of(
            "BOOKED", "PICKED_UP", "IN_TRANSIT", "AT_DESTINATION_HUB",
            "OUT_FOR_DELIVERY", "DELIVERED", "DELIVERY_FAILED",
            "RETURN_TO_ORIGIN", "CANCELLED", "LOST"
    );

    private final ParcelRepository parcelRepository;
    private final CustomerRepository customerRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;
    private final DeliveryAttemptRepository deliveryAttemptRepository;
    private final ProofOfDeliveryRepository proofOfDeliveryRepository;
    private final QrCodeService qrCodeService;
    private final AuditLogService auditLogService;

    public ParcelService(
            ParcelRepository parcelRepository,
            CustomerRepository customerRepository,
            TrackingHistoryRepository trackingHistoryRepository,
            DeliveryAttemptRepository deliveryAttemptRepository,
            ProofOfDeliveryRepository proofOfDeliveryRepository,
            QrCodeService qrCodeService,
            AuditLogService auditLogService) {
        this.parcelRepository = parcelRepository;
        this.customerRepository = customerRepository;
        this.trackingHistoryRepository = trackingHistoryRepository;
        this.deliveryAttemptRepository = deliveryAttemptRepository;
        this.proofOfDeliveryRepository = proofOfDeliveryRepository;
        this.qrCodeService = qrCodeService;
        this.auditLogService = auditLogService;
    }

    public String generateUniqueTrackingNumber() {
        int year = Year.now().getValue();
        for (int attempt = 0; attempt < 15; attempt++) {
            StringBuilder sb = new StringBuilder("CPT-").append(year).append("-");
            for (int i = 0; i < 6; i++) {
                sb.append(ALPHANUM.charAt(RANDOM.nextInt(ALPHANUM.length())));
            }
            String candidate = sb.toString();
            if (!parcelRepository.existsByTrackingNumber(candidate)) {
                return candidate;
            }
        }
        throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to generate unique tracking number.");
    }

    @Transactional
    public Map<String, Object> bookParcel(Map<String, Object> payload, User staffUser) {
        Customer sender = resolveOrCreateCustomer(payload, "sender");
        Customer receiver = resolveOrCreateCustomer(payload, "receiver");

        String parcelType = requiredString(payload.get("parcelType"), "Parcel type is required");
        String description = optionalString(payload.get("description"));
        BigDecimal weightKg = requiredDecimal(payload.get("weightKg"), "Weight must be greater than 0");
        if (weightKg.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Weight must be greater than 0 kg.");
        }

        BigDecimal deliveryCharge = requiredDecimal(payload.get("deliveryCharge"), "Delivery charge is required");
        if (deliveryCharge.compareTo(BigDecimal.ZERO) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Delivery charge cannot be negative.");
        }

        Parcel.ServiceType serviceType = parseEnum(Parcel.ServiceType.class, optionalString(payload.get("serviceType")), Parcel.ServiceType.STANDARD);
        Parcel.PaymentMethod paymentMethod = parseEnum(Parcel.PaymentMethod.class, optionalString(payload.get("paymentMethod")), Parcel.PaymentMethod.PREPAID);
        Parcel.PaymentStatus paymentStatus = parseEnum(Parcel.PaymentStatus.class, optionalString(payload.get("paymentStatus")), Parcel.PaymentStatus.PAID);

        LocalDate expectedDate = null;
        String expectedDateStr = optionalString(payload.get("expectedDeliveryDate"));
        if (expectedDateStr != null && !expectedDateStr.isBlank()) {
            expectedDate = LocalDate.parse(expectedDateStr);
        }

        String originPin = optionalString(payload.get("originPin"));
        if (originPin == null || originPin.isBlank()) originPin = sender.getPinCode();
        String destPin = optionalString(payload.get("destinationPin"));
        if (destPin == null || destPin.isBlank()) destPin = receiver.getPinCode();
        String destCity = optionalString(payload.get("destinationCity"));
        if (destCity == null || destCity.isBlank()) destCity = receiver.getCity();

        String trackingNumber = generateUniqueTrackingNumber();

        Parcel parcel = new Parcel();
        parcel.setTrackingNumber(trackingNumber);
        parcel.setSender(sender);
        parcel.setReceiver(receiver);
        parcel.setParcelType(parcelType);
        parcel.setDescription(description);
        parcel.setWeightKg(weightKg);
        parcel.setBookingDate(LocalDateTime.now());
        parcel.setExpectedDeliveryDate(expectedDate);
        parcel.setServiceType(serviceType);
        parcel.setOriginPin(originPin);
        parcel.setDestinationPin(destPin);
        parcel.setDestinationCity(destCity);
        parcel.setDeliveryCharge(deliveryCharge);
        parcel.setPaymentMethod(paymentMethod);
        parcel.setPaymentStatus(paymentStatus);
        parcel.setCurrentStatus("BOOKED");
        parcel.setCurrentLocation(sender.getCity() + " Booking Counter");
        parcel.setCreatedBy(staffUser);

        Parcel saved = parcelRepository.save(parcel);

        TrackingHistory initialEvent = new TrackingHistory();
        initialEvent.setParcel(saved);
        initialEvent.setStatusCode("BOOKED");
        initialEvent.setLocation(saved.getCurrentLocation());
        initialEvent.setRemarks("Parcel booked and tracking ID generated.");
        initialEvent.setUpdatedBy(staffUser);
        initialEvent.setEventAt(LocalDateTime.now());
        trackingHistoryRepository.save(initialEvent);

        auditLogService.log(staffUser, "BOOK_PARCEL", "PARCEL", saved.getTrackingNumber(),
                "Booked parcel from " + sender.getCity() + " to " + destCity);

        Map<String, Object> result = toInternalParcelDto(saved, true);
        result.put("qrCodeDataUrl", qrCodeService.generateTrackingQrBase64(saved.getTrackingNumber()));
        return result;
    }

    @Transactional
    public Map<String, Object> updateStatus(Long parcelId, String newStatus, String location, String remarks, User actor) {
        if (!VALID_STATUSES.contains(newStatus)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid parcel status: " + newStatus);
        }
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel not found."));

        String current = parcel.getCurrentStatus();
        if (TERMINAL_STATUSES.contains(current) && !current.equals(newStatus)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Parcel in terminal status (" + current + ") cannot be transitioned to " + newStatus + ".");
        }
        if ("BOOKED".equals(newStatus) && !"BOOKED".equals(current)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot revert an active parcel back to BOOKED.");
        }
        if ("DELIVERED".equals(newStatus) && !proofOfDeliveryRepository.existsByParcel_ParcelId(parcelId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Proof of Delivery must be recorded to mark a parcel as DELIVERED.");
        }

        if (actor.getRole() == User.Role.AGENT) {
            if (parcel.getCurrentAgent() == null || parcel.getCurrentAgent().getUser() == null
                    || !parcel.getCurrentAgent().getUser().getUserId().equals(actor.getUserId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Agents can only update parcels assigned to them.");
            }
            if (!Set.of("PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERY_FAILED").contains(newStatus)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Agents are not permitted to set status to " + newStatus);
            }
        }

        String effectiveLocation = (location != null && !location.isBlank()) ? location.trim() : parcel.getCurrentLocation();
        parcel.setCurrentStatus(newStatus);
        parcel.setCurrentLocation(effectiveLocation);
        parcelRepository.save(parcel);

        TrackingHistory event = new TrackingHistory();
        event.setParcel(parcel);
        event.setStatusCode(newStatus);
        event.setLocation(effectiveLocation);
        event.setRemarks(remarks != null ? remarks.trim() : "Status updated to " + newStatus);
        event.setUpdatedBy(actor);
        event.setEventAt(LocalDateTime.now());
        trackingHistoryRepository.save(event);

        auditLogService.log(actor, "UPDATE_PARCEL_STATUS", "PARCEL", parcel.getTrackingNumber(),
                current + " -> " + newStatus + " at " + effectiveLocation);

        return toInternalParcelDto(parcel, true);
    }

    @Transactional
    public void cancelOrArchiveParcel(Long parcelId, boolean archiveOnly, User actor) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel not found."));

        if (archiveOnly) {
            parcel.setIsArchived(true);
            parcelRepository.save(parcel);
            auditLogService.log(actor, "ARCHIVE_PARCEL", "PARCEL", parcel.getTrackingNumber(), "Parcel archived");
            return;
        }

        if ("DELIVERED".equals(parcel.getCurrentStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Delivered parcels cannot be cancelled. Use archive instead.");
        }

        parcel.setCurrentStatus("CANCELLED");
        parcelRepository.save(parcel);

        TrackingHistory event = new TrackingHistory();
        event.setParcel(parcel);
        event.setStatusCode("CANCELLED");
        event.setLocation(parcel.getCurrentLocation());
        event.setRemarks("Shipment cancelled by " + actor.getFullName());
        event.setUpdatedBy(actor);
        event.setEventAt(LocalDateTime.now());
        trackingHistoryRepository.save(event);

        auditLogService.log(actor, "CANCEL_PARCEL", "PARCEL", parcel.getTrackingNumber(), "Parcel cancelled");
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getPublicTracking(String trackingNumber) {
        Parcel parcel = parcelRepository.findByTrackingNumber(trackingNumber.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No shipment found with tracking ID: " + trackingNumber));
        return toPublicTrackingDto(parcel);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> bulkTrack(List<String> rawIds, boolean includeInternalDetails) {
        if (rawIds == null || rawIds.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please provide at least one tracking number.");
        }
        List<String> cleaned = rawIds.stream()
                .filter(Objects::nonNull)
                .map(s -> s.trim().toUpperCase())
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();

        if (cleaned.size() > 50) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Maximum 50 tracking IDs are allowed per bulk tracking request.");
        }

        List<Parcel> foundParcels = parcelRepository.findByTrackingNumberIn(cleaned);
        Map<String, Parcel> byTracking = new HashMap<>();
        for (Parcel p : foundParcels) {
            byTracking.put(p.getTrackingNumber().toUpperCase(), p);
        }

        List<Map<String, Object>> results = new ArrayList<>();
        List<String> notFound = new ArrayList<>();

        for (String id : cleaned) {
            Parcel p = byTracking.get(id);
            if (p != null) {
                results.add(includeInternalDetails ? toInternalParcelDto(p, false) : toPublicTrackingDto(p));
            } else {
                notFound.add(id);
            }
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("requestedCount", cleaned.size());
        response.put("foundCount", results.size());
        response.put("notFoundCount", notFound.size());
        response.put("results", results);
        response.put("notFoundIds", notFound);
        return response;
    }

    public Map<String, Object> toPublicTrackingDto(Parcel p) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("trackingNumber", p.getTrackingNumber());
        dto.put("serviceType", p.getServiceType().name());
        dto.put("parcelType", p.getParcelType());
        dto.put("originCity", p.getSender().getCity());
        dto.put("originPin", p.getOriginPin());
        dto.put("destinationCity", p.getDestinationCity());
        dto.put("destinationPin", p.getDestinationPin());
        dto.put("bookingDate", p.getBookingDate());
        dto.put("expectedDeliveryDate", p.getExpectedDeliveryDate());
        dto.put("currentStatus", p.getCurrentStatus());
        dto.put("currentLocation", p.getCurrentLocation());
        dto.put("lastUpdatedAt", p.getUpdatedAt());

        List<Map<String, Object>> timeline = trackingHistoryRepository.findByParcel_ParcelIdOrderByEventAtAsc(p.getParcelId())
                .stream()
                .map(h -> {
                    Map<String, Object> ev = new LinkedHashMap<>();
                    ev.put("statusCode", h.getStatusCode());
                    ev.put("location", h.getLocation());
                    ev.put("remarks", h.getRemarks());
                    ev.put("eventAt", h.getEventAt());
                    return ev;
                }).toList();
        dto.put("timeline", timeline);

        List<Map<String, Object>> attempts = deliveryAttemptRepository.findByParcel_ParcelIdOrderByAttemptNumberAsc(p.getParcelId())
                .stream()
                .map(a -> {
                    Map<String, Object> at = new LinkedHashMap<>();
                    at.put("attemptNumber", a.getAttemptNumber());
                    at.put("attemptAt", a.getAttemptAt());
                    at.put("attemptResult", a.getAttemptResult().name());
                    at.put("failureReason", a.getFailureReason());
                    at.put("nextAttemptDate", a.getNextAttemptDate());
                    return at;
                }).toList();
        dto.put("attempts", attempts);

        proofOfDeliveryRepository.findByParcel_ParcelId(p.getParcelId()).ifPresent(pod -> {
            Map<String, Object> podSummary = new LinkedHashMap<>();
            podSummary.put("deliveredAt", pod.getDeliveredAt());
            podSummary.put("proofType", pod.getProofType().name());
            podSummary.put("relationshipToReceiver", pod.getRelationshipToReceiver());
            dto.put("deliveryConfirmation", podSummary);
        });

        return dto;
    }

    public Map<String, Object> toInternalParcelDto(Parcel p, boolean includeDetails) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("parcelId", p.getParcelId());
        dto.put("trackingNumber", p.getTrackingNumber());
        dto.put("parcelType", p.getParcelType());
        dto.put("description", p.getDescription());
        dto.put("weightKg", p.getWeightKg());
        dto.put("bookingDate", p.getBookingDate());
        dto.put("expectedDeliveryDate", p.getExpectedDeliveryDate());
        dto.put("serviceType", p.getServiceType().name());
        dto.put("originPin", p.getOriginPin());
        dto.put("destinationPin", p.getDestinationPin());
        dto.put("destinationCity", p.getDestinationCity());
        dto.put("deliveryCharge", p.getDeliveryCharge());
        dto.put("paymentMethod", p.getPaymentMethod().name());
        dto.put("paymentStatus", p.getPaymentStatus().name());
        dto.put("currentStatus", p.getCurrentStatus());
        dto.put("currentLocation", p.getCurrentLocation());
        dto.put("isArchived", p.getIsArchived());
        dto.put("updatedAt", p.getUpdatedAt());

        dto.put("sender", Map.of(
                "customerId", p.getSender().getCustomerId(),
                "fullName", p.getSender().getFullName(),
                "phone", p.getSender().getPhone(),
                "city", p.getSender().getCity(),
                "state", p.getSender().getState(),
                "pinCode", p.getSender().getPinCode(),
                "address", p.getSender().getAddress()
        ));
        dto.put("receiver", Map.of(
                "customerId", p.getReceiver().getCustomerId(),
                "fullName", p.getReceiver().getFullName(),
                "phone", p.getReceiver().getPhone(),
                "city", p.getReceiver().getCity(),
                "state", p.getReceiver().getState(),
                "pinCode", p.getReceiver().getPinCode(),
                "address", p.getReceiver().getAddress()
        ));

        if (p.getCurrentAgent() != null) {
            dto.put("currentAgent", Map.of(
                    "agentId", p.getCurrentAgent().getAgentId(),
                    "fullName", p.getCurrentAgent().getFullName(),
                    "phone", p.getCurrentAgent().getPhone(),
                    "vehicleNumber", p.getCurrentAgent().getVehicleNumber()
            ));
        }

        if (includeDetails) {
            dto.put("timeline", trackingHistoryRepository.findByParcel_ParcelIdOrderByEventAtAsc(p.getParcelId())
                    .stream().map(h -> {
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("historyId", h.getHistoryId());
                        m.put("statusCode", h.getStatusCode());
                        m.put("location", h.getLocation());
                        m.put("remarks", h.getRemarks());
                        m.put("eventAt", h.getEventAt());
                        m.put("updatedBy", h.getUpdatedBy() != null ? h.getUpdatedBy().getFullName() : "System");
                        return m;
                    }).toList());

            dto.put("attempts", deliveryAttemptRepository.findByParcel_ParcelIdOrderByAttemptNumberAsc(p.getParcelId())
                    .stream().map(a -> {
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("attemptId", a.getAttemptId());
                        m.put("attemptNumber", a.getAttemptNumber());
                        m.put("attemptAt", a.getAttemptAt());
                        m.put("attemptResult", a.getAttemptResult().name());
                        m.put("failureReason", a.getFailureReason());
                        m.put("remarks", a.getRemarks());
                        m.put("nextAttemptDate", a.getNextAttemptDate());
                        m.put("agentName", a.getAgent().getFullName());
                        return m;
                    }).toList());

            proofOfDeliveryRepository.findByParcel_ParcelId(p.getParcelId()).ifPresent(pod -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("podId", pod.getPodId());
                m.put("recipientName", pod.getRecipientName());
                m.put("relationshipToReceiver", pod.getRelationshipToReceiver());
                m.put("deliveredAt", pod.getDeliveredAt());
                m.put("proofType", pod.getProofType().name());
                m.put("evidenceFilePath", pod.getEvidenceFilePath());
                m.put("remarks", pod.getRemarks());
                m.put("agentName", pod.getAgent().getFullName());
                dto.put("proofOfDelivery", m);
            });
        }
        return dto;
    }

    @SuppressWarnings("unchecked")
    private Customer resolveOrCreateCustomer(Map<String, Object> payload, String prefix) {
        Object idObj = payload.get(prefix + "Id");
        if (idObj != null && !idObj.toString().isBlank()) {
            Long id = Long.parseLong(idObj.toString());
            return customerRepository.findById(id)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Selected " + prefix + " customer not found."));
        }
        Object nestedObj = payload.get(prefix);
        if (nestedObj instanceof Map<?, ?> mapRaw) {
            Map<String, Object> map = (Map<String, Object>) mapRaw;
            if (map.get("customerId") != null && !map.get("customerId").toString().isBlank()) {
                Long id = Long.parseLong(map.get("customerId").toString());
                return customerRepository.findById(id)
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Selected " + prefix + " customer not found."));
            }
            Customer c = new Customer();
            c.setFullName(requiredString(map.get("fullName"), prefix + " full name is required"));
            c.setPhone(requiredString(map.get("phone"), prefix + " phone is required"));
            c.setEmail(optionalString(map.get("email")));
            c.setAddress(requiredString(map.get("address"), prefix + " address is required"));
            c.setCity(requiredString(map.get("city"), prefix + " city is required"));
            c.setDistrict(optionalString(map.get("district")) != null ? optionalString(map.get("district")) : c.getCity());
            c.setState(requiredString(map.get("state"), prefix + " state is required"));
            c.setPinCode(requiredString(map.get("pinCode"), prefix + " PIN code is required"));
            return customerRepository.save(c);
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "Missing " + prefix + " customer information.");
    }

    private String requiredString(Object val, String msg) {
        if (val == null || val.toString().trim().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, msg);
        }
        return val.toString().trim();
    }

    private String optionalString(Object val) {
        return val == null ? null : val.toString().trim();
    }

    private BigDecimal requiredDecimal(Object val, String msg) {
        if (val == null || val.toString().trim().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, msg);
        }
        try {
            return new BigDecimal(val.toString().trim());
        } catch (NumberFormatException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, msg);
        }
    }

    private <E extends Enum<E>> E parseEnum(Class<E> enumType, String value, E defaultVal) {
        if (value == null || value.isBlank()) return defaultVal;
        try {
            return Enum.valueOf(enumType, value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid value '" + value + "' for " + enumType.getSimpleName());
        }
    }
}
