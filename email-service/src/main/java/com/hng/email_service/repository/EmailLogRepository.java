package com.hng.email_service.repository;

import com.hng.email_service.entity.EmailLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmailLogRepository extends JpaRepository<EmailLog, String> {
    Optional<EmailLog> findByRequestId(String requestId);
}
