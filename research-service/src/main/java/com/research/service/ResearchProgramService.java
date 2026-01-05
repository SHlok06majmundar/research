package com.research.service;

import com.research.dto.ResearchProgramDTO;
import com.research.entity.ResearchProgram;
import com.research.repository.ResearchProgramRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ResearchProgramService {

    private static final Logger logger = LoggerFactory.getLogger(ResearchProgramService.class);

    @Autowired
    private ResearchProgramRepository programRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private MessagePublisherService messagePublisherService;

    public List<ResearchProgramDTO> getAllPrograms() {
        logger.debug("Fetching all research programs");
        return programRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ResearchProgramDTO getProgramById(Long id) {
        logger.debug("Fetching research program with id: {}", id);
        ResearchProgram program = programRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research program not found with id: " + id));
        return convertToDTO(program);
    }

    public ResearchProgramDTO createProgram(ResearchProgramDTO dto, MultipartFile file) {
        logger.info("Creating new research program: {}", dto.getTitle());

        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        ResearchProgram program = ResearchProgram.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .budget(dto.getBudget())
                .status(dto.getStatus() != null ? dto.getStatus() : ResearchProgram.ProgramStatus.DRAFT)
                .createdBy(username)
                .build();

        if (file != null && !file.isEmpty()) {
            String fileName = fileStorageService.storeFile(file);
            program.setAttachmentPath(fileName);
            program.setAttachmentName(file.getOriginalFilename());
        }

        ResearchProgram savedProgram = programRepository.save(program);
        logger.info("Research program created with id: {}", savedProgram.getId());

        return convertToDTO(savedProgram);
    }

    public ResearchProgramDTO updateProgram(Long id, ResearchProgramDTO dto, MultipartFile file) {
        logger.info("Updating research program with id: {}", id);

        ResearchProgram program = programRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research program not found with id: " + id));

        program.setTitle(dto.getTitle());
        program.setDescription(dto.getDescription());
        program.setStartDate(dto.getStartDate());
        program.setEndDate(dto.getEndDate());
        program.setBudget(dto.getBudget());
        program.setStatus(dto.getStatus());

        if (file != null && !file.isEmpty()) {
            if (program.getAttachmentPath() != null) {
                fileStorageService.deleteFile(program.getAttachmentPath());
            }
            String fileName = fileStorageService.storeFile(file);
            program.setAttachmentPath(fileName);
            program.setAttachmentName(file.getOriginalFilename());
        }

        ResearchProgram updatedProgram = programRepository.save(program);
        logger.info("Research program updated: {}", updatedProgram.getId());

        return convertToDTO(updatedProgram);
    }

    public void deleteProgram(Long id) {
        logger.info("Deleting research program with id: {}", id);

        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        ResearchProgram program = programRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research program not found with id: " + id));

        messagePublisherService.publishDeleteEvent("RESEARCH_PROGRAM", id, convertToDTO(program), username);

        if (program.getAttachmentPath() != null) {
            fileStorageService.deleteFile(program.getAttachmentPath());
        }

        programRepository.delete(program);
        logger.info("Research program deleted: {}", id);
    }

    public List<ResearchProgramDTO> searchPrograms(String keyword) {
        logger.debug("Searching programs with keyword: {}", keyword);
        return programRepository.searchByKeyword(keyword).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public byte[] getAttachment(Long id) {
        ResearchProgram program = programRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research program not found with id: " + id));

        if (program.getAttachmentPath() == null) {
            throw new RuntimeException("No attachment found for program: " + id);
        }

        return fileStorageService.loadFile(program.getAttachmentPath());
    }

    public String getAttachmentName(Long id) {
        ResearchProgram program = programRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research program not found with id: " + id));
        return program.getAttachmentName();
    }

    private ResearchProgramDTO convertToDTO(ResearchProgram program) {
        return ResearchProgramDTO.builder()
                .id(program.getId())
                .title(program.getTitle())
                .description(program.getDescription())
                .startDate(program.getStartDate())
                .endDate(program.getEndDate())
                .budget(program.getBudget())
                .status(program.getStatus())
                .attachmentPath(program.getAttachmentPath())
                .attachmentName(program.getAttachmentName())
                .createdBy(program.getCreatedBy())
                .createdAt(program.getCreatedAt())
                .updatedAt(program.getUpdatedAt())
                .participantCount(program.getParticipants() != null ? program.getParticipants().size() : 0)
                .build();
    }
}
