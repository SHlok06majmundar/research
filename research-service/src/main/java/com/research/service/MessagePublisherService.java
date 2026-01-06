package com.research.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import com.research.dto.DeleteEventDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class MessagePublisherService {

    private static final Logger logger = LoggerFactory.getLogger(MessagePublisherService.class);

    @Autowired
    private com.research.client.AuditClient auditClient;

    private final ObjectMapper objectMapper;

    public MessagePublisherService() {
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
    }

    public void publishDeleteEvent(String entityType, Long entityId, Object entity, String deletedBy) {
        try {
            String entityData = objectMapper.writeValueAsString(entity);

            DeleteEventDTO deleteEvent = DeleteEventDTO.builder()
                    .entityType(entityType)
                    .entityId(entityId)
                    .entityData(entityData)
                    .deletedBy(deletedBy)
                    .deletedAt(LocalDateTime.now())
                    .build();

            auditClient.createAuditLog(deleteEvent);

            logger.info("Delete event published (via HTTP) for {} with id: {}", entityType, entityId);
        } catch (JsonProcessingException e) {
            logger.error("Error serializing entity for delete event", e);
        } catch (Exception e) {
            logger.error("Error sending delete event to Audit Service: {}", e.getMessage());
        }
    }
}
