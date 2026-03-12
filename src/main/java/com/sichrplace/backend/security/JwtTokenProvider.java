package com.sichrplace.backend.security;

import com.sichrplace.backend.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.UUID;

@Component
@Getter
public class JwtTokenProvider {

    private final SecretKey jwtSecret;
    private final long accessTokenExpirationMs;
    private final long refreshTokenExpirationMs;

    public JwtTokenProvider(@Value("${app.jwtSecret}") String secret,
                          @Value("${app.jwtExpirationMs:86400000}") long accessTokenExpirationMs,
                          @Value("${app.jwtRefreshExpirationMs:604800000}") long refreshTokenExpirationMs) {
        this.jwtSecret = Keys.hmacShaKeyFor(secret.getBytes());
        this.accessTokenExpirationMs = accessTokenExpirationMs;
        this.refreshTokenExpirationMs = refreshTokenExpirationMs;
    }

    public String generateAccessToken(User user) {
        return buildToken(user, accessTokenExpirationMs, "access", null);
    }

    /**
     * Generate a refresh token that embeds sessionId as the JWT ID (jti claim).
     * The sessionId must match the RefreshToken row id stored server-side.
     */
    public String generateRefreshToken(User user, UUID sessionId) {
        return buildToken(user, refreshTokenExpirationMs, "refresh", sessionId);
    }

    private String buildToken(User user, long expirationMs, String type, UUID sessionId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        var builder = Jwts.builder()
                .subject(user.getId().toString())
                .claim("role", user.getRole().name())
                .claim("type", type)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(jwtSecret);

        if (sessionId != null) {
            builder.id(sessionId.toString());
        }

        return builder.compact();
    }

    public Long getUserIdFromToken(String token) {
        Claims claims = getAllClaimsFromToken(token);
        return Long.parseLong(claims.getSubject());
    }

    public String getRoleFromToken(String token) {
        Claims claims = getAllClaimsFromToken(token);
        return (String) claims.get("role");
    }

    public String getTypeFromToken(String token) {
        Claims claims = getAllClaimsFromToken(token);
        return (String) claims.get("type");
    }

    /**
     * Extract the jti (JWT ID) claim embedded by generateRefreshToken.
     * Returns null for access tokens (which have no jti).
     */
    public String getSessionIdFromToken(String token) {
        return getAllClaimsFromToken(token).getId();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(jwtSecret)
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private Claims getAllClaimsFromToken(String token) {
        return Jwts.parser()
                .verifyWith(jwtSecret)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isTokenExpired(String token) {
        return getAllClaimsFromToken(token).getExpiration().before(new Date());
    }
}
