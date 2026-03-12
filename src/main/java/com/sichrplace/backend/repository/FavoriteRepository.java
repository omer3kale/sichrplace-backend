package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    Optional<Favorite> findByUserIdAndApartmentId(Long userId, Long apartmentId);

    List<Favorite> findAllByUserId(Long userId);

    long countByUserId(Long userId);

    void deleteByUserIdAndApartmentId(Long userId, Long apartmentId);
}
