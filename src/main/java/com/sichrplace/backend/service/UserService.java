package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.PublicProfileDto;
import com.sichrplace.backend.dto.UserDataExportDto;
import com.sichrplace.backend.dto.UserDto;
import com.sichrplace.backend.dto.UserAuthDto;
import com.sichrplace.backend.dto.MeDto;
import com.sichrplace.backend.dto.RefreshTokenResponseDto;
import com.sichrplace.backend.model.User;

import java.util.Map;

public interface UserService {
    UserAuthDto register(String email, String password, String firstName, String lastName, User.UserRole role);

    /**
     * Authenticate the user. ipHash is SHA-256(rawIp + salt) and is used for
     * per-IP lockout tracking via LoginAttemptService.
     *
     * @throws IllegalArgumentException on bad credentials
     * @throws org.springframework.web.server.ResponseStatusException (429) when locked
     */
    UserAuthDto login(String email, String password, String ipHash);
    UserDto getUserById(Long id);
    UserDto getUserByEmail(String email);

    /**
     * Return a sanitised public profile safe to expose to any authenticated user.
     * Omits email, phone, lastLoginAt, isActive, and all other PII not needed for
     * cross-user display (e.g. landlord profile on an apartment listing).
     */
    PublicProfileDto getPublicProfile(Long id);
    UserDto updateUser(Long id, UserDto updateData);
    boolean emailExists(String email);

    /** Exchange a refresh token for a new AT+RT pair (rotation). */
    RefreshTokenResponseDto refresh(String rawRefreshToken, String ipHash);

    /** Revoke the presented refresh token (single-device logout). */
    void logout(String rawRefreshToken);

    /** Return the authenticated user's profile for GET /api/auth/me. */
    MeDto getMe(Long userId);

    /** Initiate password reset — generates token, returns generic message. ipHash for rate-limit monitoring. */
    Map<String, String> forgotPassword(String email, String ipHash);

    /** Complete password reset — validates token, updates password, revokes all sessions. */
    void resetPassword(String token, String newPassword);

    /**
     * Soft-delete account: anonymise PII, set deletedAt, revoke all active sessions.
     * GDPR Art. 17 — right to erasure.
     */
    void deleteOwnAccount(Long userId);

    /**
     * Export all personal data held for this user.
     * GDPR Art. 20 — right to data portability.
     */
    UserDataExportDto getUserDataExport(Long userId);
}
