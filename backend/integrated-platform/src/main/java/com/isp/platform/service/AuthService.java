
package com.isp.platform.service;

import com.isp.platform.entity.User;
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

    // User Registration
    public User register(User user) {

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email is already registered!");
        }

        if (user.getFullName() == null || user.getFullName().isBlank()) {
            throw new RuntimeException("Full name is required!");
        }

        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new RuntimeException("Email is required!");
        }

        if (user.getPassword() == null || user.getPassword().length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters!");
        }

        if (user.getRole() == null ||
                !(user.getRole().equalsIgnoreCase("TEACHER")
                || user.getRole().equalsIgnoreCase("STUDENT"))) {
            throw new RuntimeException("Invalid user role!");
        }

        user.setEmail(user.getEmail().trim().toLowerCase());
        user.setRole(user.getRole().toUpperCase());

        // Encrypt password before saving
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

    // User Login
    public User login(String email, String password) {

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password!"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid email or password!");
        }

        return user;
    }
}
