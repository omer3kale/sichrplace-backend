package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.PublicProfileDto;
import com.sichrplace.backend.dto.UserDataExportDto;
import com.sichrplace.backend.dto.UserDto;
import com.sichrplace.backend.dto.UserAuthDto;
import com.sichrplace.backend.dto.MeDto;
import com.sichrplace.backend.dto.RefreshTokenResponseDto;
import com.sichrplace.backend.model.BookingApplication;
import com.sichrplace.backend.model.PasswordResetToken;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.model.ViewingRequest;
import com.sichrplace.backend.repository.BookingApplicationRepository;
import com.sichrplace.backend.repository.PasswordResetTokenRepository;
import com.sichrplace.backend.repository.UserRepository;
import com.sichrplace.backend.repository.ViewingRequestRepository;
import com.sichrplace.backend.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
@SuppressWarnings("null")
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final ViewingRequestRepository viewingRequestRepository;
    private final BookingApplicationRepository bookingApplicationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;
    private final LoginAttemptService loginAttemptService;

    @Value("${app.security.password-reset.max-active-tokens-per-user:3}")
    private int maxActiveResetTokens;

    @Override
    @SuppressWarnings("null")
    public UserAuthDto register(String email, String password, String firstName, String lastName, User.UserRole role) {
        log.info("Registration attempt for email={}", email);

        if (role == User.UserRole.ADMIN) {
            log.warn("Blocked attempt to self-register as ADMIN, email={}", email);
            throw new IllegalArgumentException("Cannot self-register as ADMIN");
        }

        if (userRepository.existsByEmail(email)) {
            log.warn("Registration failed – email already exists: {}", email);
            throw new IllegalArgumentException("Email already registered");
        }

        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(password))
                .firstName(firstName)
                .lastName(lastName)
                .role(role)
                .emailVerified(false)
                .isActive(true)
                .termsAcceptedAt(Instant.now())
                .privacyPolicyVersion("1.0")
                .build();

        user = userRepository.save(user);
        log.info("User registered successfully id={}, role={}", user.getId(), role);

        UUID sessionId = UUID.randomUUID();
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user, sessionId);
        refreshTokenService.createRefreshToken(user, refreshToken);

        return UserAuthDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(jwtTokenProvider.getAccessTokenExpirationMs())
                .build();
    }

    @Override
    public UserAuthDto login(String email, String password, String ipHash) {
        log.info("Login attempt for email={}", email);

        // Check lockout before any DB user lookup to avoid timing differences.
        if (loginAttemptService.isLocked(email, ipHash)) {
            loginAttemptService.recordLoginAttempt(email, ipHash, false);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed attempts. Please wait before trying again.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    loginAttemptService.recordLoginAttempt(email, ipHash, false);
                    log.warn("Login failed – email not found: {}", email);
                    return new IllegalArgumentException("Invalid email or password");
                });

        if (!user.getIsActive()) {
            loginAttemptService.recordLoginAttempt(String.valueOf(user.getId()), ipHash, false);
            log.warn("Login failed – account deactivated, userId={}", user.getId());
            throw new IllegalArgumentException("Account is deactivated");
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            loginAttemptService.recordLoginAttempt(String.valueOf(user.getId()), ipHash, false);
            log.warn("Login failed – bad password for userId={}", user.getId());
            throw new IllegalArgumentException("Invalid email or password");
        }

        loginAttemptService.recordLoginAttempt(String.valueOf(user.getId()), ipHash, true);
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);
        log.info("Login successful userId={}, role={}", user.getId(), user.getRole());

        UUID sessionId = UUID.randomUUID();
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user, sessionId);
        refreshTokenService.createRefreshToken(user, refreshToken);

        return UserAuthDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(jwtTokenProvider.getAccessTokenExpirationMs())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    @SuppressWarnings("null")
    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return UserDto.fromEntity(user);
    }

    @Override
    @Transactional(readOnly = true)
    public PublicProfileDto getPublicProfile(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return PublicProfileDto.fromEntity(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return UserDto.fromEntity(user);
    }

    @Override
    public UserDto updateUser(Long id, UserDto updateData) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (updateData.getFirstName() != null) {
            user.setFirstName(updateData.getFirstName());
        }
        if (updateData.getLastName() != null) {
            user.setLastName(updateData.getLastName());
        }
        if (updateData.getBio() != null) {
            user.setBio(updateData.getBio());
        }
        if (updateData.getPhone() != null) {
            user.setPhone(updateData.getPhone());
        }
        if (updateData.getCity() != null) {
            user.setCity(updateData.getCity());
        }
        if (updateData.getCountry() != null) {
            user.setCountry(updateData.getCountry());
        }

        user = userRepository.save(user);
        return UserDto.fromEntity(user);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    // ─── Password Reset ──────────────────────────────────────────────

    private static final int TOKEN_EXPIRY_HOURS = 1;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Override
    public Map<String, String> forgotPassword(String email, String ipHash) {
        log.info("Password reset requested for email={}", email);

        // Always return success to prevent email enumeration.
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            log.warn("Password reset for unknown email — returning success silently");
            loginAttemptService.recordLoginAttempt(email, ipHash, true);
            return Map.of("message", "If the email exists, a reset link has been sent.");
        }

        // Record the reset request for monitoring (counts toward per-email window).
        loginAttemptService.recordLoginAttempt(String.valueOf(user.getId()), ipHash, true);

        // Soft limit: if the user already has too many active reset tokens, skip silently.
        long activeTokens = passwordResetTokenRepository
                .countByUserAndUsedAtIsNullAndExpiresAtAfter(user, Instant.now());
        if (activeTokens >= maxActiveResetTokens) {
            log.warn("Password reset skipped — too many active tokens userId={}", user.getId());
            return Map.of("message", "If the email exists, a reset link has been sent.");
        }

        // Generate cryptographic token.
        byte[] randomBytes = new byte[32];
        SECURE_RANDOM.nextBytes(randomBytes);
        String plainToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        String tokenHash = sha256(plainToken);

        PasswordResetToken prt = PasswordResetToken.builder()
                .user(user)
                .tokenHash(tokenHash)
                .expiresAt(Instant.now().plus(TOKEN_EXPIRY_HOURS, ChronoUnit.HOURS))
                .createdAt(Instant.now())
                .build();
        passwordResetTokenRepository.save(prt);

        // In production, send email. Token is intentionally not logged or returned in the response.
        log.info("Password reset token generated for userId={}", user.getId());

        return Map.of("message", "If the email exists, a reset link has been sent.");
    }

    @Override
    public void resetPassword(String token, String newPassword) {
        String tokenHash = sha256(token);

        PasswordResetToken prt = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired reset token"));

        if (prt.isUsed()) {
            throw new IllegalStateException("Reset token has already been used");
        }
        if (prt.isExpired()) {
            throw new IllegalStateException("Reset token has expired");
        }

        // Update password
        User user = prt.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Mark token as used
        prt.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(prt);

        // Invalidate all active sessions for this user
        refreshTokenService.revokeAllForUser(user.getId(), "PASSWORD_RESET");

        log.info("Password reset completed for userId={}", user.getId());
    }

    // ─── GDPR ─────────────────────────────────────────────────────────────────

    @Override
    public void deleteOwnAccount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Revoke all active sessions first so any in-flight access tokens can't be
        // used to trigger further authenticated actions after the account is erased.
        refreshTokenService.revokeAllForUser(userId, "ACCOUNT_DELETED");
        passwordResetTokenRepository.invalidateAllForUser(userId, Instant.now());

        // Anonymise PII — keep role/country for aggregate stats (non-identifiable).
        user.setEmail("deleted_" + userId + "@deleted.local");
        user.setFirstName("Deleted");
        user.setLastName("User");
        user.setPhone(null);
        user.setBio(null);
        user.setProfileImageUrl(null);
        user.setCity(null);
        user.setPostalCode(null);
        user.setIsActive(false);
        user.setDeletedAt(Instant.now());

        userRepository.save(user);
        log.info("Account soft-deleted and anonymised for userId={}", userId);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDataExportDto getUserDataExport(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        java.util.List<ViewingRequest> viewingRequests =
                viewingRequestRepository.findByTenantId(userId);
        java.util.List<BookingApplication> bookingApplications =
                bookingApplicationRepository.findByTenantId(userId);

        return UserDataExportDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .bio(user.getBio())
                .city(user.getCity())
                .postalCode(user.getPostalCode())
                .country(user.getCountry())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .termsAcceptedAt(user.getTermsAcceptedAt())
                .privacyPolicyVersion(user.getPrivacyPolicyVersion())
                .viewingRequests(viewingRequests.stream()
                        .map(vr -> UserDataExportDto.ViewingRequestSummary.builder()
                                .id(vr.getId())
                                .status(vr.getStatus().name())
                                .proposedDateTime(vr.getProposedDateTime())
                                .createdAt(vr.getCreatedAt())
                                .build())
                        .toList())
                .bookingApplications(bookingApplications.stream()
                        .map(ba -> UserDataExportDto.BookingApplicationSummary.builder()
                                .id(ba.getId())
                                .status(ba.getStatus().name())
                                .preferredMoveInDate(ba.getPreferredMoveInDate())
                                .createdAt(ba.getCreatedAt())
                                .build())
                        .toList())
                .build();
    }

    private static String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }

    // ─── New auth methods ─────────────────────────────────────────────────────

    @Override
    public RefreshTokenResponseDto refresh(String rawRefreshToken, String ipHash) {
        return refreshTokenService.rotate(rawRefreshToken, ipHash);
    }

    @Override
    public void logout(String rawRefreshToken) {
        refreshTokenService.revokeByRawToken(rawRefreshToken, "LOGOUT");
    }

    @Override
    @Transactional(readOnly = true)
    public MeDto getMe(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return MeDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .emailVerified(Boolean.TRUE.equals(user.getEmailVerified()))
                .build();
    }
}

