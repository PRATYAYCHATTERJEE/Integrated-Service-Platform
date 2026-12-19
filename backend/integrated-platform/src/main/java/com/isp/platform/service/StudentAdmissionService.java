
package com.isp.platform.service;

import com.isp.platform.dto.ApprovedAdmissionResponse;
import com.isp.platform.entity.Admission;
import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.enums.AdmissionStatus;
import com.isp.platform.repository.AdmissionRepository;
import com.isp.platform.repository.TeacherApplicationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StudentAdmissionService {

    private final AdmissionRepository admissionRepository;
    private final TeacherApplicationRepository teacherApplicationRepository;

    public StudentAdmissionService(
            AdmissionRepository admissionRepository,
            TeacherApplicationRepository teacherApplicationRepository) {

        this.admissionRepository = admissionRepository;
        this.teacherApplicationRepository = teacherApplicationRepository;
    }

    // Get approved admissions with complete teacher profiles
    @Transactional(readOnly = true)
    public List<ApprovedAdmissionResponse> getApprovedAdmissions(Long studentId) {

        List<Admission> admissions =
                admissionRepository.findByStudentIdAndStatusOrderByReviewedAtDesc(
                        studentId,
                        AdmissionStatus.APPROVED
                );

        return admissions.stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Combine admission details and teacher profile
    private ApprovedAdmissionResponse convertToResponse(Admission admission) {

        TeacherApplication teacher =
                teacherApplicationRepository.findById(
                        admission.getTeacherApplicationId()
                ).orElseThrow(() ->
                        new IllegalStateException(
                                "Teacher profile not found for admission ID: "
                                        + admission.getId()
                        )
                );

        ApprovedAdmissionResponse response =
                new ApprovedAdmissionResponse();

        // Admission information
        response.setAdmissionId(admission.getId());
        response.setAdmissionStatus(admission.getStatus().name());
        response.setStudentClass(admission.getStudentClass());
        response.setSchoolName(admission.getSchoolName());
        response.setRequestedSubjects(admission.getSubjects());
        response.setRequestedTeachingMode(admission.getTeachingMode());
        response.setRequestedAt(admission.getRequestedAt());
        response.setApprovedAt(admission.getReviewedAt());
        response.setAdminRemarks(admission.getAdminRemarks());

        // Teacher identity and contact
        response.setTeacherId(teacher.getId());
        response.setTeacherName(teacher.getFullName());
        response.setTeacherEmail(teacher.getEmail());
        response.setTeacherPhone(teacher.getPhone());

        // Profile photo endpoint
        response.setProfilePhotoUrl(
                "/api/public/teachers/" + teacher.getId() + "/photo"
        );

        // Professional information
        response.setBio(teacher.getBio());
        response.setQualification(teacher.getQualification());
        response.setInstitution(teacher.getInstitution());
        response.setSpecialization(teacher.getSpecialization());
        response.setGraduationYear(teacher.getGraduationYear());
        response.setExperience(teacher.getExperience());

        // Teaching information
        response.setSubjects(
                ApprovedAdmissionResponse.splitValues(teacher.getSubjects())
        );

        response.setClasses(
                ApprovedAdmissionResponse.splitValues(teacher.getClasses())
        );

        response.setLanguages(
                ApprovedAdmissionResponse.splitValues(teacher.getLanguages())
        );

        response.setTeachingMode(teacher.getTeachingMode());

        // Location information
        response.setCity(teacher.getCity());
        response.setFullAddress(teacher.getFullAddress());
        response.setLatitude(teacher.getLatitude());
        response.setLongitude(teacher.getLongitude());

        return response;
    }
}
