package com.research.dto;

import com.research.entity.ResearchProgram;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResearchProgramDTO {

    private Long id;

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    private LocalDate startDate;

    private LocalDate endDate;

    @Positive(message = "Budget must be positive")
    private BigDecimal budget;

    private ResearchProgram.ProgramStatus status;

    private String attachmentPath;

    private String attachmentName;

    private String createdBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private int participantCount;
}
