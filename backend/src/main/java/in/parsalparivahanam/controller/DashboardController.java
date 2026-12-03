package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.Complaint;
import in.parsalparivahanam.entity.Parcel;
import in.parsalparivahanam.entity.User;
import in.parsalparivahanam.repository.*;
import in.parsalparivahanam.service.ParcelService;
import in.parsalparivahanam.service.ReportService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/internal/dashboard")
public class DashboardController {

    private final ReportService reportService;
    private final ParcelRepository parcelRepository;
    private final TrackingHistoryRepository historyRepository;
    private final DeliveryAgentRepository agentRepository;
    private final ComplaintRepository complaintRepository;
    private final ParcelService parcelService;

    public DashboardController(
            ReportService reportService,
            ParcelRepository parcelRepository,
            TrackingHistoryRepository historyRepository,
            DeliveryAgentRepository agentRepository,
            ComplaintRepository complaintRepository,
            ParcelService parcelService) {
        this.reportService = reportService;
        this.parcelRepository = parcelRepository;
        this.historyRepository = historyRepository;
        this.agentRepository = agentRepository;
        this.complaintRepository = complaintRepository;
        this.parcelService = parcelService;
    }

    @GetMapping
    public Map<String, Object> getDashboard(@AuthenticationPrincipal User user) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("kpis", reportService.getDashboardMetrics());

        List<Map<String, Object>> recentParcels = parcelRepository.findTop10ByIsArchivedFalseOrderByBookingDateDesc()
                .stream()
                .map(p -> parcelService.toInternalParcelDto(p, false))
                .toList();
        data.put("recentParcels", recentParcels);

        List<Map<String, Object>> latestActivities = historyRepository.findTop15ByOrderByEventAtDesc()
                .stream()
                .map(h -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("historyId", h.getHistoryId());
                    m.put("trackingNumber", h.getParcel().getTrackingNumber());
                    m.put("statusCode", h.getStatusCode());
                    m.put("location", h.getLocation());
                    m.put("remarks", h.getRemarks());
                    m.put("eventAt", h.getEventAt());
                    m.put("updatedBy", h.getUpdatedBy() != null ? h.getUpdatedBy().getFullName() : "System");
                    return m;
                }).toList();
        data.put("latestActivities", latestActivities);

        List<Map<String, Object>> agentSummary = agentRepository.findAll().stream().map(ag -> {
            List<Parcel> assigned = parcelRepository.findByCurrentAgent_AgentIdAndIsArchivedFalseOrderByBookingDateDesc(ag.getAgentId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("agentId", ag.getAgentId());
            m.put("fullName", ag.getFullName());
            m.put("assignedArea", ag.getAssignedArea());
            m.put("employmentStatus", ag.getEmploymentStatus().name());
            m.put("activeParcels", assigned.stream().filter(p -> !List.of("DELIVERED", "CANCELLED", "LOST").contains(p.getCurrentStatus())).count());
            m.put("deliveredParcels", assigned.stream().filter(p -> "DELIVERED".equals(p.getCurrentStatus())).count());
            return m;
        }).toList();
        data.put("agentSummary", agentSummary);

        List<Map<String, Object>> openComplaints = complaintRepository
                .findTop10ByStatusInOrderByCreatedAtDesc(List.of(Complaint.Status.OPEN, Complaint.Status.IN_PROGRESS))
                .stream()
                .map(c -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("complaintId", c.getComplaintId());
                    m.put("ticketNumber", c.getTicketNumber());
                    m.put("trackingNumber", c.getTrackingNumber());
                    m.put("category", c.getCategory().name());
                    m.put("priority", c.getPriority().name());
                    m.put("status", c.getStatus().name());
                    m.put("reporterName", c.getReporterName());
                    m.put("createdAt", c.getCreatedAt());
                    return m;
                }).toList();
        data.put("openComplaints", openComplaints);

        return data;
    }
}
