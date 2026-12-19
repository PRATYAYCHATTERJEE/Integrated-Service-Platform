
package com.isp.platform.service;

import com.isp.platform.dto.AdmissionRequest;
import com.isp.platform.entity.Admission;
import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.entity.User;
import com.isp.platform.enums.AdmissionStatus;
import com.isp.platform.enums.TeacherApplicationStatus;
import com.isp.platform.enums.UserRole;
import com.isp.platform.repository.AdmissionRepository;
import com.isp.platform.repository.TeacherApplicationRepository;
import com.isp.platform.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final TeacherApplicationRepository teacherApplicationRepository;
    private final UserRepository userRepository;
    private final TeacherFeeService teacherFeeService;
    private final NotificationService notificationService;

    public AdmissionService(
            AdmissionRepository admissionRepository,
            TeacherApplicationRepository teacherApplicationRepository,
            UserRepository userRepository,
            TeacherFeeService teacherFeeService,
            NotificationService notificationService) {

        this.admissionRepository = admissionRepository;
        this.teacherApplicationRepository = teacherApplicationRepository;
        this.userRepository = userRepository;
        this.teacherFeeService = teacherFeeService;
        this.notificationService = notificationService;
    }

    // ==========================================
    // STUDENT: SUBMIT ADMISSION REQUEST
    // ==========================================

    @Transactional
    public Admission submitAdmission(
            String studentEmail,
            AdmissionRequest request) {

        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Student account not found."
                ));

        if (student.getRole() != UserRole.STUDENT || !student.isEnabled()) {
            throw new IllegalStateException(
                    "Only active student accounts can submit admission requests."
            );
        }

        TeacherApplication teacher =
                teacherApplicationRepository.findById(
                        request.getTeacherApplicationId()
                ).orElseThrow(() -> new IllegalArgumentException(
                        "Selected teacher was not found."
                ));

        if (teacher.getStatus() != TeacherApplicationStatus.APPROVED) {
            throw new IllegalStateException(
                    "This teacher is not currently available for admission."
            );
        }

        // Teacher must have saved fee details.
        if (!teacherFeeService.hasSavedFees(teacher.getEmail())) {
            throw new IllegalStateException(
                    "This teacher has not completed fee details."
            );
        }

        String teachingMode = request.getTeachingMode()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!teachingMode.equals("ONLINE") &&
                !teachingMode.equals("OFFLINE")) {
            throw new IllegalArgumentException(
                    "Teaching mode must be ONLINE or OFFLINE."
            );
        }

        // Prevent duplicate active admission requests.
        boolean alreadyExists =
                admissionRepository
                        .existsByStudentIdAndTeacherApplicationIdAndStatusIn(
                                student.getId(),
                                teacher.getId(),
                                List.of(
                                        AdmissionStatus.PENDING,
                                        AdmissionStatus.APPROVED,
                                        AdmissionStatus.TEACHER_APPROVED
                                )
                        );

        if (alreadyExists) {
            throw new IllegalStateException(
                    "You already have an admission with this teacher."
            );
        }

        Admission admission = new Admission();

        admission.setStudentId(student.getId());
        admission.setStudentName(student.getFullName());
        admission.setStudentEmail(student.getEmail());

        admission.setStudentClass(request.getStudentClass().trim());

        admission.setSchoolName(
                request.getSchoolName() == null
                        ? null
                        : request.getSchoolName().trim()
        );

        admission.setStudentAddress(request.getStudentAddress().trim());
        admission.setStudentPhone(request.getStudentPhone().trim());
        admission.setGuardianName(request.getGuardianName().trim());
        admission.setGuardianPhone(request.getGuardianPhone().trim());
        admission.setSubjects(request.getSubjects().trim());
        admission.setTeachingMode(teachingMode);

        admission.setAdditionalMessage(
                request.getAdditionalMessage() == null
                        ? null
                        : request.getAdditionalMessage().trim()
        );

        admission.setTeacherApplicationId(teacher.getId());
        admission.setTeacherName(teacher.getFullName());
        admission.setStatus(AdmissionStatus.PENDING);

        return admissionRepository.save(admission);
    }

    // ==========================================
    // ADMIN: APPROVE OR REJECT ADMISSION
    // ==========================================

    @Transactional
    public Admission reviewAdmission(
            Long admissionId,
            AdmissionStatus newStatus,
            String adminRemarks) {

        if (newStatus != AdmissionStatus.APPROVED &&
                newStatus != AdmissionStatus.REJECTED) {
            throw new IllegalArgumentException(
                    "Admission can only be approved or rejected."
            );
        }

        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Admission request not found."
                ));

        if (admission.getStatus() != AdmissionStatus.PENDING) {
            throw new IllegalStateException(
                    "This admission request has already been reviewed."
            );
        }

        admission.setStatus(newStatus);

        admission.setAdminRemarks(
                adminRemarks == null
                        ? null
                        : adminRemarks.trim()
        );

        admission.setReviewedAt(LocalDateTime.now());

        Admission savedAdmission = admissionRepository.save(admission);

        if (newStatus == AdmissionStatus.APPROVED) {
            notificationService.notifyAdmissionApproved(savedAdmission);
        }

        return savedAdmission;
    }

    // ==========================================
    // TEACHER: VIEW STUDENTS BY STATUS
    // ==========================================

    public List<Admission> getTeacherStudents(
            String teacherEmail,
            AdmissionStatus status) {

        TeacherApplication teacher =
                teacherApplicationRepository.findByEmail(teacherEmail)
                        .orElseThrow(() -> new IllegalArgumentException(
                                "Teacher profile not found."
                        ));

        if (teacher.getStatus() != TeacherApplicationStatus.APPROVED) {
            throw new IllegalStateException(
                    "Teacher account is not approved."
            );
        }

        if (status != AdmissionStatus.APPROVED &&
                status != AdmissionStatus.TEACHER_APPROVED) {
            throw new IllegalArgumentException(
                    "Invalid student status."
            );
        }

        return admissionRepository
                .findByTeacherApplicationIdAndStatusOrderByRequestedAtDesc(
                        teacher.getId(),
                        status
                );
    }

    // ==========================================
    // TEACHER: APPROVE STUDENT
    // ==========================================

    @Transactional
    public Admission approveStudent(
            String teacherEmail,
            Long admissionId) {

        TeacherApplication teacher =
                teacherApplicationRepository.findByEmail(teacherEmail)
                        .orElseThrow(() -> new IllegalArgumentException(
                                "Teacher profile not found."
                        ));

        // Only approved teachers can approve students.
        if (teacher.getStatus() != TeacherApplicationStatus.APPROVED) {
            throw new IllegalStateException(
                    "Only approved teachers can accept students."
            );
        }

        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Admission not found."
                ));

        // Verify that this admission belongs to the authenticated teacher.
        if (!admission.getTeacherApplicationId().equals(teacher.getId())) {
            throw new IllegalStateException(
                    "You are not authorized to approve this student."
            );
        }

        // Only admin-approved admissions can be accepted.
        if (admission.getStatus() != AdmissionStatus.APPROVED) {
            throw new IllegalStateException(
                    "Only admin-approved admissions can be accepted."
            );
        }

        admission.setStatus(AdmissionStatus.TEACHER_APPROVED);
        admission.setReviewedAt(LocalDateTime.now());

        Admission savedAdmission = admissionRepository.save(admission);

        // Send notification to the student.
        notificationService.notifyStudentTeacherApproved(savedAdmission);

        return savedAdmission;
    }
}
