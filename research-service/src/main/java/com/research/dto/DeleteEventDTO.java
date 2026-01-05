package com.research.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeleteEventDTO {
    private String entityType;
    private Long entityId;
    private String entityData;
    private String deletedBy;
    private LocalDateTime deletedAt;
    private String reason;
}
