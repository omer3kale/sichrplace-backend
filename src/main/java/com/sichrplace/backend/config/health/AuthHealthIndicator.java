package com.sichrplace.backend.config.health;

import com.sichrplace.backend.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.stereotype.Component;

/**
 * Custom Actuator health indicator for the auth subsystem (spec item 4.1).
 *
 * Reports DOWN when any of the following are true:
 *  - The configured JWT secret is shorter than 32 characters (weak key).
 *  - The refresh-token repository is unreachable (DB connectivity check).
 *
 * Visible at GET /actuator/health/auth (requires management.health.components.auth.enabled=true).
 */
@Component("auth")
@RequiredArgsConstructor
public class AuthHealthIndicator implements HealthIndicator {

    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${app.jwtSecret:}")
    private String jwtSecret;

    private static final int MIN_SECRET_LENGTH = 32;

    @Override
    public Health health() {
        // 1. JWT secret strength check — do not log or expose the value.
        if (jwtSecret == null || jwtSecret.length() < MIN_SECRET_LENGTH) {
            return Health.down()
                    .withDetail("reason", "JWT secret is absent or too short (< " + MIN_SECRET_LENGTH + " chars)")
                    .build();
        }

        // 2. Database connectivity check via a lightweight count query.
        try {
            long activeSessions = refreshTokenRepository.count();
            return Health.up()
                    .withDetail("activeSessions", activeSessions)
                    .build();
        } catch (Exception ex) {
            return Health.down()
                    .withDetail("reason", "Refresh token repository unreachable")
                    .withDetail("error", ex.getMessage())
                    .build();
        }
    }
}
