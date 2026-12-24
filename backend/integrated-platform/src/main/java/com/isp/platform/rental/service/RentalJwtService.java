
package com.isp.platform.rental.service;

import com.isp.platform.rental.entity.RentalUser;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class RentalJwtService {

    @Value("${rental.jwt.secret}")
    private String secretKey;

    @Value("${rental.jwt.expiration:86400000}")
    private long expiration;

    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    // Generate a token for a Rental account
    public String generateToken(RentalUser user) {

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("rentalUserId", user.getId())
                .claim("rentalRole", user.getRole().name())
                .claim("tokenType", "RENTAL")
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + expiration)
                )
                .signWith(getSigningKey())
                .compact();
    }

    // Extract email from Rental token
    public String extractUsername(String token) {

        return extractClaims(token).getSubject();
    }

    // Extract all token claims
    public Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Validate Rental token
    public boolean isTokenValid(String token, RentalUser user) {

        Claims claims = extractClaims(token);

        return claims.getSubject().equals(user.getEmail())
                && "RENTAL".equals(claims.get("tokenType", String.class))
                && claims.getExpiration().after(new Date());
    }
}
