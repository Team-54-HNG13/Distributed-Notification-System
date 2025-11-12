package com.hng.email_service.dto;

import jakarta.validation.constraints.NotNull;

import java.util.Map;

public class NotificationRequest {

    @NotNull
    private NotificationType notification_type;

    @NotNull
    private String user_id;

    @NotNull
    private String template_code;

    private Map<String, Object> variables;

    @NotNull
    private String request_id;

    private Integer priority;
    private Map<String, Object> metadata;

    // Getters and setters
}
