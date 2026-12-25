
package com.isp.platform.rental.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class RentalSecurityConfig {

    private final RentalJwtAuthenticationFilter rentalJwtAuthenticationFilter;

    public RentalSecurityConfig(
            RentalJwtAuthenticationFilter rentalJwtAuthenticationFilter) {

        this.rentalJwtAuthenticationFilter = rentalJwtAuthenticationFilter;
    }

    @Bean
    @Order(1)
    public SecurityFilterChain rentalSecurityFilterChain(
            HttpSecurity http) throws Exception {

        http
            // This security chain handles ONLY Rental endpoints
            .securityMatcher("/api/rental/**")

            .cors(Customizer.withDefaults())

            .csrf(AbstractHttpConfigurer::disable)

            .formLogin(AbstractHttpConfigurer::disable)

            .httpBasic(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Public Rental endpoints
                .requestMatchers(
                    "/api/rental/provider/register",
                    "/api/rental/tenant/register",
                    "/api/rental/login"
                ).permitAll()

                // All other Rental endpoints require a valid Rental JWT
                .anyRequest().authenticated()
            )

            .addFilterBefore(
                rentalJwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
