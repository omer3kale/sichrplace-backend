package com.sichrplace.backend.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sichrplace.backend.dto.ApiErrorResponse;
import com.sichrplace.backend.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.core.env.Environment;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.beans.factory.annotation.Value;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final ObjectMapper objectMapper;
    private final Environment environment;

    @Value("${app.cors.allowed-origins:http://localhost:3000,http://localhost:8080}")
    private String allowedOriginsRaw;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(401);
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            ApiErrorResponse body = ApiErrorResponse.builder()
                                    .status(401)
                                    .error("Unauthorized")
                                    .message("Authentication is required to access this resource")
                                    .path(request.getRequestURI())
                                    .timestamp(Instant.now())
                                    .build();
                            objectMapper.writeValue(response.getOutputStream(), body);
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(403);
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            ApiErrorResponse body = ApiErrorResponse.builder()
                                    .status(403)
                                    .error("Forbidden")
                                    .message("You do not have permission to access this resource")
                                    .path(request.getRequestURI())
                                    .timestamp(Instant.now())
                                    .build();
                            objectMapper.writeValue(response.getOutputStream(), body);
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        // ═══════════════════════════════════════════════════════════
                        // ROOT & STATIC - Must be first (highest priority)
                        // ═══════════════════════════════════════════════════════════
                        .requestMatchers("/", "/index.html", "/favicon.ico").permitAll()
                        .requestMatchers("/static/**", "/assets/**", "/img/**").permitAll()
                        // React SPA routes - forward to index.html by SpaController
                        .requestMatchers("/apartments", "/apartments/**", 
                                "/login", "/register", "/chat/**", "/bookings/**", 
                                "/favorites/**", "/listings/**", "/profile/**", "/search/**"
                        ).permitAll()
                        
                        // ═══════════════════════════════════════════════════════════
                        // PUBLIC API ENDPOINTS
                        // ═══════════════════════════════════════════════════════════
                        .requestMatchers(HttpMethod.GET, "/api/apartments", "/api/apartments/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/reviews/apartment/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/health").permitAll()
                        
                        // ═══════════════════════════════════════════════════════════
                        // AUTH ENDPOINTS
                        // ═══════════════════════════════════════════════════════════
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", 
                                "/api/auth/login", "/api/auth/refresh", "/api/auth/logout",
                                "/api/auth/forgot-password", "/api/auth/reset-password"
                        ).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/auth/users/**").authenticated()
                        
                        // ═══════════════════════════════════════════════════════════
                        // DEBUG & DOCS (Dev only)
                        // ═══════════════════════════════════════════════════════════
                        .requestMatchers("/api/debug/**").permitAll()
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", 
                                "/v3/api-docs/**", "/v3/api-docs"
                        ).access((authentication, context) -> {
                            boolean isProd = Arrays.asList(environment.getActiveProfiles()).contains("prod");
                            return new org.springframework.security.authorization.AuthorizationDecision(!isProd);
                        })
                        
                        // ═══════════════════════════════════════════════════════════
                        // ADMIN ENDPOINTS
                        // ═══════════════════════════════════════════════════════════
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        
                        // ═══════════════════════════════════════════════════════════
                        // DEFAULT: All other requests require authentication
                        // ═══════════════════════════════════════════════════════════
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        List<String> origins = Arrays.asList(allowedOriginsRaw.split("\\s*,\\s*"));
        configuration.setAllowedOrigins(origins);
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList(
                "Authorization", "Content-Type", "X-Requested-With", "Accept", "Origin"
        ));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
