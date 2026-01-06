package com.research.client;

import com.research.dto.DeleteEventDTO;
import com.research.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "audit-service", url = "http://localhost:8082/api/audit")
public interface AuditClient {

    @PostMapping("/internal")
    ApiResponse<Void> createAuditLog(@RequestBody DeleteEventDTO event);
}
