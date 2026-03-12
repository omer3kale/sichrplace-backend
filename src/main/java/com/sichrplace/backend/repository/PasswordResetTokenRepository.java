package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.PasswordResetToken;
import com.sichrplace.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    /** Invalidate (mark as used) any outstanding tokens for a user. */
    @Modifying
    @Query("UPDATE PasswordResetToken t SET t.usedAt = :now WHERE t.user.id = :userId AND t.usedAt IS NULL")
    int invalidateAllForUser(@Param("userId") Long userId, @Param("now") Instant now);

    /** Count active (unused, non-expired) password reset tokens for a user. */
    long countByUserAndUsedAtIsNullAndExpiresAtAfter(User user, Instant now);

    /** Delete expired password reset tokens older than the given cutoff. Used by data retention job. */
    void deleteByExpiresAtBefore(Instant cutoff);
}
