
package com.isp.platform.repository;

import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.enums.TeacherApplicationStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeacherApplicationRepository
        extends JpaRepository<TeacherApplication, Long> {

    // Find an application using teacher email
    Optional<TeacherApplication> findByEmail(String email);

    // Check whether an application already exists
    boolean existsByEmail(String email);

    // Get applications by status
    List<TeacherApplication> findByStatus(
            TeacherApplicationStatus status
    );

    // Get all applications ordered by latest submission
    List<TeacherApplication> findAllByOrderByAppliedAtDesc();

    // Get approved teachers ordered by latest submission
    List<TeacherApplication> findByStatusOrderByAppliedAtDesc(
            TeacherApplicationStatus status
    );

}
