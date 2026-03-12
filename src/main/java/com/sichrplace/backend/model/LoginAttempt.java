package com.sichrplace.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/**
 * Records each login attempt for brute-force lockout and monitoring.
 *
 * emailOrUserId holds either the presented email address or the string form of
 * the resolved userId — never both in the same row, to limit PII correlation.
 *
 * ipHash is the SHA-256 of (raw IP + per-instance salt from app.security.ip-hash-salt)
 * so raw IP addresses are never stored.
 *
 * Rows are append-only; nothing is ever updated or deleted here.
 * Periodic cleanup of old rows (e.g. > 30 days) should be handled by a
 * scheduled job or DB partition — not implemented here.
 */
@Entity
@Table(name = "login_attempts", indexes = {
        @Index(name = "idx_la_email_created", columnList = "email_or_user_id, created_at"),
        @Index(name = "idx_la_ip_created",    columnList = "ip_hash, created_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The email as presented in the login request, OR String.valueOf(userId)
     * after the user record is resolved. Stored so window-based queries can
     * count per-email failures.
     */
    @Column(name = "email_or_user_id", nullable = false, length = 255)
    private String emailOrUserId;

    /**
     * SHA-256(rawIp + ipHashSalt). Length 64 (hex-encoded SHA-256 output).
     * Salt prevents rainbow-table reversal of IP addresses.
     */
    @Column(name = "ip_hash", nullable = false, length = 64)
    private String ipHash;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /** true = authentication succeeded; false = failed (wrong password, locked, etc.). */
    @Column(name = "success", nullable = false)
    private boolean success;
}
