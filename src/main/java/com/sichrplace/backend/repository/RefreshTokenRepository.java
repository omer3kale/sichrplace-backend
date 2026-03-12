package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

    /**
     * Primary lookup path for the refresh and logout flows.
     * Returns the token only if it is not revoked and has not expired.
     */
    Optional<RefreshToken> findByTokenHashAndRevokedAtIsNullAndExpiresAtAfter(
            String tokenHash, Instant now);

    /**
     * Count of unexpired, non-revoked sessions for a user.
     * Used to enforce the concurrent session cap before creating a new session.
     */
    long countByUserIdAndRevokedAtIsNullAndExpiresAtAfter(Long userId, Instant now);

    /**
     * Ordered list of active sessions — oldest first.
     * Used to evict sessions when the per-user cap is exceeded.
     */
    @Query("SELECT t FROM RefreshToken t " +
           "WHERE t.userId = :userId AND t.revokedAt IS NULL AND t.expiresAt > :now " +
           "ORDER BY t.createdAt ASC")
    List<RefreshToken> findActiveByUserIdOrderByCreatedAtAsc(
            @Param("userId") Long userId, @Param("now") Instant now);

    /**
     * Bulk revocation — called on logout-all, password reset, and account deletion.
     * Returns the number of rows updated.
     */
    @Modifying
    @Query("UPDATE RefreshToken t " +
           "SET t.revokedAt = :now, t.revokedReason = :reason " +
           "WHERE t.userId = :userId AND t.revokedAt IS NULL")
    int revokeAllByUserId(
            @Param("userId") Long userId,
            @Param("now") Instant now,
            @Param("reason") String reason);

    /**
     * Delete tokens that have expired or been revoked before the given cutoff.
     * Used by the data retention job to prune dead sessions.
     */
    @Modifying
    @Query("DELETE FROM RefreshToken t WHERE t.expiresAt < :cutoff OR t.revokedAt < :cutoff")
    int deleteExpiredOrRevokedBefore(@Param("cutoff") Instant cutoff);
}
