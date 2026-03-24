package com.sichrplace.backend.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "booking_requests", indexes = {
    @Index(name = "idx_br_tenant", columnList = "tenant_id"),
    @Index(name = "idx_br_apartment", columnList = "apartment_id"),
    @Index(name = "idx_br_status", columnList = "status"),
    @Index(name = "idx_br_created_at", columnList = "created_at")
})
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingRequest {
    @Column(name = "student", nullable = false)
    @Builder.Default
    private Boolean student = false;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "apartment_id", nullable = false)
    private Apartment apartment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private User tenant;

    @Column(name = "preferred_move_in_date", nullable = false)
    private LocalDate preferredMoveInDate;

    @Column(name = "preferred_move_out_date")
    private LocalDate preferredMoveOutDate;

    @Column(name = "reason", length = 1000)
    private String reason;

    @Column(name = "habits", length = 1000)
    private String habits;

    @Column(name = "occupation", length = 200)
    private String occupation;

    @Column(name = "monthly_income", precision = 19, scale = 2)
    private BigDecimal monthlyIncome;

    @Column(name = "net_monthly_income", precision = 19, scale = 2)
    private BigDecimal netMonthlyIncome;

    @Column(name = "payer", length = 200)
    private String payer;

    /** JSON array of document URLs, e.g. {@code ["https://…/schufa.pdf"]}. */
    @Column(name = "document_urls", columnDefinition = "NVARCHAR(MAX)", nullable = false)
    @Builder.Default
    private String documentUrls = "[]";

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private BookingRequestStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "screening_status", length = 20)
    private ScreeningStatus screeningStatus;

    @Column(name = "screening_score")
    private Integer screeningScore;

    @Column(name = "screening_updated_at")
    private LocalDateTime screeningUpdatedAt;

    @Column(name = "affordability_ratio", precision = 10, scale = 4)
    private BigDecimal affordabilityRatio;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public enum BookingRequestStatus {
        SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, WITHDRAWN
    }

    public enum ScreeningStatus {
        PENDING, PASSED, FAILED, MANUAL_REVIEW
    }
}
