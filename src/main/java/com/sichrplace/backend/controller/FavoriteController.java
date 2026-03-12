package com.sichrplace.backend.controller;

import com.sichrplace.backend.dto.FavoriteDto;
import com.sichrplace.backend.dto.ToggleFavoriteRequest;
import com.sichrplace.backend.service.FavoriteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
@Tag(name = "Favorites", description = "User favorites management")
@SecurityRequirement(name = "bearerAuth")
public class FavoriteController {

    private final FavoriteService favoriteService;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (Long) auth.getPrincipal();
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Toggle apartment favorite — add if absent, remove if present")
    public ResponseEntity<Map<String, Boolean>> toggleFavorite(
            @Valid @RequestBody ToggleFavoriteRequest request) {
        boolean favorited = favoriteService.toggleFavorite(
                getCurrentUserId(), request.getApartmentId());
        return ResponseEntity.ok(Map.of("favorited", favorited));
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "List current user's favorites")
    public ResponseEntity<List<FavoriteDto>> getMyFavorites() {
        return ResponseEntity.ok(
                favoriteService.getFavoritesForUser(getCurrentUserId()));
    }
}
