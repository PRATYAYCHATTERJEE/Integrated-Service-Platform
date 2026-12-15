
package com.isp.platform.service;

import com.isp.platform.entity.User;
import com.isp.platform.enums.UserRole;
import com.isp.platform.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Public User Registration
    public User register(User user) {

        if (user.getFullName() == null ||
                user.getFullName().isBlank()) {
            throw new RuntimeException("Full name is required!");
        }

        if (user.getEmail() == null ||
                user.getEmail().isBlank()) {
            throw new RuntimeException("Email is required!");
        }

        if (user.getPassword() == null ||
                user.getPassword().length() < 8) {
            throw new RuntimeException(
                    "Password must be at least 8 characters!");
        }

        if (user.getRole() == null) {
            throw new RuntimeException("User role is required!");
        }

        // Public registration is only for students.
        if (user.getRole() != UserRole.STUDENT) {
            throw new RuntimeException(
                    "Only students can register through this endpoint. " +
                    "Teachers must apply for approval.");
        }

        String email = user.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException(
                    "Email is already registered!");
        }

        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(user.getPassword()));

        user.setEnabled(true);

        return userRepository.save(user);
    }

    // User Login
    public User login(String email, String password) {

        User user = userRepository
                .findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password!"));

        if (!passwordEncoder.matches(
                password, user.getPassword())) {
            throw new RuntimeException(
                    "Invalid email or password!");
        }

        // Prevent disabled accounts from logging in.
        if (!user.isEnabled()) {
            throw new RuntimeException(
                    "Your account is not active. " +
                    "Please wait for administrator approval.");
        }

        return user;
    }
}
