package in.parsalparivahanam.service;

import in.parsalparivahanam.entity.*;
import in.parsalparivahanam.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ParcelStatusRepository statusRepository;
    private final CustomerRepository customerRepository;
    private final DeliveryAgentRepository agentRepository;
    private final ParcelRepository parcelRepository;
    private final TrackingHistoryRepository historyRepository;
    private final DeliveryAssignmentRepository assignmentRepository;
    private final DeliveryAttemptRepository attemptRepository;
    private final ProofOfDeliveryRepository podRepository;
    private final ComplaintRepository complaintRepository;
    private final PinCodeDirectoryRepository pinRepository;
    private final AppSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            ParcelStatusRepository statusRepository,
            CustomerRepository customerRepository,
            DeliveryAgentRepository agentRepository,
            ParcelRepository parcelRepository,
            TrackingHistoryRepository historyRepository,
            DeliveryAssignmentRepository assignmentRepository,
            DeliveryAttemptRepository attemptRepository,
            ProofOfDeliveryRepository podRepository,
            ComplaintRepository complaintRepository,
            PinCodeDirectoryRepository pinRepository,
            AppSettingRepository settingRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.statusRepository = statusRepository;
        this.customerRepository = customerRepository;
        this.agentRepository = agentRepository;
        this.parcelRepository = parcelRepository;
        this.historyRepository = historyRepository;
        this.assignmentRepository = assignmentRepository;
        this.attemptRepository = attemptRepository;
        this.podRepository = podRepository;
        this.complaintRepository = complaintRepository;
        this.pinRepository = pinRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedStatuses();
        seedSettings();
        seedPinCodes();

        if (userRepository.count() == 0) {
            seedUsersAndSampleOperations();
        }
    }

    private void seedStatuses() {
        if (statusRepository.count() > 0) return;
        statusRepository.saveAll(List.of(
                new ParcelStatus("BOOKED", "Booked", "Parcel booking registered and tracking ID generated.", 1, false),
                new ParcelStatus("PICKED_UP", "Picked Up", "Parcel collected from sender or drop-off counter.", 2, false),
                new ParcelStatus("IN_TRANSIT", "In Transit", "Shipment is moving between origin and destination sorting hubs.", 3, false),
                new ParcelStatus("AT_DESTINATION_HUB", "At Destination Hub", "Shipment arrived at the destination city delivery hub.", 4, false),
                new ParcelStatus("OUT_FOR_DELIVERY", "Out for Delivery", "Delivery agent has taken the parcel for final delivery.", 5, false),
                new ParcelStatus("DELIVERED", "Delivered", "Parcel successfully delivered and proof of delivery recorded.", 6, true),
                new ParcelStatus("DELIVERY_FAILED", "Delivery Failed", "Delivery attempt was unsuccessful; scheduled for re-attempt or action.", 7, false),
                new ParcelStatus("RETURN_TO_ORIGIN", "Return to Origin", "Shipment is being returned to the sender.", 8, false),
                new ParcelStatus("CANCELLED", "Cancelled", "Shipment booking was cancelled prior to dispatch.", 9, true),
                new ParcelStatus("LOST", "Lost", "Shipment reported lost during transit investigation.", 10, true)
        ));
    }

    private void seedSettings() {
        if (settingRepository.count() > 0) return;
        settingRepository.saveAll(List.of(
                new AppSetting("COMPANY_NAME", "Parsal-Parivahanam", "Official brand name"),
                new AppSetting("COMPANY_ABBR", "PP", "Brand abbreviation"),
                new AppSetting("SUPPORT_EMAIL", "support@parsalparivahanam.in", "Public support email"),
                new AppSetting("SUPPORT_PHONE", "+91-80-4120-7890", "Public helpline phone"),
                new AppSetting("HEAD_OFFICE_ADDRESS", "14 Heritage Logistics Enclave, Devanahalli, Bengaluru - 562110", "Registered office address"),
                new AppSetting("MAX_BULK_TRACK_LIMIT", "50", "Maximum tracking IDs per bulk request")
        ));
    }

    private void seedPinCodes() {
        if (pinRepository.count() > 0) return;
        String[][] rows = {
                {"560001", "Bengaluru GPO", "MG Road / Vidhana Soudha", "Bengaluru", "Bengaluru Urban", "Karnataka"},
                {"560034", "Koramangala", "Koramangala 4th Block", "Bengaluru", "Bengaluru Urban", "Karnataka"},
                {"560102", "HSR Layout", "HSR Layout Sector 2", "Bengaluru", "Bengaluru Urban", "Karnataka"},
                {"560066", "Whitefield", "ITPL / Whitefield", "Bengaluru", "Bengaluru Urban", "Karnataka"},
                {"562110", "Devanahalli", "Devanahalli Logistics Hub", "Bengaluru", "Bengaluru Rural", "Karnataka"},
                {"400001", "Mumbai GPO", "Fort / Ballard Estate", "Mumbai", "Mumbai", "Maharashtra"},
                {"400050", "Bandra West", "Pali Hill / Bandra", "Mumbai", "Mumbai Suburban", "Maharashtra"},
                {"400076", "Powai", "Hiranandani / Powai", "Mumbai", "Mumbai Suburban", "Maharashtra"},
                {"411001", "Pune GPO", "Camp / MG Road", "Pune", "Pune", "Maharashtra"},
                {"411057", "Hinjewadi", "Rajiv Gandhi Infotech Park", "Pune", "Pune", "Maharashtra"},
                {"110001", "New Delhi GPO", "Connaught Place", "New Delhi", "New Delhi", "Delhi"},
                {"110016", "Hauz Khas", "IIT / Green Park", "New Delhi", "South Delhi", "Delhi"},
                {"500001", "Hyderabad GPO", "Abids / Koti", "Hyderabad", "Hyderabad", "Telangana"},
                {"500081", "Madhapur", "HITEC City", "Hyderabad", "Rangareddy", "Telangana"},
                {"600001", "Chennai GPO", "Parrys / George Town", "Chennai", "Chennai", "Tamil Nadu"},
                {"600042", "Velachery", "Velachery Main Road", "Chennai", "Chennai", "Tamil Nadu"},
                {"700001", "Kolkata GPO", "BBD Bagh", "Kolkata", "Kolkata", "West Bengal"},
                {"700091", "Salt Lake", "Sector V Salt Lake", "Kolkata", "North 24 Parganas", "West Bengal"},
                {"380001", "Ahmedabad GPO", "Lal Darwaja", "Ahmedabad", "Ahmedabad", "Gujarat"},
                {"302001", "Jaipur GPO", "MI Road", "Jaipur", "Jaipur", "Rajasthan"}
        };
        for (String[] r : rows) {
            PinCodeDirectory p = new PinCodeDirectory();
            p.setPinCode(r[0]);
            p.setPostOfficeName(r[1]);
            p.setAreaName(r[2]);
            p.setCity(r[3]);
            p.setDistrict(r[4]);
            p.setState(r[5]);
            p.setIsServiceable(true);
            pinRepository.save(p);
        }
    }

    private void seedUsersAndSampleOperations() {
        User admin = createUser("admin", "Admin@123", "Rajeshwari Kulkarni", "admin@parsalparivahanam.in", "9845000001", User.Role.ADMIN);
        User staff = createUser("staff1", "Staff@123", "Siddharth Menon", "staff1@parsalparivahanam.in", "9845000002", User.Role.STAFF);
        User agentUser1 = createUser("agent1", "Agent@123", "Mahesh Gowda", "agent1@parsalparivahanam.in", "9845000003", User.Role.AGENT);
        User agentUser2 = createUser("agent2", "Agent@123", "Prakash Verma", "agent2@parsalparivahanam.in", "9845000004", User.Role.AGENT);

        DeliveryAgent agent1 = createAgent(agentUser1, "Mahesh Gowda", "9845000003", "agent1@parsalparivahanam.in", "KA-01-PP-4821", "Bengaluru Central & South");
        DeliveryAgent agent2 = createAgent(agentUser2, "Prakash Verma", "9845000004", "agent2@parsalparivahanam.in", "MH-02-PP-7719", "Mumbai West & Bandra");

        Customer c1 = createCustomer("Aarav Sharma", "9845011223", "aarav.sharma@example.in", "42 Residency Road", "Bengaluru", "Bengaluru Urban", "Karnataka", "560001");
        Customer c2 = createCustomer("Meera Nair", "9820144556", "meera.nair@example.in", "18 Pali Mala Road, Bandra West", "Mumbai", "Mumbai Suburban", "Maharashtra", "400050");
        Customer c3 = createCustomer("Rohan Deshmukh", "9823077889", "rohan.d@example.in", "Plot 7, Phase 2, Hinjewadi", "Pune", "Pune", "Maharashtra", "411057");
        Customer c4 = createCustomer("Ananya Iyer", "9840033445", "ananya.iyer@example.in", "12 Velachery Main Road", "Chennai", "Chennai", "Tamil Nadu", "600042");
        Customer c5 = createCustomer("Vikram Malhotra", "9811055667", "vikram.m@example.in", "B-24 Connaught Place", "New Delhi", "New Delhi", "Delhi", "110001");

        // Sample Parcel 1: Delivered
        Parcel p1 = createParcel("CPT-2026-A7K921", c1, c2, "Documents", "Legal Contract Dossier", "0.65",
                LocalDateTime.now().minusDays(4), LocalDate.now().minusDays(1), Parcel.ServiceType.EXPRESS,
                "560001", "400050", "Mumbai", "240.00", "DELIVERED", "Mumbai (Delivered)", agent2, staff);
        addHistory(p1, "BOOKED", "Bengaluru Booking Counter", "Parcel booked and tracking ID generated.", staff, LocalDateTime.now().minusDays(4));
        addHistory(p1, "PICKED_UP", "Bengaluru Central Hub", "Collected from sender.", agentUser1, LocalDateTime.now().minusDays(3).minusHours(18));
        addHistory(p1, "IN_TRANSIT", "Pune Transit Facility", "Departed towards Mumbai Hub.", staff, LocalDateTime.now().minusDays(2).minusHours(10));
        addHistory(p1, "OUT_FOR_DELIVERY", "Mumbai Bandra West Hub", "Out for final delivery with Prakash Verma.", agentUser2, LocalDateTime.now().minusDays(1).minusHours(5));
        addHistory(p1, "DELIVERED", "Mumbai (Delivered)", "Delivered to Meera Nair (Self) via RECIPIENT_CONFIRMATION", agentUser2, LocalDateTime.now().minusDays(1));

        ProofOfDelivery pod1 = new ProofOfDelivery();
        pod1.setParcel(p1);
        pod1.setAgent(agent2);
        pod1.setRecipientName("Meera Nair");
        pod1.setRelationshipToReceiver("Self");
        pod1.setDeliveredAt(LocalDateTime.now().minusDays(1));
        pod1.setProofType(ProofOfDelivery.ProofType.RECIPIENT_CONFIRMATION);
        pod1.setRemarks("Verified ID at reception.");
        podRepository.save(pod1);

        // Sample Parcel 2: Out for Delivery
        Parcel p2 = createParcel("CPT-2026-B4M812", c3, c1, "Electronics", "Network Switch Box", "2.40",
                LocalDateTime.now().minusDays(2), LocalDate.now(), Parcel.ServiceType.EXPRESS,
                "411057", "560001", "Bengaluru", "480.00", "OUT_FOR_DELIVERY", "Bengaluru Central Hub", agent1, staff);
        addHistory(p2, "BOOKED", "Pune Hinjewadi Counter", "Parcel booked and tracking ID generated.", staff, LocalDateTime.now().minusDays(2));
        addHistory(p2, "IN_TRANSIT", "Hubballi Sorting Centre", "Shipment in transit to Bengaluru.", staff, LocalDateTime.now().minusDays(1));
        addHistory(p2, "OUT_FOR_DELIVERY", "Bengaluru Central Hub", "Out for delivery with Mahesh Gowda.", agentUser1, LocalDateTime.now().minusHours(3));
        createAssignment(p2, agent1, staff, DeliveryAssignment.AssignmentStatus.ACTIVE);

        // Sample Parcel 3: In Transit
        Parcel p3 = createParcel("CPT-2026-C9P305", c4, c5, "Apparel", "Handloom Textile Sample", "1.80",
                LocalDateTime.now().minusDays(1), LocalDate.now().plusDays(2), Parcel.ServiceType.STANDARD,
                "600042", "110001", "New Delhi", "320.00", "IN_TRANSIT", "Nagpur Central Hub", null, staff);
        addHistory(p3, "BOOKED", "Chennai Velachery Counter", "Parcel booked and tracking ID generated.", staff, LocalDateTime.now().minusDays(1));
        addHistory(p3, "PICKED_UP", "Chennai Hub", "Picked up for linehaul dispatch.", staff, LocalDateTime.now().minusHours(18));
        addHistory(p3, "IN_TRANSIT", "Nagpur Central Hub", "Arrived at central sorting hub.", staff, LocalDateTime.now().minusHours(6));

        // Sample Parcel 4: Delivery Failed (with Attempt)
        Parcel p4 = createParcel("CPT-2026-D2X619", c2, c1, "Books", "Reference Volumes", "3.10",
                LocalDateTime.now().minusDays(3), LocalDate.now(), Parcel.ServiceType.STANDARD,
                "400050", "560001", "Bengaluru", "390.00", "DELIVERY_FAILED", "Bengaluru Central Hub", agent1, staff);
        addHistory(p4, "BOOKED", "Mumbai Bandra Counter", "Parcel booked.", staff, LocalDateTime.now().minusDays(3));
        addHistory(p4, "OUT_FOR_DELIVERY", "Bengaluru Central Hub", "Dispatched for delivery.", agentUser1, LocalDateTime.now().minusHours(8));
        addHistory(p4, "DELIVERY_FAILED", "Bengaluru Central Hub", "Attempt #1 failed: CUSTOMER_UNAVAILABLE - Premises locked", agentUser1, LocalDateTime.now().minusHours(4));
        createAssignment(p4, agent1, staff, DeliveryAssignment.AssignmentStatus.ACTIVE);

        DeliveryAttempt att = new DeliveryAttempt();
        att.setParcel(p4);
        att.setAgent(agent1);
        att.setAttemptNumber(1);
        att.setAttemptAt(LocalDateTime.now().minusHours(4));
        att.setAttemptResult(DeliveryAttempt.AttemptResult.CUSTOMER_UNAVAILABLE);
        att.setFailureReason("Premises locked at 2:15 PM");
        att.setNextAttemptDate(LocalDate.now().plusDays(1));
        attemptRepository.save(att);

        // Sample Parcel 5: Booked Today
        Parcel p5 = createParcel("CPT-2026-E5R108", c5, c4, "Medical Supplies", "Diagnostic Kit", "1.20",
                LocalDateTime.now().minusHours(2), LocalDate.now().plusDays(1), Parcel.ServiceType.SAME_DAY,
                "110001", "600042", "Chennai", "550.00", "BOOKED", "New Delhi Booking Counter", null, admin);
        addHistory(p5, "BOOKED", "New Delhi Booking Counter", "Parcel booked and tracking ID generated.", admin, LocalDateTime.now().minusHours(2));

        // Sample Complaint
        Complaint comp = new Complaint();
        comp.setTicketNumber("TKT-2026-1042");
        comp.setParcel(p4);
        comp.setTrackingNumber(p4.getTrackingNumber());
        comp.setCustomer(c1);
        comp.setReporterName("Aarav Sharma");
        comp.setReporterContact("9845011223");
        comp.setCategory(Complaint.Category.DELAYED_DELIVERY);
        comp.setDescription("Missed first delivery attempt while travelling; please schedule re-attempt tomorrow morning.");
        comp.setPriority(Complaint.Priority.MEDIUM);
        comp.setStatus(Complaint.Status.IN_PROGRESS);
        comp.setAssignedStaff(staff);
        complaintRepository.save(comp);
    }

    private User createUser(String username, String rawPass, String fullName, String email, String phone, User.Role role) {
        User u = new User();
        u.setUsername(username);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setFullName(fullName);
        u.setEmail(email);
        u.setPhone(phone);
        u.setRole(role);
        u.setIsActive(true);
        return userRepository.save(u);
    }

    private DeliveryAgent createAgent(User u, String name, String phone, String email, String vehicle, String area) {
        DeliveryAgent a = new DeliveryAgent();
        a.setUser(u);
        a.setFullName(name);
        a.setPhone(phone);
        a.setEmail(email);
        a.setVehicleNumber(vehicle);
        a.setAssignedArea(area);
        a.setEmploymentStatus(DeliveryAgent.EmploymentStatus.ACTIVE);
        return agentRepository.save(a);
    }

    private Customer createCustomer(String name, String phone, String email, String addr, String city, String district, String state, String pin) {
        Customer c = new Customer();
        c.setFullName(name);
        c.setPhone(phone);
        c.setEmail(email);
        c.setAddress(addr);
        c.setCity(city);
        c.setDistrict(district);
        c.setState(state);
        c.setPinCode(pin);
        c.setIsActive(true);
        return customerRepository.save(c);
    }

    private Parcel createParcel(String tracking, Customer sender, Customer receiver, String type, String desc,
                                String weight, LocalDateTime bookedAt, LocalDate expectedDate, Parcel.ServiceType serviceType,
                                String originPin, String destPin, String destCity, String charge,
                                String status, String location, DeliveryAgent agent, User creator) {
        Parcel p = new Parcel();
        p.setTrackingNumber(tracking);
        p.setSender(sender);
        p.setReceiver(receiver);
        p.setParcelType(type);
        p.setDescription(desc);
        p.setWeightKg(new BigDecimal(weight));
        p.setBookingDate(bookedAt);
        p.setExpectedDeliveryDate(expectedDate);
        p.setServiceType(serviceType);
        p.setOriginPin(originPin);
        p.setDestinationPin(destPin);
        p.setDestinationCity(destCity);
        p.setDeliveryCharge(new BigDecimal(charge));
        p.setPaymentMethod(Parcel.PaymentMethod.PREPAID);
        p.setPaymentStatus(Parcel.PaymentStatus.PAID);
        p.setCurrentStatus(status);
        p.setCurrentLocation(location);
        p.setCurrentAgent(agent);
        p.setCreatedBy(creator);
        return parcelRepository.save(p);
    }

    private void addHistory(Parcel p, String status, String location, String remarks, User actor, LocalDateTime at) {
        TrackingHistory h = new TrackingHistory();
        h.setParcel(p);
        h.setStatusCode(status);
        h.setLocation(location);
        h.setRemarks(remarks);
        h.setUpdatedBy(actor);
        h.setEventAt(at);
        historyRepository.save(h);
    }

    private void createAssignment(Parcel p, DeliveryAgent agent, User by, DeliveryAssignment.AssignmentStatus status) {
        DeliveryAssignment da = new DeliveryAssignment();
        da.setParcel(p);
        da.setAgent(agent);
        da.setAssignedBy(by);
        da.setAssignmentStatus(status);
        assignmentRepository.save(da);
    }
}
