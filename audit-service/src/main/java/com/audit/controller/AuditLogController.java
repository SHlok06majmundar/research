package com.audit.controller;

import com.audit.dto.ApiResponse;
import com.audit.dto.AuditLogDTO;
import com.audit.service.AuditLogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/audit")
@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:3000" })
public class AuditLogController {

    private static final Logger logger = LoggerFactory.getLogger(AuditLogController.class);

    @Autowired
    private AuditLogService auditLogService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAllAuditLogs() {
        logger.debug("GET request to fetch all audit logs");
        List<AuditLogDTO> auditLogs = auditLogService.getAllAuditLogs();
        return ResponseEntity.ok(ApiResponse.success(auditLogs));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AuditLogDTO>> getAuditLogById(@PathVariable Long id) {
        logger.debug("GET request to fetch audit log: {}", id);
        try {
            AuditLogDTO auditLog = auditLogService.getAuditLogById(id);
            return ResponseEntity.ok(ApiResponse.success(auditLog));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/entity-type/{entityType}")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAuditLogsByEntityType(
            @PathVariable String entityType) {
        logger.debug("GET request to fetch audit logs by entity type: {}", entityType);
        List<AuditLogDTO> auditLogs = auditLogService.getAuditLogsByEntityType(entityType);
        return ResponseEntity.ok(ApiResponse.success(auditLogs));
    }

    @GetMapping("/deleted-by/{deletedBy}")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAuditLogsByDeletedBy(
            @PathVariable String deletedBy) {
        logger.debug("GET request to fetch audit logs deleted by: {}", deletedBy);
        List<AuditLogDTO> auditLogs = auditLogService.getAuditLogsByDeletedBy(deletedBy);
        return ResponseEntity.ok(ApiResponse.success(auditLogs));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> searchAuditLogs(
            @RequestParam String keyword) {
        logger.debug("GET request to search audit logs with keyword: {}", keyword);
        List<AuditLogDTO> auditLogs = auditLogService.searchAuditLogs(keyword);
        return ResponseEntity.ok(ApiResponse.success(auditLogs));
    }

    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAuditLogsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        logger.debug("GET request to fetch audit logs between {} and {}", startDate, endDate);
        List<AuditLogDTO> auditLogs = auditLogService.getAuditLogsByDateRange(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(auditLogs));
    }

    @PostMapping("/internal")
    public ResponseEntity<ApiResponse<Void>> createAuditLog(@RequestBody com.audit.dto.DeleteEventDTO event) {
        logger.info("Internal POST request to create audit log for entity: {}", event.getEntityType());
        try {
            auditLogService.createAuditLog(
                    event.getEntityType(),
                    event.getEntityId(),
                    event.getEntityData(),
                    event.getDeletedBy(),
                    event.getDeletedAt());
            return ResponseEntity.ok(ApiResponse.success("Audit log created", null));
        } catch (Exception e) {
            logger.error("Error creating audit log: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
