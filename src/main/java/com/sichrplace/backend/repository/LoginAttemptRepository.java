package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.LoginAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;

@Repository
public interface LoginAttemptRepository extends JpaRepository<LoginAttempt, Long> {

    /**
     * Count failed attempts for a specific subject (email or userId string)
     * within the given window. Used for per-account lockout.
     *
     * <p>Uses @Query instead of method-name derivation because the field
     * {@code emailOrUserId} contains the word "Or", which confuses
     * Spring Data's parser.
     */
    @Query("SELECT COUNT(a) FROM LoginAttempt a " +
           "WHERE a.emailOrUserId = :subject AND a.success = false AND a.createdAt > :after")
    long countRecentFailuresBySubject(
            @Param("subject") String emailOrUserId,
            @Param("after")   Instant after);

    /**
     * Count failed attempts from a specific IP hash within the given window.
     * Used for per-IP lockout.
     */
    @Query("SELECT COUNT(a) FROM LoginAttempt a " +
           "WHERE a.ipHash = :ipHash AND a.success = false AND a.createdAt > :after")
    long countRecentFailuresByIpHash(
            @Param("ipHash") String ipHash,
            @Param("after")  Instant after);

    /** Delete login attempt records older than the given cutoff. Used by data retention job. */
    void deleteByCreatedAtBefore(Instant cutoff);
}
