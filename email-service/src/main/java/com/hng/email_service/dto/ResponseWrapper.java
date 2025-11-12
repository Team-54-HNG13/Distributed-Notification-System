package com.hng.email_service.dto;

public record ResponseWrapper<T>(
        boolean success,
        T data,
        String error,
        String message
) {}
