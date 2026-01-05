package com.research.service;

import com.research.dto.ResearchParticipantDTO;
import com.research.entity.ResearchParticipant;
import com.research.entity.ResearchProgram;
import com.research.repository.ResearchParticipantRepository;
import com.research.repository.ResearchProgramRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class ResearchParticipantService {

    private static final Logger logger = LoggerFactory.getLogger(ResearchParticipantService.class);

    @Autowired
    private ResearchParticipantRepository participantRepository;

    @Autowired
    private ResearchProgramRepository programRepository;

    @Autowired
    private MessagePublisherService messagePublisherService;

    public List<ResearchParticipantDTO> getParticipantsByProgram(Long programId) {
        logger.debug("Fetching participants for program: {}", programId);
        return participantRepository.findByResearchProgramId(programId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ResearchParticipantDTO getParticipantById(Long id) {
        logger.debug("Fetching participant with id: {}", id);
        ResearchParticipant participant = participantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Participant not found with id: " + id));
        return convertToDTO(participant);
    }

    public ResearchParticipantDTO createParticipant(Long programId, ResearchParticipantDTO dto) {
        logger.info("Creating new participant for program: {}", programId);

        ResearchProgram program = programRepository.findById(programId)
                .orElseThrow(() -> new RuntimeException("Research program not found with id: " + programId));

        ResearchParticipant participant = ResearchParticipant.builder()
                .researchProgram(program)
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .dateOfBirth(dto.getDateOfBirth())
                .enrollmentDate(dto.getEnrollmentDate())
                .participantNumber(generateParticipantNumber())
                .status(dto.getStatus() != null ? dto.getStatus() : ResearchParticipant.ParticipantStatus.ENROLLED)
                .notes(dto.getNotes())
                .build();

        ResearchParticipant savedParticipant = participantRepository.save(participant);
        logger.info("Participant created with id: {}", savedParticipant.getId());

        return convertToDTO(savedParticipant);
    }

    public ResearchParticipantDTO updateParticipant(Long id, ResearchParticipantDTO dto) {
        logger.info("Updating participant with id: {}", id);

        ResearchParticipant participant = participantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Participant not found with id: " + id));

        participant.setFirstName(dto.getFirstName());
        participant.setLastName(dto.getLastName());
        participant.setEmail(dto.getEmail());
        participant.setDateOfBirth(dto.getDateOfBirth());
        participant.setEnrollmentDate(dto.getEnrollmentDate());
        participant.setStatus(dto.getStatus());
        participant.setNotes(dto.getNotes());

        ResearchParticipant updatedParticipant = participantRepository.save(participant);
        logger.info("Participant updated: {}", updatedParticipant.getId());

        return convertToDTO(updatedParticipant);
    }

    public void deleteParticipant(Long id) {
        logger.info("Deleting participant with id: {}", id);

        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        ResearchParticipant participant = participantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Participant not found with id: " + id));

        messagePublisherService.publishDeleteEvent("RESEARCH_PARTICIPANT", id, convertToDTO(participant), username);

        participantRepository.delete(participant);
        logger.info("Participant deleted: {}", id);
    }

    public List<ResearchParticipantDTO> searchParticipants(Long programId, String keyword) {
        logger.debug("Searching participants with keyword: {}", keyword);
        return participantRepository.searchByKeyword(programId, keyword).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private String generateParticipantNumber() {
        return "P-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private ResearchParticipantDTO convertToDTO(ResearchParticipant participant) {
        return ResearchParticipantDTO.builder()
                .id(participant.getId())
                .programId(participant.getResearchProgram().getId())
                .firstName(participant.getFirstName())
                .lastName(participant.getLastName())
                .email(participant.getEmail())
                .dateOfBirth(participant.getDateOfBirth())
                .enrollmentDate(participant.getEnrollmentDate())
                .participantNumber(participant.getParticipantNumber())
                .status(participant.getStatus())
                .notes(participant.getNotes())
                .createdAt(participant.getCreatedAt())
                .updatedAt(participant.getUpdatedAt())
                .build();
    }
}
