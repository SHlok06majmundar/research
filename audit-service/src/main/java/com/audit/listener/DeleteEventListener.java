package com.audit.listener;

import com.audit.config.RabbitMQConfig;
import com.audit.dto.DeleteEventDTO;
import com.audit.service.AuditLogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class DeleteEventListener {

    private static final Logger logger = LoggerFactory.getLogger(DeleteEventListener.class);

    @Autowired
    private AuditLogService auditLogService;

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void handleDeleteEvent(DeleteEventDTO event) {
        logger.info("Received delete event for {} with id: {}", event.getEntityType(), event.getEntityId());

        try {
            auditLogService.createAuditLog(
                    event.getEntityType(),
                    event.getEntityId(),
                    event.getEntityData(),
                    event.getDeletedBy(),
                    event.getDeletedAt());
            logger.info("Successfully processed delete event and created audit log");
        } catch (Exception e) {
            logger.error("Error processing delete event: {}", e.getMessage(), e);
        }
    }
}
