
package com.isp.platform.service;

import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.entity.User;
import com.isp.platform.enums.TeacherApplicationStatus;
import com.isp.platform.enums.UserRole;
import com.isp.platform.repository.TeacherApplicationRepository;
import com.isp.platform.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TeacherApplicationService {

    private final TeacherApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public TeacherApplicationService(
            TeacherApplicationRepository applicationRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Submit teacher application and create disabled account
    @Transactional
    public TeacherApplication submitApplication(
            TeacherApplication application,
            String password,
            String confirmPassword) {

        if (!password.equals(confirmPassword)) {
            throw new IllegalArgumentException(
                    "Passwords do not match."
            );
        }

        if (password.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters."
            );
        }

        String email = application.getEmail()
                .trim()
                .toLowerCase();

        if (userRepository.existsByEmail(email) ||
                applicationRepository.existsByEmail(email)) {

            throw new IllegalArgumentException(
                    "An account or application already exists with this email."
            );
        }

        // Create teacher user account
        User teacher = new User();

        teacher.setFullName(application.getFullName());
        teacher.setEmail(email);
        teacher.setPassword(passwordEncoder.encode(password));
        teacher.setRole(UserRole.TEACHER);
        teacher.setEnabled(false);

        userRepository.save(teacher);

        // Create teacher application
        application.setEmail(email);

        // Save city separately from full residential address
        if (application.getCity() != null) {
            application.setCity(application.getCity().trim());
        }

        application.setStatus(TeacherApplicationStatus.PENDING);

        return applicationRepository.save(application);
    }

    // Get all teacher applications
    public List<TeacherApplication> getAllApplications() {

        return applicationRepository
                .findAllByOrderByAppliedAtDesc();
    }

    // Get applications by status
    public List<TeacherApplication> getApplicationsByStatus(
            TeacherApplicationStatus status) {

        return applicationRepository.findByStatus(status);
    }

    // Get application by ID
    public TeacherApplication getApplicationById(Long id) {

        return applicationRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Teacher application not found with ID: " + id
                        )
                );
    }

    // Approve or reject application
    @Transactional
    public TeacherApplication reviewApplication(
            Long id,
            TeacherApplicationStatus newStatus,
            String adminRemarks) {

        if (newStatus != TeacherApplicationStatus.APPROVED &&
                newStatus != TeacherApplicationStatus.REJECTED) {

            throw new IllegalArgumentException(
                    "Invalid review status."
            );
        }

        TeacherApplication application = getApplicationById(id);

        if (application.getStatus() != TeacherApplicationStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending applications can be reviewed."
            );
        }

        User teacher = userRepository
                .findByEmail(application.getEmail())
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Associated teacher account not found."
                        )
                );

        if (teacher.getRole() != UserRole.TEACHER) {
            throw new IllegalStateException(
                    "Associated account is not a teacher account."
            );
        }

        if (newStatus == TeacherApplicationStatus.APPROVED) {
            teacher.setEnabled(true);
        } else {
            teacher.setEnabled(false);
        }

        userRepository.save(teacher);

        application.setStatus(newStatus);
        application.setAdminRemarks(adminRemarks);
        application.setReviewedAt(LocalDateTime.now());

        return applicationRepository.save(application);
    }
}
