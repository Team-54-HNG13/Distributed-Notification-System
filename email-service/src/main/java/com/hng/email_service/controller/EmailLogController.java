package com.hng.email_service.controller;

import com.hng.email_service.entity.EmailLog;
import com.hng.email_service.repository.EmailLogRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/emails")
public class EmailLogController {

    private final EmailLogRepository logRepository;

    public EmailLogController(EmailLogRepository logRepository) {
        this.logRepository = logRepository;
    }

    // GET all logs
    @GetMapping
    public List<EmailLog> getAllLogs() {
        return logRepository.findAll();
    }

    // GET log by request ID
    @GetMapping("/{requestId}")
    public EmailLog getLogByRequestId(@PathVariable String requestId) {
        return logRepository.findByRequestId(requestId)
                .orElseThrow(() -> new RuntimeException("Email log not found for requestId: " + requestId));
    }
}
