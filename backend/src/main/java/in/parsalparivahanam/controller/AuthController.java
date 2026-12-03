package in.parsalparivahanam.controller;

import in.parsalparivahanam.entity.User;
import in.parsalparivahanam.exception.ApiException;
import in.parsalparivahanam.repository.UserRepository;
import in.parsalparivahanam.security.JwtUtil;
import in.parsalparivahanam.service.AuditLogService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuditLogService auditLogService;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.auditLogService = auditLogService;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> body) {
        String username = body.get("username") != null ? body.get("username").toString().trim() : "";
        String password = body.get("password") != null ? body.get("password").toString() : "";
        boolean rememberMe = Boolean.TRUE.equals(body.get("rememberMe"));

        if (username.isEmpty() || password.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Username and password are required.");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username or password."));

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account is deactivated. Please contact an administrator.");
        }

        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Account temporarily locked due to failed login attempts. Try again later.");
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            int attempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(attempts);
            if (attempts >= 5) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(15));
            }
            userRepository.save(user);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name(), user.getUserId(), rememberMe);
        auditLogService.log(user, "LOGIN", "USER", String.valueOf(user.getUserId()), "Successful login");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("token", token);
        res.put("user", toUserDto(user));
        return res;
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal User user) {
        if (user == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Not authenticated.");
        }
        return toUserDto(user);
    }

    @PostMapping("/change-password")
    public Map<String, Object> changePassword(@AuthenticationPrincipal User user, @RequestBody Map<String, String> body) {
        String currentPassword = body.get("currentPassword");
        String newPassword = body.get("newPassword");
        if (currentPassword == null || newPassword == null || newPassword.length() < 6) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New password must be at least 6 characters.");
        }
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        auditLogService.log(user, "CHANGE_PASSWORD", "USER", String.valueOf(user.getUserId()), "Password changed");
        return Map.of("message", "Password updated successfully.");
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(@AuthenticationPrincipal User user) {
        if (user != null) {
            auditLogService.log(user, "LOGOUT", "USER", String.valueOf(user.getUserId()), "User logged out");
        }
        return Map.of("message", "Logged out successfully.");
    }

    private Map<String, Object> toUserDto(User u) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("userId", u.getUserId());
        dto.put("username", u.getUsername());
        dto.put("fullName", u.getFullName());
        dto.put("email", u.getEmail());
        dto.put("phone", u.getPhone());
        dto.put("role", u.getRole().name());
        dto.put("isActive", u.getIsActive());
        dto.put("lastLoginAt", u.getLastLoginAt());
        return dto;
    }
}
