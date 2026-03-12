package com.sichrplace.backend.service;

import com.sichrplace.backend.model.LoginAttempt;
import com.sichrplace.backend.repository.LoginAttemptRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;

@Slf4j
@Service
@Transactional
public class LoginAttemptServiceImpl implements LoginAttemptService {

    private final LoginAttemptRepository loginAttemptRepository;

    private final int maxFailuresPerEmail;
    private final int maxFailuresPerIp;
    private final int windowMinutes;

    public LoginAttemptServiceImpl(
            LoginAttemptRepository loginAttemptRepository,
            @Value("${app.security.login.max-failures-per-email:10}") int maxFailuresPerEmail,
            @Value("${app.security.login.max-failures-per-ip:30}")    int maxFailuresPerIp,
            @Value("${app.security.login.window-minutes:15}")         int windowMinutes) {
        this.loginAttemptRepository = loginAttemptRepository;
        this.maxFailuresPerEmail    = maxFailuresPerEmail;
        this.maxFailuresPerIp       = maxFailuresPerIp;
        this.windowMinutes          = windowMinutes;
    }

    @Override
    public void recordLoginAttempt(String emailOrUserId, String ipHash, boolean success) {
        LoginAttempt attempt = LoginAttempt.builder()
                .emailOrUserId(emailOrUserId)
                .ipHash(ipHash)
                .createdAt(Instant.now())
                .success(success)
                .build();
        loginAttemptRepository.save(attempt);
        if (!success) {
            log.warn("Failed login attempt recorded emailOrUserId={} ipHash={}", emailOrUserId, ipHash);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isLocked(String emailOrUserId, String ipHash) {
        Instant windowStart = Instant.now().minus(windowMinutes, ChronoUnit.MINUTES);

        long emailFailures = loginAttemptRepository
                .countRecentFailuresBySubject(emailOrUserId, windowStart);
        if (emailFailures >= maxFailuresPerEmail) {
            log.warn("Account locked due to too many failures emailOrUserId={} count={}", emailOrUserId, emailFailures);
            return true;
        }

        long ipFailures = loginAttemptRepository
                .countRecentFailuresByIpHash(ipHash, windowStart);
        if (ipFailures >= maxFailuresPerIp) {
            log.warn("IP locked due to too many failures ipHash={} count={}", ipHash, ipFailures);
            return true;
        }

        return false;
    }

    // -------------------------------------------------------------------------
    // Static helper exposed for controllers that need to hash an IP
    // -------------------------------------------------------------------------

    /**
     * Computes SHA-256(rawIp + salt). Controllers should call this once per
     * request and pass the result to isLocked and recordLoginAttempt.
     */
    public static String hashIp(String rawIp, String salt) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest((rawIp + salt).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
