package com.sichrplace.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

/**
 * Server-side record of an issued refresh token.
 *
 * The raw token is never stored — only a SHA-256 hex hash.
 * On each use the token is rotated: old row is revoked (ROTATED),
 * a new row is created, and replacedByTokenId links them for an audit chain.
 *
 * A session is valid iff: revokedAt IS NULL AND expiresAt > NOW().
 */
@Entity
@Table(name = "refresh_tokens", indexes = {
        @Index(name = "idx_rt_user", columnList = "user_id"),
        @Index(name = "idx_rt_hash", columnList = "token_hash", unique = true),
        @Index(name = "idx_rt_expires", columnList = "expires_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "uuid")
    private UUID id;

    /** Foreign key to users.id — not a JPA relation to avoid lazy-load overhead. */
    @Column(name = "user_id", nullable = false)
    private Long userId;

    /** SHA-256 hex hash of the raw refresh token JWT. Never stored in plaintext. */
    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    /** Set when the token is explicitly revoked (logout, rotation, password reset). */
    @Column(name = "revoked_at")
    private Instant revokedAt;

    /**
     * Human-readable reason — one of:
     *   LOGOUT, ROTATED, PASSWORD_RESET, SESSION_LIMIT_EXCEEDED, ADMIN_REVOKE.
     */
    @Column(name = "revoked_reason", length = 50)
    private String revokedReason;

    /**
     * When revokedReason = ROTATED: points to the successor RefreshToken row.
     * Provides a full chain for audit / anomaly detection (double-use detection).
     */
    @Column(name = "replaced_by_token_id", columnDefinition = "uuid")
    private UUID replacedByTokenId;

    public boolean isRevoked() {
        return revokedAt != null;
    }

    public boolean isExpired() {
        return Instant.now().isAfter(expiresAt);
    }

    public boolean isValid() {
        return !isRevoked() && !isExpired();
    }
}
