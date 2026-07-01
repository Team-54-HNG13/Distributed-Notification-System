package com.hng.email_service.service;

import com.hng.email_service.config.RabbitMQConfig;
import com.hng.email_service.dto.NotificationRequest;
import com.hng.email_service.dto.NotificationType;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class NotificationConsumer {

    private final EmailSenderService emailSenderService;
    private final TemplateServiceClient templateServiceClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public NotificationConsumer(EmailSenderService emailSenderService, TemplateServiceClient templateServiceClient) {
        this.emailSenderService = emailSenderService;
        this.templateServiceClient = templateServiceClient;
    }

    @RabbitListener(queues = RabbitMQConfig.EMAIL_QUEUE)
    public void receiveMessage(String messageJson) throws Exception {
        NotificationRequest request = objectMapper.readValue(messageJson, NotificationRequest.class);

        if (request.getNotification_type() != NotificationType.email) {
            System.out.println("[NotificationConsumer] Skipping non-email notification: " + request.getRequest_id());
            return;
        }

        Map<String, Object> variables = request.getVariables();

        String recipientEmail = getStringVar(variables, "email");
        if (recipientEmail == null || recipientEmail.isBlank()) {
            System.err.println("[NotificationConsumer] No email in variables for requestId=" + request.getRequest_id() + ", skipping.");
            return;
        }

        TemplateServiceClient.RenderedTemplate rendered = templateServiceClient.render(request.getTemplate_code(), variables);

        String subject;
        String body;

        if (rendered != null) {
            subject = rendered.subject() != null ? rendered.subject() : "Prokip Notification";
            body = rendered.body() != null ? rendered.body() : buildFallbackBody(request.getTemplate_code(), variables);
        } else {
            subject = "Prokip Notification";
            body = buildFallbackBody(request.getTemplate_code(), variables);
        }

        boolean success = emailSenderService.sendEmail(
            recipientEmail,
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

    private String getStringVar(Map<String, Object> variables, String key) {
        if (variables == null) return null;
        Object val = variables.get(key);
        return val != null ? val.toString() : null;
    }

    private String buildFallbackBody(String templateCode, Map<String, Object> variables) {
        String name = getStringVar(variables, "agent_name");
        if (name == null) name = getStringVar(variables, "prospect_name");
        if (name == null) name = getStringVar(variables, "user_name");
        if (name == null) name = "there";
        return "Hi " + name + ",\n\nYou have a new notification from Prokip regarding: " + templateCode + ".\n\nPlease log in to your dashboard for details.\n\n— The Prokip Team";
    }
}
