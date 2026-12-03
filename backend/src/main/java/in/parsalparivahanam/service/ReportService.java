package in.parsalparivahanam.service;

import in.parsalparivahanam.entity.Complaint;
import in.parsalparivahanam.entity.DeliveryAgent;
import in.parsalparivahanam.entity.DeliveryAttempt;
import in.parsalparivahanam.entity.Parcel;
import in.parsalparivahanam.repository.ComplaintRepository;
import in.parsalparivahanam.repository.DeliveryAgentRepository;
import in.parsalparivahanam.repository.DeliveryAttemptRepository;
import in.parsalparivahanam.repository.ParcelRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final ParcelRepository parcelRepository;
    private final DeliveryAgentRepository agentRepository;
    private final DeliveryAttemptRepository attemptRepository;
    private final ComplaintRepository complaintRepository;

    public ReportService(
            ParcelRepository parcelRepository,
            DeliveryAgentRepository agentRepository,
            DeliveryAttemptRepository attemptRepository,
            ComplaintRepository complaintRepository) {
        this.parcelRepository = parcelRepository;
        this.agentRepository = agentRepository;
        this.attemptRepository = attemptRepository;
        this.complaintRepository = complaintRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardMetrics() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalParcels", parcelRepository.countByIsArchivedFalse());
        kpis.put("bookedToday", parcelRepository.countByBookingDateBetweenAndIsArchivedFalse(startOfDay, endOfDay));
        kpis.put("inTransit", parcelRepository.countByCurrentStatusInAndIsArchivedFalse(List.of("PICKED_UP", "IN_TRANSIT", "AT_DESTINATION_HUB")));
        kpis.put("outForDelivery", parcelRepository.countByCurrentStatusAndIsArchivedFalse("OUT_FOR_DELIVERY"));
        kpis.put("delivered", parcelRepository.countByCurrentStatusAndIsArchivedFalse("DELIVERED"));
        kpis.put("failedOrReturned", parcelRepository.countByCurrentStatusInAndIsArchivedFalse(List.of("DELIVERY_FAILED", "RETURN_TO_ORIGIN")));
        kpis.put("openComplaints", complaintRepository.countByStatusIn(List.of(Complaint.Status.OPEN, Complaint.Status.IN_PROGRESS)));

        return kpis;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> generateReport(String reportType, LocalDate fromDate, LocalDate toDate, String status, String destination, Long agentId) {
        LocalDateTime fromDt = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime toDt = toDate != null ? toDate.atTime(LocalTime.MAX) : null;

        List<Parcel> parcels = parcelRepository.searchParcels(null, status, destination, agentId, fromDt, toDt, false);

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportType", reportType);
        report.put("generatedAt", LocalDateTime.now());

        // Status distribution for charts
        Map<String, Long> statusDist = parcels.stream()
                .collect(Collectors.groupingBy(Parcel::getCurrentStatus, LinkedHashMap::new, Collectors.counting()));
        report.put("statusDistribution", statusDist);

        switch (reportType.toUpperCase()) {
            case "DELIVERY" -> {
                List<Parcel> delivered = parcels.stream().filter(p -> "DELIVERED".equals(p.getCurrentStatus())).toList();
                report.put("rows", toParcelSummaryRows(delivered));
                report.put("totalCount", delivered.size());
            }
            case "PENDING" -> {
                List<Parcel> pending = parcels.stream()
                        .filter(p -> !Set.of("DELIVERED", "CANCELLED", "LOST").contains(p.getCurrentStatus()))
                        .toList();
                report.put("rows", toParcelSummaryRows(pending));
                report.put("totalCount", pending.size());
            }
            case "FAILED_DELIVERY" -> {
                List<DeliveryAttempt> attempts = attemptRepository.findAllByOrderByAttemptAtDesc().stream()
                        .filter(a -> a.getAttemptResult() != DeliveryAttempt.AttemptResult.SUCCESSFUL)
                        .filter(a -> fromDt == null || !a.getAttemptAt().isBefore(fromDt))
                        .filter(a -> toDt == null || !a.getAttemptAt().isAfter(toDt))
                        .filter(a -> agentId == null || a.getAgent().getAgentId().equals(agentId))
                        .toList();
                List<Map<String, Object>> rows = attempts.stream().map(a -> {
                    Map<String, Object> r = new LinkedHashMap<>();
                    r.put("trackingNumber", a.getParcel().getTrackingNumber());
                    r.put("agentName", a.getAgent().getFullName());
                    r.put("attemptNumber", a.getAttemptNumber());
                    r.put("attemptAt", a.getAttemptAt());
                    r.put("attemptResult", a.getAttemptResult().name());
                    r.put("failureReason", a.getFailureReason());
                    r.put("nextAttemptDate", a.getNextAttemptDate());
                    return r;
                }).toList();
                report.put("rows", rows);
                report.put("totalCount", rows.size());
            }
            case "AGENT_PERFORMANCE" -> {
                List<DeliveryAgent> agents = agentId != null
                        ? agentRepository.findById(agentId).map(List::of).orElse(List.of())
                        : agentRepository.findAll();
                List<Map<String, Object>> rows = agents.stream().map(ag -> {
                    List<Parcel> agentParcels = parcels.stream()
                            .filter(p -> p.getCurrentAgent() != null && p.getCurrentAgent().getAgentId().equals(ag.getAgentId()))
                            .toList();
                    long deliveredCount = agentParcels.stream().filter(p -> "DELIVERED".equals(p.getCurrentStatus())).count();
                    long failedCount = agentParcels.stream().filter(p -> "DELIVERY_FAILED".equals(p.getCurrentStatus())).count();
                    Map<String, Object> r = new LinkedHashMap<>();
                    r.put("agentId", ag.getAgentId());
                    r.put("agentName", ag.getFullName());
                    r.put("assignedArea", ag.getAssignedArea());
                    r.put("employmentStatus", ag.getEmploymentStatus().name());
                    r.put("assignedParcels", agentParcels.size());
                    r.put("deliveredParcels", deliveredCount);
                    r.put("failedParcels", failedCount);
                    return r;
                }).toList();
                report.put("rows", rows);
                report.put("totalCount", rows.size());
            }
            case "COMPLAINT" -> {
                List<Complaint> complaints = complaintRepository.findAll().stream()
                        .filter(c -> fromDt == null || !c.getCreatedAt().isBefore(fromDt))
                        .filter(c -> toDt == null || !c.getCreatedAt().isAfter(toDt))
                        .toList();
                List<Map<String, Object>> rows = complaints.stream().map(c -> {
                    Map<String, Object> r = new LinkedHashMap<>();
                    r.put("ticketNumber", c.getTicketNumber());
                    r.put("trackingNumber", c.getTrackingNumber());
                    r.put("category", c.getCategory().name());
                    r.put("priority", c.getPriority().name());
                    r.put("status", c.getStatus().name());
                    r.put("reporterName", c.getReporterName());
                    r.put("createdAt", c.getCreatedAt());
                    return r;
                }).toList();
                report.put("rows", rows);
                report.put("totalCount", rows.size());
            }
            case "DAILY" -> {
                DateTimeFormatter fmt = DateTimeFormatter.ISO_LOCAL_DATE;
                Map<String, List<Parcel>> byDay = parcels.stream()
                        .collect(Collectors.groupingBy(p -> p.getBookingDate().toLocalDate().format(fmt), TreeMap::new, Collectors.toList()));
                List<Map<String, Object>> rows = byDay.entrySet().stream().map(e -> {
                    Map<String, Object> r = new LinkedHashMap<>();
                    r.put("date", e.getKey());
                    r.put("bookedCount", e.getValue().size());
                    r.put("deliveredCount", e.getValue().stream().filter(p -> "DELIVERED".equals(p.getCurrentStatus())).count());
                    r.put("revenue", e.getValue().stream().map(Parcel::getDeliveryCharge).reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add));
                    return r;
                }).toList();
                report.put("rows", rows);
                report.put("totalCount", rows.size());
            }
            case "MONTHLY" -> {
                DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM");
                Map<String, List<Parcel>> byMonth = parcels.stream()
                        .collect(Collectors.groupingBy(p -> p.getBookingDate().format(fmt), TreeMap::new, Collectors.toList()));
                List<Map<String, Object>> rows = byMonth.entrySet().stream().map(e -> {
                    Map<String, Object> r = new LinkedHashMap<>();
                    r.put("month", e.getKey());
                    r.put("bookedCount", e.getValue().size());
                    r.put("deliveredCount", e.getValue().stream().filter(p -> "DELIVERED".equals(p.getCurrentStatus())).count());
                    r.put("revenue", e.getValue().stream().map(Parcel::getDeliveryCharge).reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add));
                    return r;
                }).toList();
                report.put("rows", rows);
                report.put("totalCount", rows.size());
            }
            default -> { // BOOKING
                report.put("rows", toParcelSummaryRows(parcels));
                report.put("totalCount", parcels.size());
            }
        }
        return report;
    }

    private List<Map<String, Object>> toParcelSummaryRows(List<Parcel> parcels) {
        return parcels.stream().map(p -> {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("trackingNumber", p.getTrackingNumber());
            r.put("senderName", p.getSender().getFullName());
            r.put("receiverName", p.getReceiver().getFullName());
            r.put("destinationCity", p.getDestinationCity());
            r.put("weightKg", p.getWeightKg());
            r.put("serviceType", p.getServiceType().name());
            r.put("deliveryCharge", p.getDeliveryCharge());
            r.put("currentStatus", p.getCurrentStatus());
            r.put("bookingDate", p.getBookingDate());
            return r;
        }).toList();
    }
}
