
package com.isp.platform.service;

import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.enums.TeacherApplicationStatus;
import com.isp.platform.repository.TeacherApplicationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TeacherApplicationService {

    private final TeacherApplicationRepository applicationRepository;

    public TeacherApplicationService(
            TeacherApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    // Submit a new teacher application
    @Transactional
    public TeacherApplication submitApplication(
            TeacherApplication application) {

        if (applicationRepository.existsByEmail(application.getEmail())) {
            throw new IllegalArgumentException(
                    "An application already exists with this email."
            );
        }

        application.setStatus(TeacherApplicationStatus.PENDING);

        return applicationRepository.save(application);
    }

    // Get all teacher applications
    public List<TeacherApplication> getAllApplications() {
        return applicationRepository.findAllByOrderByAppliedAtDesc();
    }

    // Get applications by status
    public List<TeacherApplication> getApplicationsByStatus(
            TeacherApplicationStatus status) {

        return applicationRepository.findByStatus(status);
    }

    // Get a specific application
    public TeacherApplication getApplicationById(Long id) {

        return applicationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Teacher application not found with ID: " + id
                ));
    }

    // Approve or reject an application
    @Transactional
    public TeacherApplication reviewApplication(
            Long id,
            TeacherApplicationStatus newStatus,
            String adminRemarks) {

        if (newStatus != TeacherApplicationStatus.APPROVED &&
            newStatus != TeacherApplicationStatus.REJECTED) {

            throw new IllegalArgumentException(
                    "Invalid review status. Choose APPROVED or REJECTED."
            );
        }

        TeacherApplication application = getApplicationById(id);

        if (application.getStatus() != TeacherApplicationStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending applications can be reviewed."
            );
        }

        application.setStatus(newStatus);
        application.setAdminRemarks(adminRemarks);
        application.setReviewedAt(LocalDateTime.now());

        return applicationRepository.save(application);
    }
}
