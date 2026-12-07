package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.AppSetting;
import in.parsalparivahanam.entity.AuditLog;
import in.parsalparivahanam.entity.DeliveryAgent;
import in.parsalparivahanam.entity.PinCodeDirectory;
import in.parsalparivahanam.entity.User;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.AppSettingRepository;
import in.parsalparivahanam.repository.AuditLogRepository;
import in.parsalparivahanam.repository.DeliveryAgentRepository;
import in.parsalparivahanam.repository.PinCodeDirectoryRepository;
import in.parsalparivahanam.repository.UserRepository;
import in.parsalparivahanam.service.AuditLogService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final AppSettingRepository settingRepository;
    private final AuditLogRepository auditLogRepository;
    private final PinCodeDirectoryRepository pinRepository;
    private final DeliveryAgentRepository agentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public AdminController(
            UserRepository userRepository,
            AppSettingRepository settingRepository,
            AuditLogRepository auditLogRepository,
            PinCodeDirectoryRepository pinRepository,
            DeliveryAgentRepository agentRepository,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.settingRepository = settingRepository;
        this.auditLogRepository = auditLogRepository;
        this.pinRepository = pinRepository;
        this.agentRepository = agentRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        return userRepository.findAll().stream().map(this::toUserDto).toList();
    }

    @PostMapping("/users")
    public Map<String, Object> createUser(@RequestBody Map<String, String> body, @AuthenticationPrincipal User actor) {
        String username = body.get("username");
        String password = body.get("password");
        String email = body.get("email");

        if (username == null || username.isBlank() || password == null || password.length() < 6) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Username and password (min 6 chars) are required.");
        }
        if (userRepository.existsByUsername(username.trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Username already exists.");
        }
        if (email != null && userRepository.existsByEmail(email.trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already exists.");
        }

        User u = new User();
        u.setUsername(username.trim());
        u.setPasswordHash(passwordEncoder.encode(password));
        u.setFullName(body.getOrDefault("fullName", username.trim()));
        u.setEmail(email != null ? email.trim() : username.trim() + "@parsalparivahanam.in");
        u.setPhone(body.getOrDefault("phone", "0000000000"));
        u.setRole(User.Role.valueOf(body.getOrDefault("role", "STAFF").toUpperCase()));
        u.setIsActive(true);

        User saved = userRepository.save(u);
        ensureAgentProfileIfAgent(saved);
        auditLogService.log(actor, "CREATE_USER", "USER", String.valueOf(saved.getUserId()), saved.getUsername() + " (" + saved.getRole() + ")");
        return toUserDto(saved);
    }

    @PutMapping("/users/{id}")
    public Map<String, Object> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> body, @AuthenticationPrincipal User actor) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));

        if (body.get("fullName") != null) u.setFullName(body.get("fullName").toString().trim());
        if (body.get("email") != null) u.setEmail(body.get("email").toString().trim());
        if (body.get("phone") != null) u.setPhone(body.get("phone").toString().trim());
        if (body.get("role") != null) u.setRole(User.Role.valueOf(body.get("role").toString().toUpperCase()));
        if (body.get("isActive") != null) u.setIsActive(Boolean.parseBoolean(body.get("isActive").toString()));
        if (body.get("password") != null && !body.get("password").toString().isBlank()) {
            u.setPasswordHash(passwordEncoder.encode(body.get("password").toString()));
        }

        User saved = userRepository.save(u);
        ensureAgentProfileIfAgent(saved);
        auditLogService.log(actor, "UPDATE_USER", "USER", String.valueOf(id), saved.getUsername());
        return toUserDto(saved);
    }

    private void ensureAgentProfileIfAgent(User u) {
        if (u.getRole() == User.Role.AGENT && agentRepository.findByUser_UserId(u.getUserId()).isEmpty()) {
            DeliveryAgent ag = new DeliveryAgent();
            ag.setUser(u);
            ag.setFullName(u.getFullName());
            ag.setPhone(u.getPhone());
            ag.setEmail(u.getEmail());
            ag.setVehicleNumber("UNASSIGNED");
            ag.setAssignedArea("General");
            ag.setEmploymentStatus(DeliveryAgent.EmploymentStatus.ACTIVE);
            agentRepository.save(ag);
        }
    }

    @GetMapping("/settings")
    public List<AppSetting> getSettings() {
        return settingRepository.findAll();
    }

    @PutMapping("/settings")
    public List<AppSetting> updateSettings(@RequestBody Map<String, String> updates, @AuthenticationPrincipal User actor) {
        for (Map.Entry<String, String> entry : updates.entrySet()) {
            AppSetting setting = settingRepository.findById(entry.getKey())
                    .orElse(new AppSetting(entry.getKey(), entry.getValue(), ""));
            setting.setSettingValue(entry.getValue());
            settingRepository.save(setting);
        }
        auditLogService.log(actor, "UPDATE_SETTINGS", "SETTINGS", "APP", "Updated " + updates.size() + " settings");
        return settingRepository.findAll();
    }

    @PostMapping("/pincodes")
    public PinCodeDirectory addPinCode(@RequestBody PinCodeDirectory pin, @AuthenticationPrincipal User actor) {
        PinCodeDirectory saved = pinRepository.save(pin);
        auditLogService.log(actor, "ADD_PINCODE", "PINCODE", saved.getPinCode(), saved.getPostOfficeName());
        return saved;
    }

    @GetMapping("/audit-logs")
    public List<Map<String, Object>> getAuditLogs() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc().stream().map(l -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("logId", l.getLogId());
            m.put("username", l.getUsername());
            m.put("action", l.getAction());
            m.put("entityType", l.getEntityType());
            m.put("entityId", l.getEntityId());
            m.put("details", l.getDetails());
            m.put("createdAt", l.getCreatedAt());
            return m;
        }).toList();
    }

    private Map<String, Object> toUserDto(User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("userId", u.getUserId());
        m.put("username", u.getUsername());
        m.put("fullName", u.getFullName());
        m.put("email", u.getEmail());
        m.put("phone", u.getPhone());
        m.put("role", u.getRole().name());
        m.put("isActive", u.getIsActive());
        m.put("lastLoginAt", u.getLastLoginAt());
        m.put("createdAt", u.getCreatedAt());
        return m;
    }
}
