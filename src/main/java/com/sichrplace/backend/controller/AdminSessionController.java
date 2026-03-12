package com.sichrplace.backend.controller;

import com.sichrplace.backend.service.RefreshTokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Admin-only session management endpoints (runbook RB-01).
 *
 * All routes require ROLE_ADMIN and are protected by Spring Security via
 * the existing SecurityConfig rule: .requestMatchers("/api/admin/**").hasRole("ADMIN").
 */
@RestController
@RequestMapping("/api/admin/sessions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Sessions", description = "Force-revoke user sessions (runbook RB-01)")
public class AdminSessionController {

    private final RefreshTokenService refreshTokenService;

    @Operation(
            summary = "Revoke all active sessions for a user",
            description = "Immediately invalidates every refresh token the user holds. " +
                          "Use from runbook RB-01 when account compromise is suspected.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "All sessions revoked"),
            @ApiResponse(responseCode = "403", description = "Caller is not ADMIN")
    })
    @PostMapping("/{userId}/revoke-all")
    public ResponseEntity<Void> revokeAll(@PathVariable Long userId) {
        refreshTokenService.revokeAllForUser(userId, "FORCED_LOGOUT");
        return ResponseEntity.noContent().build();
    }
}
