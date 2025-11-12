package com.hng.email_service.entity;


import jakarta.annotation.*;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "email_logs")
public class EmailLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String requestId;
    private String userId;
    private String templateCode;
    private String status;
    private Instant timestamp;
    private String error;

    // Getters and setters
}
