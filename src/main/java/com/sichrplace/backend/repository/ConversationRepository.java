package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.Conversation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    @Query("SELECT c FROM Conversation c WHERE " +
            "(c.tenant.id = :userId OR c.landlord.id = :userId) " +
            "ORDER BY COALESCE(c.lastMessageAt, c.createdAt) DESC")
    Page<Conversation> findByParticipant(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT c FROM Conversation c WHERE " +
            "c.apartment.id = :apartmentId AND " +
            "c.tenant.id = :tenantId AND c.landlord.id = :landlordId")
    Optional<Conversation> findByTenantIdAndLandlordIdAndApartmentId(
            @Param("apartmentId") Long apartmentId,
            @Param("tenantId") Long tenantId,
            @Param("landlordId") Long landlordId);

    @Query("SELECT COUNT(c) FROM Conversation c WHERE " +
            "c.tenant.id = :userId OR c.landlord.id = :userId")
    long countByParticipant(@Param("userId") Long userId);
}
