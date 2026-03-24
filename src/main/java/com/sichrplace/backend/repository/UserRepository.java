package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(@org.springframework.lang.NonNull String email);
    boolean existsByEmail(@org.springframework.lang.NonNull String email);
}
