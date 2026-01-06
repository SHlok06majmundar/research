package com.audit.service;

import com.audit.dto.AuditLogDTO;
import com.audit.entity.AuditLog;
import com.audit.repository.AuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AuditLogService {

    private static final Logger logger = LoggerFactory.getLogger(AuditLogService.class);

    @Autowired
    private AuditLogRepository auditLogRepository;

    public AuditLogDTO createAuditLog(String entityType, Long entityId, String entityData,
            String deletedBy, LocalDateTime deletedAt) {
        logger.info("Creating audit log for {} with id: {}", entityType, entityId);

        // Check for duplicate entries within last 5 seconds
        LocalDateTime fiveSecondsAgo = LocalDateTime.now().minusSeconds(5);
        List<AuditLog> recentLogs = auditLogRepository.findRecentByEntityTypeAndId(
                entityType, entityId, fiveSecondsAgo);

        if (!recentLogs.isEmpty()) {
            logger.warn("Duplicate audit log detected for {} with id: {} - skipping creation", 
                        entityType, entityId);
            return convertToDTO(recentLogs.get(0));
        }

        AuditLog auditLog = AuditLog.builder()
                .entityType(entityType)
                .entityId(entityId)
                .entityData(entityData)
                .deletedBy(deletedBy)
                .deletedAt(deletedAt != null ? deletedAt : LocalDateTime.now())
                .build();

        AuditLog savedLog = auditLogRepository.save(auditLog);
        logger.info("Audit log created with id: {}", savedLog.getId());

        return convertToDTO(savedLog);
    }

    public List<AuditLogDTO> getAllAuditLogs() {
        logger.debug("Fetching all audit logs");
        return auditLogRepository.findAllByOrderByDeletedAtDesc().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public AuditLogDTO getAuditLogById(Long id) {
        logger.debug("Fetching audit log with id: {}", id);
        AuditLog auditLog = auditLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Audit log not found with id: " + id));
        return convertToDTO(auditLog);
    }

    public List<AuditLogDTO> getAuditLogsByEntityType(String entityType) {
        logger.debug("Fetching audit logs for entity type: {}", entityType);
        return auditLogRepository.findByEntityType(entityType).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<AuditLogDTO> getAuditLogsByDeletedBy(String deletedBy) {
        logger.debug("Fetching audit logs deleted by: {}", deletedBy);
        return auditLogRepository.findByDeletedBy(deletedBy).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<AuditLogDTO> searchAuditLogs(String keyword) {
        logger.debug("Searching audit logs with keyword: {}", keyword);
        return auditLogRepository.searchByKeyword(keyword).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<AuditLogDTO> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        logger.debug("Fetching audit logs between {} and {}", startDate, endDate);
        return auditLogRepository.findByDateRange(startDate, endDate).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private AuditLogDTO convertToDTO(AuditLog auditLog) {
        return AuditLogDTO.builder()
                .id(auditLog.getId())
                .entityType(auditLog.getEntityType())
                .entityId(auditLog.getEntityId())
                .entityData(auditLog.getEntityData())
                .deletedBy(auditLog.getDeletedBy())
                .deletedAt(auditLog.getDeletedAt())
                .reason(auditLog.getReason())
                .createdAt(auditLog.getCreatedAt())
                .build();
    }
}
