package com.hng.email_service.service;

import com.hng.email_service.config.RabbitMQConfig;
import com.hng.email_service.dto.NotificationRequest;
import com.hng.email_service.dto.NotificationType;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
public class NotificationConsumer {

    private final EmailSenderService emailSenderService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public NotificationConsumer(EmailSenderService emailSenderService) {
        this.emailSenderService = emailSenderService;
    }

    @RabbitListener(queues = RabbitMQConfig.EMAIL_QUEUE)
    public void receiveMessage(String messageJson) throws Exception {
    NotificationRequest request = objectMapper.readValue(messageJson, NotificationRequest.class);

    // Filter: process only email notifications
    if (request.getNotification_type() != NotificationType.email) {
        // Optionally log that a non-email message was ignored
        System.out.println("Ignored non-email notification: " + request.getRequest_id());
        return;
    }

    // Build email content from template (simplified)
    String subject = "Notification: " + request.getTemplate_code();
    String body = "Hello, " + request.getVariables().getOrDefault("name", "User") + "!";

    boolean success = emailSenderService.sendEmail(
            "recipient@example.com", // in real usage, fetch email from user service
            subject,
            body,
            request.getRequest_id(),
            request.getUser_id(),
            request.getTemplate_code()
    );

    if (!success) {
        throw new RuntimeException("Failed to send email for requestId=" + request.getRequest_id());
    }
}

}
