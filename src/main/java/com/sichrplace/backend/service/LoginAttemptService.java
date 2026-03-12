package com.sichrplace.backend.service;

/**
 * Records and checks login attempts to implement per-account and per-IP
 * brute-force lockouts.
 *
 * The implementation reads thresholds from application.yml:
 *   app.security.login.max-failures-per-email  (default 10)
 *   app.security.login.max-failures-per-ip     (default 30)
 *   app.security.login.window-minutes          (default 15)
 *
 * IPs are never stored in plaintext; the implementation must hash each IP
 * with the per-instance salt at app.security.ip-hash-salt before persisting.
 */
public interface LoginAttemptService {

    /**
     * Persist a record of a login attempt.
     *
     * @param emailOrUserId the email presented in the request, or
     *                      String.valueOf(userId) once the account is resolved.
     * @param ipHash        SHA-256(rawIp + ipHashSalt) — must be pre-computed
     *                      by the caller so raw IPs never enter this layer.
     * @param success       true if authentication succeeded.
     */
    void recordLoginAttempt(String emailOrUserId, String ipHash, boolean success);

    /**
     * Returns true if the account or IP should be blocked because the failure
     * count within the configured sliding window exceeds either threshold.
     *
     * Callers must check this BEFORE performing the password comparison so
     * that even timing-safe comparisons are skipped when locked.
     *
     * @param emailOrUserId see recordLoginAttempt.
     * @param ipHash        see recordLoginAttempt.
     */
    boolean isLocked(String emailOrUserId, String ipHash);
}
