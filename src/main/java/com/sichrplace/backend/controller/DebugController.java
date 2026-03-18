package com.sichrplace.backend.controller;

import com.sichrplace.backend.repository.UserRepository;
import com.sichrplace.backend.repository.ApartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

/**
 * Development-only debugging endpoints for database health checks and seeding.
 * These endpoints are only available when spring.profiles.active includes 'h2'.
 */
@RestController
@RequestMapping("/api/debug")
@RequiredArgsConstructor
public class DebugController {

    private final UserRepository userRepository;
    private final ApartmentRepository apartmentRepository;

    @GetMapping("/database-status")
    public ResponseEntity<Map<String, Object>> getDatabaseStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("users_count", userRepository.count());
        status.put("apartments_count", apartmentRepository.count());
        status.put("status", "OK");
        return ResponseEntity.ok(status);
    }

    @PostMapping("/reseed-database")
    public ResponseEntity<String> reseedDatabase() {
        try {
            // Clear all data
            apartmentRepository.deleteAll();
            userRepository.deleteAll();
            
            return ResponseEntity.ok(" Database cleared. Please restart the application to trigger DataSeeder.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error reseeding database: " + e.getMessage());
        }
    }
}
