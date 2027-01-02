
package com.isp.platform.security;

import com.isp.platform.entity.User;
import com.isp.platform.repository.UserRepository;
import com.isp.platform.domestichelp.entity.DomesticUser;
import com.isp.platform.domestichelp.repository.DomesticUserRepository;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;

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
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final DomesticUserRepository domesticUserRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository,
            DomesticUserRepository domesticUserRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.domesticUserRepository = domesticUserRepository;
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
            String email = jwtService.extractUsername(token);

            if (email != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                // Identify which module issued the token.
                String module = jwtService.extractClaim(
                        token,
                        claims -> claims.get("module", String.class)
                );

                if ("DOMESTIC_HELP".equals(module)) {

                    // Domestic Help authentication
                    DomesticUser domesticUser = domesticUserRepository
                            .findByEmail(email)
                            .orElse(null);

                    if (domesticUser != null
                            && (domesticUser.getRole()
                                == DomesticUser.DomesticRole.DOMESTIC_WORKER
                                || domesticUser.getRole()
                                == DomesticUser.DomesticRole.DOMESTIC_OWNER)
                            && domesticUser.getStatus()
                            == DomesticUser.AccountStatus.ACTIVE
                            && jwtService.isDomesticTokenValid(token, domesticUser)) {

                        setAuthentication(
                                email,
                                domesticUser.getRole().name()
                        );
                    }

                } else if (module == null) {

                    // Existing main platform authentication
                    User user = userRepository.findByEmail(email).orElse(null);

                    if (user != null && jwtService.isTokenValid(token, user)) {

                        setAuthentication(
                                email,
                                user.getRole().name()
                        );
                    }
                }
            }

        } catch (JwtException | IllegalArgumentException e) {
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }

    private void setAuthentication(String email, String role) {

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(
                                new SimpleGrantedAuthority("ROLE_" + role)
                        )
                );

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);
    }
}
