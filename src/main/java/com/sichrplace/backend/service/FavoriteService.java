package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.FavoriteDto;

import java.util.List;

public interface FavoriteService {

    boolean toggleFavorite(Long userId, Long apartmentId);

    List<FavoriteDto> getFavoritesForUser(Long userId);
}
