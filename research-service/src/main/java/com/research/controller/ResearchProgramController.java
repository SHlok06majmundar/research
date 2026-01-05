package com.research.controller;

import com.research.dto.ApiResponse;
import com.research.dto.ResearchProgramDTO;
import com.research.entity.ResearchProgram;
import com.research.service.ResearchProgramService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/programs")
@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:3000" })
public class ResearchProgramController {

    private static final Logger logger = LoggerFactory.getLogger(ResearchProgramController.class);

    @Autowired
    private ResearchProgramService programService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ResearchProgramDTO>>> getAllPrograms() {
        logger.debug("GET request to fetch all programs");
        List<ResearchProgramDTO> programs = programService.getAllPrograms();
        return ResponseEntity.ok(ApiResponse.success(programs));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ResearchProgramDTO>> getProgramById(@PathVariable Long id) {
        logger.debug("GET request to fetch program: {}", id);
        try {
            ResearchProgramDTO program = programService.getProgramById(id);
            return ResponseEntity.ok(ApiResponse.success(program));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ResearchProgramDTO>> createProgram(
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "startDate", required = false) String startDate,
            @RequestParam(value = "endDate", required = false) String endDate,
            @RequestParam(value = "budget", required = false) BigDecimal budget,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        logger.info("POST request to create program: {}", title);

        ResearchProgramDTO dto = ResearchProgramDTO.builder()
                .title(title)
                .description(description)
                .startDate(startDate != null ? LocalDate.parse(startDate) : null)
                .endDate(endDate != null ? LocalDate.parse(endDate) : null)
                .budget(budget)
                .status(status != null ? ResearchProgram.ProgramStatus.valueOf(status) : null)
                .build();

        try {
            ResearchProgramDTO created = programService.createProgram(dto, file);
            return ResponseEntity.ok(ApiResponse.success("Program created successfully", created));
        } catch (Exception e) {
            logger.error("Error creating program: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ResearchProgramDTO>> updateProgram(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "startDate", required = false) String startDate,
            @RequestParam(value = "endDate", required = false) String endDate,
            @RequestParam(value = "budget", required = false) BigDecimal budget,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        logger.info("PUT request to update program: {}", id);

        ResearchProgramDTO dto = ResearchProgramDTO.builder()
                .title(title)
                .description(description)
                .startDate(startDate != null ? LocalDate.parse(startDate) : null)
                .endDate(endDate != null ? LocalDate.parse(endDate) : null)
                .budget(budget)
                .status(status != null ? ResearchProgram.ProgramStatus.valueOf(status) : null)
                .build();

        try {
            ResearchProgramDTO updated = programService.updateProgram(id, dto, file);
            return ResponseEntity.ok(ApiResponse.success("Program updated successfully", updated));
        } catch (Exception e) {
            logger.error("Error updating program: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<ApiResponse<Void>> deleteProgram(@PathVariable Long id) {
        logger.info("DELETE request to delete program: {}", id);
        try {
            programService.deleteProgram(id);
            return ResponseEntity.ok(ApiResponse.success("Program deleted successfully", null));
        } catch (Exception e) {
            logger.error("Error deleting program: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{id}/attachment")
    public ResponseEntity<byte[]> downloadAttachment(@PathVariable Long id) {
        logger.debug("GET request to download attachment for program: {}", id);
        try {
            byte[] fileContent = programService.getAttachment(id);
            String fileName = programService.getAttachmentName(id);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(fileContent);
        } catch (Exception e) {
            logger.error("Error downloading attachment: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ResearchProgramDTO>>> searchPrograms(@RequestParam String keyword) {
        logger.debug("GET request to search programs with keyword: {}", keyword);
        List<ResearchProgramDTO> programs = programService.searchPrograms(keyword);
        return ResponseEntity.ok(ApiResponse.success(programs));
    }
}
