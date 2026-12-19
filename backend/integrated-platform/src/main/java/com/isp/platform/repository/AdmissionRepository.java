
package com.isp.platform.repository;

import com.isp.platform.entity.Admission;
import com.isp.platform.enums.AdmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdmissionRepository extends JpaRepository<Admission, Long> {

    // Find all admission requests submitted by a student
    List<Admission> findByStudentIdOrderByRequestedAtDesc(Long studentId);

    // Find admissions belonging to a student by status
    List<Admission> findByStudentIdAndStatusOrderByReviewedAtDesc(
            Long studentId,
            AdmissionStatus status
    );

    // Find all requests for a particular teacher
    List<Admission> findByTeacherApplicationIdOrderByRequestedAtDesc(
            Long teacherApplicationId
    );

    // Find teacher's students by admission status
    List<Admission> findByTeacherApplicationIdAndStatusOrderByRequestedAtDesc(
            Long teacherApplicationId,
            AdmissionStatus status
    );

    // Find requests by status
    List<Admission> findByStatusOrderByRequestedAtDesc(
            AdmissionStatus status
    );

    // Check for an existing pending or approved admission
    boolean existsByStudentIdAndTeacherApplicationIdAndStatusIn(
            Long studentId,
            Long teacherApplicationId,
            List<AdmissionStatus> statuses
    );
}
