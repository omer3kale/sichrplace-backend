package com.sichrplace.backend.service;

import com.sichrplace.backend.repository.AuthIncidentRepository;
import com.sichrplace.backend.repository.LoginAttemptRepository;
import com.sichrplace.backend.repository.PasswordResetTokenRepository;
import com.sichrplace.backend.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

/**
 * GDPR Art. 5(1)(e) — storage limitation.
 * Runs daily at 02:00 UTC to prune personal data that has exceeded its retention period.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DataRetentionService {

    private final LoginAttemptRepository loginAttemptRepository;
    private final AuthIncidentRepository authIncidentRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final RefreshTokenRepository refreshTokenRepository;

    /** Days to retain login attempt records (per-account and per-IP failure windows). */
    @Value("${app.data-retention.login-attempts-days:30}")
    private int loginAttemptRetentionDays;

    /** Days to retain security incident records. */
    @Value("${app.data-retention.auth-incidents-days:90}")
    private int authIncidentRetentionDays;

    /** Days before an expired/revoked refresh token is physically deleted. */
    @Value("${app.data-retention.refresh-token-days:30}")
    private int refreshTokenRetentionDays;

    @Scheduled(cron = "0 0 2 * * *")
    @Transactional
    public void runRetentionCleanup() {
        log.info("Data retention job starting");

        Instant loginCutoff   = Instant.now().minus(loginAttemptRetentionDays, ChronoUnit.DAYS);
        Instant incidentCutoff = Instant.now().minus(authIncidentRetentionDays, ChronoUnit.DAYS);
        Instant tokenCutoff   = Instant.now().minus(refreshTokenRetentionDays, ChronoUnit.DAYS);

        loginAttemptRepository.deleteByCreatedAtBefore(loginCutoff);
        log.info("Deleted login attempts older than {} days", loginAttemptRetentionDays);

        authIncidentRepository.deleteByOccurredAtBefore(incidentCutoff);
        log.info("Deleted auth incidents older than {} days", authIncidentRetentionDays);

        // Delete expired password reset tokens (they can no longer be redeemed).
        passwordResetTokenRepository.deleteByExpiresAtBefore(Instant.now());
        log.info("Deleted expired password reset tokens");

        int deletedTokens = refreshTokenRepository.deleteExpiredOrRevokedBefore(tokenCutoff);
        log.info("Deleted {} expired or revoked refresh tokens older than {} days",
                deletedTokens, refreshTokenRetentionDays);

        log.info("Data retention job complete");
    }
}
