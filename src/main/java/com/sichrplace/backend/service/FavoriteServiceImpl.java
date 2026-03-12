package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.FavoriteDto;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.Favorite;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.FavoriteRepository;
import com.sichrplace.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class FavoriteServiceImpl implements FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final ApartmentRepository apartmentRepository;

    @Override
    @Transactional
    public boolean toggleFavorite(Long userId, Long apartmentId) {
        Optional<Favorite> existing = favoriteRepository.findByUserIdAndApartmentId(userId, apartmentId);

        if (existing.isPresent()) {
            favoriteRepository.deleteByUserIdAndApartmentId(userId, apartmentId);
            log.info("User {} removed apartment {} from favorites", userId, apartmentId);
            return false;
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        favoriteRepository.save(Favorite.builder()
                .user(user)
                .apartment(apartment)
                .build());
        log.info("User {} added apartment {} to favorites", userId, apartmentId);
        return true;
    }

    @Override
    @Transactional(readOnly = true)
    public List<FavoriteDto> getFavoritesForUser(Long userId) {
        return favoriteRepository.findAllByUserId(userId).stream()
                .map(FavoriteDto::fromEntity)
                .toList();
    }
}
