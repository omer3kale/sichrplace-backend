package com.sichrplace.backend.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "conversations",
        uniqueConstraints = @UniqueConstraint(
                name = "UQ_Conversation_Tenant_Landlord_Apartment",
                columnNames = {"apartment_id", "tenant_id", "landlord_id"}),
        indexes = {
                @Index(name = "idx_conv_tenant", columnList = "tenant_id"),
                @Index(name = "idx_conv_landlord", columnList = "landlord_id"),
                @Index(name = "idx_conv_apartment", columnList = "apartment_id"),
                @Index(name = "idx_conv_last_msg", columnList = "last_message_at")
        })
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private User tenant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "landlord_id", nullable = false)
    private User landlord;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "apartment_id", nullable = false)
    private Apartment apartment;

    @Column(name = "tenant_unread", nullable = false)
    @Builder.Default
    private Boolean tenantUnread = false;

    @Column(name = "landlord_unread", nullable = false)
    @Builder.Default
    private Boolean landlordUnread = false;

    @Column(name = "last_message_at")
    private LocalDateTime lastMessageAt;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    /**
     * Returns true if the given userId is the tenant or landlord of this conversation.
     */
    public boolean hasParticipant(Long userId) {
        return (tenant != null && tenant.getId().equals(userId))
                || (landlord != null && landlord.getId().equals(userId));
    }

    /**
     * Returns the other participant given one userId.
     */
    public User otherParticipant(Long userId) {
        if (tenant != null && tenant.getId().equals(userId)) {
            return landlord;
        }
        return tenant;
    }
}
