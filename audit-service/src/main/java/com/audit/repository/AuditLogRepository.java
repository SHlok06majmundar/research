package com.audit.repository;

import com.audit.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByEntityType(String entityType);

    List<AuditLog> findByDeletedBy(String deletedBy);

    List<AuditLog> findByEntityTypeAndEntityId(String entityType, Long entityId);

    @Query("SELECT a FROM AuditLog a WHERE a.deletedAt BETWEEN :startDate AND :endDate ORDER BY a.deletedAt DESC")
    List<AuditLog> findByDateRange(@Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT a FROM AuditLog a WHERE a.entityData LIKE %:keyword% ORDER BY a.deletedAt DESC")
    List<AuditLog> searchByKeyword(@Param("keyword") String keyword);

    List<AuditLog> findAllByOrderByDeletedAtDesc();

    @Query("SELECT a FROM AuditLog a WHERE a.entityType = :entityType AND a.entityId = :entityId " +
           "AND a.deletedAt > :afterTime ORDER BY a.deletedAt DESC")
    List<AuditLog> findRecentByEntityTypeAndId(@Param("entityType") String entityType,
                                                @Param("entityId") Long entityId,
                                                @Param("afterTime") LocalDateTime afterTime);
}
