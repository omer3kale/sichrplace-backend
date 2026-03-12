package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.FavoriteDto;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.Favorite;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.FavoriteRepository;
import com.sichrplace.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("FavoriteService — Toggle, List, Edge Cases")
class FavoriteServiceTest {

    @Mock private FavoriteRepository favoriteRepository;
    @Mock private UserRepository userRepository;
    @Mock private ApartmentRepository apartmentRepository;

    @InjectMocks private FavoriteServiceImpl favoriteService;

    private User tenant;
    private Apartment apartment1;
    private Apartment apartment2;

    @BeforeEach
    void setUp() {
        tenant = User.builder()
                .id(1L).email("tenant@example.com").passwordHash("hashed")
                .firstName("Ten").lastName("Ant")
                .role(User.UserRole.TENANT).isActive(true).build();

        apartment1 = Apartment.builder()
                .id(10L).title("Ponttor Flat").city("Aachen")
                .totalRent(BigDecimal.valueOf(650)).build();

        apartment2 = Apartment.builder()
                .id(20L).title("Mitte Studio").city("Berlin")
                .totalRent(BigDecimal.valueOf(800)).build();
    }

    // ──────────────────────────────────────────────
    @Nested
    @DisplayName("toggleFavorite")
    class Toggle {

        @Test
        @DisplayName("adds favorite when not yet present — returns true")
        void addsWhenAbsent() {
            when(favoriteRepository.findByUserIdAndApartmentId(1L, 10L))
                    .thenReturn(Optional.empty());
            when(userRepository.findById(1L)).thenReturn(Optional.of(tenant));
            when(apartmentRepository.findById(10L)).thenReturn(Optional.of(apartment1));
            when(favoriteRepository.save(any(Favorite.class)))
                    .thenAnswer(inv -> inv.getArgument(0));

            boolean result = favoriteService.toggleFavorite(1L, 10L);

            assertTrue(result);
            verify(favoriteRepository).save(any(Favorite.class));
            verify(favoriteRepository, never()).deleteByUserIdAndApartmentId(anyLong(), anyLong());
        }

        @Test
        @DisplayName("removes favorite when already present — returns false")
        void removesWhenPresent() {
            Favorite existing = Favorite.builder()
                    .id(99L).user(tenant).apartment(apartment1)
                    .createdAt(LocalDateTime.now()).build();
            when(favoriteRepository.findByUserIdAndApartmentId(1L, 10L))
                    .thenReturn(Optional.of(existing));

            boolean result = favoriteService.toggleFavorite(1L, 10L);

            assertFalse(result);
            verify(favoriteRepository).deleteByUserIdAndApartmentId(1L, 10L);
            verify(favoriteRepository, never()).save(any(Favorite.class));
        }

        @Test
        @DisplayName("rejects unknown user")
        void rejectsUnknownUser() {
            when(favoriteRepository.findByUserIdAndApartmentId(999L, 10L))
                    .thenReturn(Optional.empty());
            when(userRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(IllegalArgumentException.class,
                    () -> favoriteService.toggleFavorite(999L, 10L));
        }

        @Test
        @DisplayName("rejects unknown apartment")
        void rejectsUnknownApartment() {
            when(favoriteRepository.findByUserIdAndApartmentId(1L, 999L))
                    .thenReturn(Optional.empty());
            when(userRepository.findById(1L)).thenReturn(Optional.of(tenant));
            when(apartmentRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(IllegalArgumentException.class,
                    () -> favoriteService.toggleFavorite(1L, 999L));
        }
    }

    // ──────────────────────────────────────────────
    @Nested
    @DisplayName("getFavoritesForUser")
    class ListFavorites {

        @Test
        @DisplayName("returns all favorites for user with apartment details")
        void returnsList() {
            Favorite fav1 = Favorite.builder()
                    .id(1L).user(tenant).apartment(apartment1)
                    .createdAt(LocalDateTime.of(2025, 11, 1, 10, 0)).build();
            Favorite fav2 = Favorite.builder()
                    .id(2L).user(tenant).apartment(apartment2)
                    .createdAt(LocalDateTime.of(2025, 11, 2, 12, 0)).build();
            when(favoriteRepository.findAllByUserId(1L)).thenReturn(List.of(fav1, fav2));

            List<FavoriteDto> result = favoriteService.getFavoritesForUser(1L);

            assertEquals(2, result.size());
            FavoriteDto dto = result.get(0);
            assertEquals(1L, dto.getUserId());
            assertEquals(10L, dto.getApartmentId());
            assertEquals("Ponttor Flat", dto.getApartmentTitle());
            assertEquals("Aachen", dto.getApartmentCity());
            assertEquals(BigDecimal.valueOf(650), dto.getApartmentTotalRent());
        }

        @Test
        @DisplayName("returns empty list when user has no favorites")
        void emptyList() {
            when(favoriteRepository.findAllByUserId(1L)).thenReturn(List.of());

            List<FavoriteDto> result = favoriteService.getFavoritesForUser(1L);

            assertTrue(result.isEmpty());
        }
    }
}
