package com.sichrplace.backend.config.health;

import com.sichrplace.backend.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Auth subsystem health checker (simplified, no Spring Boot Actuate dependency).
 *
 * Provides health status for:
 *  - JWT secret strength check
 *  - Database connectivity
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthHealthIndicator {

    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${app.jwtSecret:}")
    private String jwtSecret;

    private static final int MIN_SECRET_LENGTH = 32;

    /**
     * Returns true if auth subsystem is healthy.
     */
    public boolean isHealthy() {
        // 1. JWT secret strength check
        if (jwtSecret == null || jwtSecret.length() < MIN_SECRET_LENGTH) {
            log.warn("Auth health check failed: JWT secret is absent or too short");
            return false;
        }

        // 2. Database connectivity check
        try {
            long activeSessions = refreshTokenRepository.count();
            log.debug("Auth health check passed: JWT valid, DB reachable, {} active sessions", activeSessions);
            return true;
        } catch (Exception ex) {
            log.warn("Auth health check failed: Refresh token repository unreachable", ex);
            return false;
        }
    }
}
