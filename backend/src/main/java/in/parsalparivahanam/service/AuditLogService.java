package in.parsalparivahanam.service;

import in.parsalparivahanam.entity.AuditLog;
import in.parsalparivahanam.entity.User;
import in.parsalparivahanam.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(User user, String action, String entityType, String entityId, String details) {
        AuditLog entry = new AuditLog();
        entry.setUser(user);
        entry.setUsername(user != null ? user.getUsername() : "SYSTEM");
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setDetails(details != null && details.length() > 490 ? details.substring(0, 490) : details);
        auditLogRepository.save(entry);
    }
}
