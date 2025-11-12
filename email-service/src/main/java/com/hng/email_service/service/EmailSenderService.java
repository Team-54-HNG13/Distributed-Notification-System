package com.hng.email_service.service;

import com.hng.email_service.entity.EmailLog;
import com.hng.email_service.repository.EmailLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class EmailSenderService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private EmailLogRepository logRepository;

    public boolean sendEmail(String to, String subject, String body, String requestId, String userId, String templateCode) {

        // Idempotency check
        if (logRepository.findByRequestId(requestId).isPresent()) return false;

        EmailLog log = new EmailLog();
        log.setRequestId(requestId);
        log.setUserId(userId);
        log.setTemplateCode(templateCode);
        log.setStatus("pending");
        log.setTimestamp(Instant.now());
        logRepository.save(log);

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);

            log.setStatus("delivered");
            logRepository.save(log);
            return true;

        } catch (Exception e) {
            log.setStatus("failed");
            log.setError(e.getMessage());
            logRepository.save(log);
            return false;
        }
    }
}
