package com.research.controller;

import com.research.dto.ApiResponse;
import com.research.dto.ResearchParticipantDTO;
import com.research.service.ResearchParticipantService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:3000" })
public class ResearchParticipantController {

    private static final Logger logger = LoggerFactory.getLogger(ResearchParticipantController.class);

    @Autowired
    private ResearchParticipantService participantService;

    @GetMapping("/programs/{programId}/participants")
    public ResponseEntity<ApiResponse<List<ResearchParticipantDTO>>> getParticipantsByProgram(
            @PathVariable Long programId) {
        logger.debug("GET request to fetch participants for program: {}", programId);
        List<ResearchParticipantDTO> participants = participantService.getParticipantsByProgram(programId);
        return ResponseEntity.ok(ApiResponse.success(participants));
    }

    @GetMapping("/participants/{id}")
    public ResponseEntity<ApiResponse<ResearchParticipantDTO>> getParticipantById(@PathVariable Long id) {
        logger.debug("GET request to fetch participant: {}", id);
        try {
            ResearchParticipantDTO participant = participantService.getParticipantById(id);
            return ResponseEntity.ok(ApiResponse.success(participant));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/programs/{programId}/participants")
    public ResponseEntity<ApiResponse<ResearchParticipantDTO>> createParticipant(
            @PathVariable Long programId,
            @Valid @RequestBody ResearchParticipantDTO dto) {
        logger.info("POST request to create participant for program: {}", programId);
        try {
            ResearchParticipantDTO created = participantService.createParticipant(programId, dto);
            return ResponseEntity.ok(ApiResponse.success("Participant created successfully", created));
        } catch (Exception e) {
            logger.error("Error creating participant: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/participants/{id}")
    public ResponseEntity<ApiResponse<ResearchParticipantDTO>> updateParticipant(
            @PathVariable Long id,
            @Valid @RequestBody ResearchParticipantDTO dto) {
        logger.info("PUT request to update participant: {}", id);
        try {
            ResearchParticipantDTO updated = participantService.updateParticipant(id, dto);
            return ResponseEntity.ok(ApiResponse.success("Participant updated successfully", updated));
        } catch (Exception e) {
            logger.error("Error updating participant: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/participants/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteParticipant(@PathVariable Long id) {
        logger.info("DELETE request to delete participant: {}", id);
        try {
            participantService.deleteParticipant(id);
            return ResponseEntity.ok(ApiResponse.success("Participant deleted successfully", null));
        } catch (Exception e) {
            logger.error("Error deleting participant: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/programs/{programId}/participants/search")
    public ResponseEntity<ApiResponse<List<ResearchParticipantDTO>>> searchParticipants(
            @PathVariable Long programId,
            @RequestParam String keyword) {
        logger.debug("GET request to search participants with keyword: {}", keyword);
        List<ResearchParticipantDTO> participants = participantService.searchParticipants(programId, keyword);
        return ResponseEntity.ok(ApiResponse.success(participants));
    }
}
