package com.sichrplace.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/**
 * Persists each auth-layer anomaly detected during token rotation (phase 1.2).
 * Rows are append-only — never updated. Queries run periodically by ops/alerting.
 */
@Entity
@Table(
        name = "auth_incidents",
        indexes = {
                @Index(name = "idx_auth_incidents_ip_occurred", columnList = "ip_hash, occurred_at"),
                @Index(name = "idx_auth_incidents_user",        columnList = "user_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthIncident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** May be null if the token could not be decoded to a user id. */
    @Column(name = "user_id")
    private Long userId;

    /** SHA-256(rawIp + salt) — 64 hex chars, never the raw IP. */
    @Column(name = "ip_hash", length = 64, nullable = false)
    private String ipHash;

    /** Short machine-readable reason code, e.g. INVALID_TYPE, TOKEN_REUSE. */
    @Column(name = "reason", length = 50, nullable = false)
    private String reason;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt;
}
