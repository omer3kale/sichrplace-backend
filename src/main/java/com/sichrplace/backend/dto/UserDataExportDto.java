package com.sichrplace.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * GDPR Article 20 — data portability export.
 * Contains a full snapshot of the user's own data held by the platform.
 * Only includes identifiable data owned by this user; no third-party PII.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDataExportDto {

    // ── Profile ────────────────────────────────────────────────────────────────
    private Long    id;
    private String  email;
    private String  firstName;
    private String  lastName;
    private String  phone;
    private String  bio;
    private String  city;
    private String  postalCode;
    private String  country;
    private String  role;
    private Instant createdAt;
    private Instant termsAcceptedAt;
    private String  privacyPolicyVersion;

    // ── Activity summaries (IDs + dates only — no third-party PII) ────────────
    private List<ViewingRequestSummary>    viewingRequests;
    private List<BookingApplicationSummary> bookingApplications;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ViewingRequestSummary {
        private Long          id;
        private String        status;
        private LocalDateTime proposedDateTime;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BookingApplicationSummary {
        private Long      id;
        private String    status;
        private LocalDate preferredMoveInDate;
        private LocalDateTime createdAt;
    }
}
