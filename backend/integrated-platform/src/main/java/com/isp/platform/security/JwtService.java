
package com.isp.platform.security;

import com.isp.platform.entity.User;
import com.isp.platform.domestichelp.entity.DomesticUser;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.util.Date;
import java.util.function.Function;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.expiration}")
    private long expiration;


    // ==========================================
    // SIGNING KEY
    // ==========================================

    private SecretKey getSigningKey() {

        byte[] keyBytes = Decoders.BASE64.decode(secretKey);

        return Keys.hmacShaKeyFor(keyBytes);
    }


    // ==========================================
    // MAIN PLATFORM USER JWT TOKEN
    // ==========================================

    public String generateToken(User user) {

        return Jwts.builder()

                .subject(user.getEmail())

                .claim("userId", user.getId())

                .claim("role", user.getRole().name())

                .issuedAt(new Date())

                .expiration(
                        new Date(
                                System.currentTimeMillis() + expiration
                        )
                )

                .signWith(getSigningKey())

                .compact();
    }


    // ==========================================
    // DOMESTIC HELP USER JWT TOKEN
    // ==========================================

    public String generateDomesticToken(DomesticUser user) {

        return Jwts.builder()

                .subject(user.getEmail())

                .claim("userId", user.getId())

                .claim("role", user.getRole().name())

                .claim("module", "DOMESTIC_HELP")

                .issuedAt(new Date())

                .expiration(
                        new Date(
                                System.currentTimeMillis() + expiration
                        )
                )

                .signWith(getSigningKey())

                .compact();
    }


    // ==========================================
    // EXTRACT EMAIL FROM TOKEN
    // ==========================================

    public String extractUsername(String token) {

        return extractClaim(
                token,
                Claims::getSubject
        );
    }


    // ==========================================
    // EXTRACT SPECIFIC CLAIM
    // ==========================================

    public <T> T extractClaim(
            String token,
            Function<Claims, T> claimsResolver) {

        Claims claims = Jwts.parser()

                .verifyWith(getSigningKey())

                .build()

                .parseSignedClaims(token)

                .getPayload();

        return claimsResolver.apply(claims);
    }


    // ==========================================
    // VALIDATE MAIN PLATFORM USER TOKEN
    // ==========================================

    public boolean isTokenValid(
            String token,
            User user) {

        String username = extractUsername(token);

        return username.equals(user.getEmail())

                && extractClaim(
                        token,
                        Claims::getExpiration
                ).after(new Date());
    }


    // ==========================================
    // VALIDATE DOMESTIC HELP USER TOKEN
    // ==========================================

    public boolean isDomesticTokenValid(
            String token,
            DomesticUser user) {

        String username = extractUsername(token);

        String module = extractClaim(
                token,
                claims -> claims.get(
                        "module",
                        String.class
                )
        );

        return username.equals(user.getEmail())

                && "DOMESTIC_HELP".equals(module)

                && extractClaim(
                        token,
                        Claims::getExpiration
                ).after(new Date());
    }

}
