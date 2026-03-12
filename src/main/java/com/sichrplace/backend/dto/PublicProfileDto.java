package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Public-facing user profile returned by GET /api/auth/users/{id}.
 *
 * Deliberately omits all PII that must not be visible cross-user:
 *   - email, phone          (contact info — must not be scraped)
 *   - emailVerified         (internal account state)
 *   - isActive              (internal account state)
 *   - lastLoginAt           (leaks activity patterns)
 *   - createdAt/updatedAt   (internal audit fields)
 *   - postalCode/country    (fine-grained location)
 *
 * Add fields here only after a deliberate decision that they are safe to expose
 * to any authenticated user.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PublicProfileDto {

    private Long id;
    private String firstName;
    /** Last name initial only, e.g. "M." — avoids full-name exposure. */
    private String lastNameInitial;
    private String bio;
    private String city;
    private String profileImageUrl;
    /** Role exposed so tenants can tell landlords from other tenants. */
    private String role;

    public static PublicProfileDto fromEntity(User user) {
        String initial = null;
        if (user.getLastName() != null && !user.getLastName().isBlank()) {
            initial = user.getLastName().charAt(0) + ".";
        }
        return PublicProfileDto.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastNameInitial(initial)
                .bio(user.getBio())
                .city(user.getCity())
                .profileImageUrl(user.getProfileImageUrl())
                .role(user.getRole().name())
                .build();
    }
}
