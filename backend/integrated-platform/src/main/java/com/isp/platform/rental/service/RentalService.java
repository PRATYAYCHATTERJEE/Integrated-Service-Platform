
package com.isp.platform.rental.service;

import com.isp.platform.rental.entity.RentalUser;
import com.isp.platform.rental.repository.RentalRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RentalService {

    private final RentalRepository rentalRepository;
    private final PasswordEncoder passwordEncoder;

    public RentalService(
            RentalRepository rentalRepository,
            PasswordEncoder passwordEncoder) {

        this.rentalRepository = rentalRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // RENTAL PROVIDER REGISTRATION
    // ==========================================

    public RentalUser registerProvider(
            String fullName,
            String email,
            String phone,
            String password) {

        validateRegistration(fullName, email, phone, password);

        String normalizedEmail = email.trim().toLowerCase();

        if (rentalRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists."
            );
        }

        RentalUser user = new RentalUser();

        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPhone(phone.trim());
        user.setPassword(passwordEncoder.encode(password));

        user.setRole(RentalUser.RentalRole.RENTAL_PROVIDER);
        user.setStatus(RentalUser.RentalAccountStatus.PENDING);

        return rentalRepository.save(user);
    }

    // ==========================================
    // TENANT REGISTRATION
    // ==========================================

    public RentalUser registerTenant(
            String fullName,
            String email,
            String phone,
            String password) {

        validateRegistration(fullName, email, phone, password);

        String normalizedEmail = email.trim().toLowerCase();

        if (rentalRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists."
            );
        }

        RentalUser user = new RentalUser();

        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPhone(phone.trim());
        user.setPassword(passwordEncoder.encode(password));

        user.setRole(RentalUser.RentalRole.TENANT);
        user.setStatus(RentalUser.RentalAccountStatus.ACTIVE);

        return rentalRepository.save(user);
    }

    // ==========================================
    // RENTAL LOGIN AUTHENTICATION
    // ==========================================

    @Transactional(readOnly = true)
    public RentalUser authenticate(String email, String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException(
                    "Email and password are required."
            );
        }

        String normalizedEmail = email.trim().toLowerCase();

        RentalUser user = rentalRepository
                .findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password."
                ));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException(
                    "Invalid email or password."
            );
        }

        // Block providers awaiting approval
        if (user.getRole() == RentalUser.RentalRole.RENTAL_PROVIDER
                && user.getStatus()
                == RentalUser.RentalAccountStatus.PENDING) {

            throw new IllegalStateException(
                    "Your Rental Provider account is waiting for admin approval."
            );
        }

        // Block rejected accounts
        if (user.getStatus()
                == RentalUser.RentalAccountStatus.REJECTED) {

            throw new IllegalStateException(
                    "Your account registration has been rejected."
            );
        }

        // Only active accounts can log in
        if (user.getStatus()
                != RentalUser.RentalAccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "Your account is not active."
            );
        }

        return user;
    }

    // ==========================================
    // REGISTRATION VALIDATION
    // ==========================================

    private void validateRegistration(
            String fullName,
            String email,
            String phone,
            String password) {

        if (fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException(
                    "Full name is required."
            );
        }

        if (email == null || email.isBlank()
                || !email.trim().matches(
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {

            throw new IllegalArgumentException(
                    "Please enter a valid email address."
            );
        }

        if (phone == null
                || !phone.trim().matches("[6-9][0-9]{9}")) {

            throw new IllegalArgumentException(
                    "Please enter a valid 10-digit Indian mobile number."
            );
        }

        if (password == null
                || password.length() < 8
                || !password.matches(".*[A-Za-z].*")
                || !password.matches(".*[0-9].*")) {

            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters, including a letter and a number."
            );
        }
    }
}
