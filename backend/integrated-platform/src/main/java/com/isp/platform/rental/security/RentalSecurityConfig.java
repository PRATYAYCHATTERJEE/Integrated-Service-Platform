
package com.isp.platform.rental.security;

import com.isp.platform.security.JwtAuthenticationFilter;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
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

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public RentalSecurityConfig(
            RentalJwtAuthenticationFilter rentalJwtAuthenticationFilter,
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.rentalJwtAuthenticationFilter = rentalJwtAuthenticationFilter;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // Prevent Rental filter from being registered globally.
    // It will run only inside the Rental security chain.
    @Bean
    public FilterRegistrationBean<RentalJwtAuthenticationFilter>
            rentalFilterRegistration() {

        FilterRegistrationBean<RentalJwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>();

        registration.setFilter(rentalJwtAuthenticationFilter);
        registration.setEnabled(false);

        return registration;
    }

    // Prevent the existing filter from running globally.
    // It remains active inside the original Student/Teacher chain.
    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter>
            existingJwtFilterRegistration() {

        FilterRegistrationBean<JwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>();

        registration.setFilter(jwtAuthenticationFilter);
        registration.setEnabled(false);

        return registration;
    }

    @Bean
    @Order(1)
    public SecurityFilterChain rentalSecurityFilterChain(
            HttpSecurity http) throws Exception {

        http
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

                .requestMatchers(
                    "/api/rental/provider/register",
                    "/api/rental/tenant/register",
                    "/api/rental/login"
                ).permitAll()

                .anyRequest().authenticated()
            )

            .addFilterBefore(
                rentalJwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
