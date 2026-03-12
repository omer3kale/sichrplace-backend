package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.RefreshTokenResponseDto;
import com.sichrplace.backend.model.AuthIncident;
import com.sichrplace.backend.model.RefreshToken;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.AuthIncidentRepository;
import com.sichrplace.backend.repository.RefreshTokenRepository;
import com.sichrplace.backend.repository.UserRepository;
import com.sichrplace.backend.security.JwtTokenProvider;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class RefreshTokenServiceImpl implements RefreshTokenService {

    /** Maximum number of concurrently active sessions per user. */
    private static final int MAX_ACTIVE_SESSIONS = 5;

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthIncidentRepository authIncidentRepository;
    private final MeterRegistry meterRegistry;

    @Override
    public RefreshToken createRefreshToken(User user, String rawToken) {
        enforceSessionCap(user);

        Instant expiresAt = Instant.now().plusMillis(jwtTokenProvider.getRefreshTokenExpirationMs());

        RefreshToken token = RefreshToken.builder()
                .userId(user.getId())
                .tokenHash(sha256(rawToken))
                .createdAt(Instant.now())
                .expiresAt(expiresAt)
                .build();

        RefreshToken saved = refreshTokenRepository.save(token);
        log.info("Session created id={} userId={}", saved.getId(), user.getId());
        return saved;
    }

    @Override
    public RefreshTokenResponseDto rotate(String rawRefreshToken, String ipHash) {
        // Step 1: DB lookup by hash — fast, no JWT parsing needed yet.
        String hash = sha256(rawRefreshToken);
        RefreshToken current = refreshTokenRepository
                .findByTokenHashAndRevokedAtIsNullAndExpiresAtAfter(hash, Instant.now())
                .orElseThrow(() -> {
                    log.warn("Refresh attempt with unknown/expired/revoked token hash={}", hash);
                    recordIncident(null, ipHash, "TOKEN_NOT_FOUND");
                    return new IllegalArgumentException("Invalid or expired refresh token");
                });

        // Step 2: Validate JWT signature and type claim.
        if (!jwtTokenProvider.validateToken(rawRefreshToken) ||
                !"refresh".equals(jwtTokenProvider.getTypeFromToken(rawRefreshToken))) {
            current.setRevokedAt(Instant.now());
            current.setRevokedReason("INVALID_TYPE");
            refreshTokenRepository.save(current);
            log.warn("Refresh token failed type/signature check, revoked session id={}", current.getId());
            recordIncident(current.getUserId(), ipHash, "INVALID_TYPE");
            throw new IllegalArgumentException("Invalid refresh token");
        }

        // Step 3: Load user.
        Long userId = jwtTokenProvider.getUserIdFromToken(rawRefreshToken);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    recordIncident(userId, ipHash, "USER_NOT_FOUND");
                    return new IllegalArgumentException("User not found");
                });

        if (!user.getIsActive()) {
            current.setRevokedAt(Instant.now());
            current.setRevokedReason("ACCOUNT_DEACTIVATED");
            refreshTokenRepository.save(current);
            recordIncident(userId, ipHash, "ACCOUNT_DEACTIVATED");
            throw new IllegalArgumentException("Account is deactivated");
        }

        // Step 4: Issue new tokens (rotation).
        UUID newSessionId = UUID.randomUUID();
        String newRawRefreshToken = jwtTokenProvider.generateRefreshToken(user, newSessionId);
        RefreshToken newRecord = createRefreshToken(user, newRawRefreshToken);

        // Step 5: Revoke old session, link to successor.
        current.setRevokedAt(Instant.now());
        current.setRevokedReason("ROTATED");
        current.setReplacedByTokenId(newRecord.getId());
        refreshTokenRepository.save(current);

        String newAccessToken = jwtTokenProvider.generateAccessToken(user);
        log.info("Token rotated: old session id={} -> new session id={} userId={}",
                current.getId(), newRecord.getId(), userId);

        return RefreshTokenResponseDto.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRawRefreshToken)
                .expiresIn(jwtTokenProvider.getAccessTokenExpirationMs() / 1000)
                .build();
    }

    @Override
    public void revokeByRawToken(String rawRefreshToken, String reason) {
        String hash = sha256(rawRefreshToken);
        refreshTokenRepository
                .findByTokenHashAndRevokedAtIsNullAndExpiresAtAfter(hash, Instant.now())
                .ifPresent(rt -> {
                    rt.setRevokedAt(Instant.now());
                    rt.setRevokedReason(reason);
                    refreshTokenRepository.save(rt);
                    log.info("Session revoked id={} reason={}", rt.getId(), reason);
                });
    }

    @Override
    public void revokeAllForUser(Long userId, String reason) {
        int count = refreshTokenRepository.revokeAllByUserId(userId, Instant.now(), reason);
        log.info("Revoked {} session(s) for userId={} reason={}", count, userId, reason);
    }

    @Override
    public void recordIncident(Long userId, String ipHash, String reason) {
        AuthIncident incident = AuthIncident.builder()
                .userId(userId)
                .ipHash(ipHash)
                .reason(reason)
                .occurredAt(Instant.now())
                .build();
        authIncidentRepository.save(incident);
        meterRegistry.counter("auth.refresh.failures", "reason", reason).increment();
        log.warn("Auth incident recorded userId={} reason={}", userId, reason);
    }

    // -------------------------------------------------------------------------
    // Internal helpers
    // -------------------------------------------------------------------------

    private void enforceSessionCap(User user) {
        long active = refreshTokenRepository.countByUserIdAndRevokedAtIsNullAndExpiresAtAfter(
                user.getId(), Instant.now());
        if (active < MAX_ACTIVE_SESSIONS) return;

        List<RefreshToken> oldest = refreshTokenRepository
                .findActiveByUserIdOrderByCreatedAtAsc(user.getId(), Instant.now());
        int toEvict = (int) (active - MAX_ACTIVE_SESSIONS + 1);

        for (int i = 0; i < Math.min(toEvict, oldest.size()); i++) {
            RefreshToken rt = oldest.get(i);
            rt.setRevokedAt(Instant.now());
            rt.setRevokedReason("SESSION_LIMIT_EXCEEDED");
            refreshTokenRepository.save(rt);
            log.info("Evicted session id={} userId={} (limit={})", rt.getId(), user.getId(), MAX_ACTIVE_SESSIONS);
        }
    }

    private static String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
