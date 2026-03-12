package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.AuthIncident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;

@Repository
public interface AuthIncidentRepository extends JpaRepository<AuthIncident, Long> {
    // Intentionally minimal — rows are queried externally by ops tooling.
    // Add window-count queries here when the alerting layer is built.

    /** Delete security incident records older than the given cutoff. Used by data retention job. */
    void deleteByOccurredAtBefore(Instant cutoff);
}
