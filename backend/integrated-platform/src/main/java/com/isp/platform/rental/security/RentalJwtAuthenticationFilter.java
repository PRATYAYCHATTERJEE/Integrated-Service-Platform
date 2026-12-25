
package com.isp.platform.rental.security;

import com.isp.platform.rental.entity.RentalUser;
import com.isp.platform.rental.repository.RentalRepository;
import com.isp.platform.rental.service.RentalJwtService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class RentalJwtAuthenticationFilter extends OncePerRequestFilter {

    private final RentalJwtService rentalJwtService;
    private final RentalRepository rentalRepository;

    public RentalJwtAuthenticationFilter(
            RentalJwtService rentalJwtService,
            RentalRepository rentalRepository) {

        this.rentalJwtService = rentalJwtService;
        this.rentalRepository = rentalRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {
            String email = rentalJwtService.extractUsername(token);

            if (email != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                RentalUser user = rentalRepository
                        .findByEmail(email)
                        .orElse(null);

                if (user != null &&
                        rentalJwtService.isTokenValid(token, user) &&
                        user.getStatus() == RentalUser.RentalAccountStatus.ACTIVE) {

                    var authentication =
                            new UsernamePasswordAuthenticationToken(
                                    email,
                                    null,
                                    List.of(new SimpleGrantedAuthority(
                                            "ROLE_" + user.getRole().name()
                                    ))
                            );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);
                }
            }

        } catch (io.jsonwebtoken.JwtException |
                 IllegalArgumentException e) {

            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}
