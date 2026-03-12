package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.RefreshTokenResponseDto;
import com.sichrplace.backend.model.RefreshToken;
import com.sichrplace.backend.model.User;

/**
 * Manages the server-side refresh token lifecycle:
 *   - createRefreshToken: store a new session row (hash + expiry), enforce session cap.
 *   - rotate: validate the presented RT, issue new AT+RT pair, revoke old row.
 *   - revokeByRawToken: explicit revocation for single-session logout.
 *   - revokeAllForUser: revoke every active session (logout-all, password reset).
 *   - recordIncident: persist an auth anomaly and increment the Micrometer counter.
 */
public interface RefreshTokenService {

    /**
     * Persist the hash of a newly issued refresh token.
     * Enforces the per-user concurrent session cap (evicts oldest if exceeded).
     *
     * @param user     the owner of the session.
     * @param rawToken the raw refresh token JWT — only the hash is stored.
     * @return the persisted RefreshToken entity (id usable for audit logging).
     */
    RefreshToken createRefreshToken(User user, String rawToken);

    /**
     * Validate, revoke, and replace a refresh token in a single transaction.
     * Implements the token-rotation pattern: the presented token is consumed
     * and a fresh AT+RT pair is returned.
     *
     * @param rawRefreshToken the raw JWT presented by the client.
     * @param ipHash          SHA-256(clientIp + salt) — used for incident recording.
     * @return new access token, new refresh token, and access-token lifetime.
     * @throws IllegalArgumentException if the token is invalid, expired, or revoked.
     */
    RefreshTokenResponseDto rotate(String rawRefreshToken, String ipHash);

    /**
     * Revoke a single session identified by its raw refresh token.
     * Called on single-device logout.
     *
     * @param rawRefreshToken the raw JWT presented by the client.
     * @param reason          short revocation reason (e.g. "LOGOUT").
     */
    void revokeByRawToken(String rawRefreshToken, String reason);

    /**
     * Revoke every active session for a user.
     * Called on password reset, password change, and logout-all requests.
     *
     * @param userId the target user's ID.
     * @param reason short revocation reason (e.g. "PASSWORD_RESET").
     */
    void revokeAllForUser(Long userId, String reason);

    /**
     * Persist an auth anomaly incident and increment the Micrometer counter
     * {@code auth.refresh.failures} tagged with {@code reason}.
     *
     * @param userId  the user id extracted from the token, or null if unavailable.
     * @param ipHash  SHA-256(clientIp + salt).
     * @param reason  short machine-readable reason code (≤ 50 chars).
     */
    void recordIncident(Long userId, String ipHash, String reason);
}

