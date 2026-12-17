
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

    public AdmissionService(
            AdmissionRepository admissionRepository,
            TeacherApplicationRepository teacherApplicationRepository,
            UserRepository userRepository,
            TeacherFeeService teacherFeeService) {

        this.admissionRepository = admissionRepository;
        this.teacherApplicationRepository = teacherApplicationRepository;
        this.userRepository = userRepository;
        this.teacherFeeService = teacherFeeService;
    }

    // ==========================================
    // STUDENT: SUBMIT ADMISSION REQUEST
    // ==========================================

    @Transactional
    public Admission submitAdmission(
            String studentEmail,
            AdmissionRequest request) {

        // 1. Find authenticated student
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Student account not found."
                ));

        if (student.getRole() != UserRole.STUDENT || !student.isEnabled()) {
            throw new IllegalStateException(
                    "Only active student accounts can submit admission requests."
            );
        }

        // 2. Find selected teacher
        TeacherApplication teacher =
                teacherApplicationRepository.findById(
                        request.getTeacherApplicationId()
                ).orElseThrow(() -> new IllegalArgumentException(
                        "Selected teacher was not found."
                ));

        // 3. Check teacher approval
        if (teacher.getStatus() != TeacherApplicationStatus.APPROVED) {
            throw new IllegalStateException(
                    "This teacher is not currently available for admission."
            );
        }

        // 4. Mandatory fee check
        // This check is performed on the backend for every request.
        if (!teacherFeeService.hasSavedFees(teacher.getEmail())) {
            throw new IllegalStateException(
                    "This teacher has not completed fee details and is currently unavailable for admission requests."
            );
        }

        // 5. Validate teaching mode
        String teachingMode = request.getTeachingMode()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!teachingMode.equals("ONLINE") &&
                !teachingMode.equals("OFFLINE")) {

            throw new IllegalArgumentException(
                    "Teaching mode must be ONLINE or OFFLINE."
            );
        }

        // 6. Prevent duplicate pending or approved requests
        boolean alreadyExists =
                admissionRepository
                        .existsByStudentIdAndTeacherApplicationIdAndStatusIn(
                                student.getId(),
                                teacher.getId(),
                                List.of(
                                        AdmissionStatus.PENDING,
                                        AdmissionStatus.APPROVED
                                )
                        );

        if (alreadyExists) {
            throw new IllegalStateException(
                    "You already have a pending or approved admission with this teacher."
            );
        }

        // 7. Create admission record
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

        // 1. Validate review decision
        if (newStatus != AdmissionStatus.APPROVED &&
                newStatus != AdmissionStatus.REJECTED) {

            throw new IllegalArgumentException(
                    "Admission can only be approved or rejected."
            );
        }

        // 2. Find admission
        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Admission request not found."
                ));

        // 3. Only pending requests can be reviewed
        if (admission.getStatus() != AdmissionStatus.PENDING) {
            throw new IllegalStateException(
                    "This admission request has already been reviewed."
            );
        }

        // 4. Update admission status
        admission.setStatus(newStatus);

        admission.setAdminRemarks(
                adminRemarks == null
                        ? null
                        : adminRemarks.trim()
        );

        admission.setReviewedAt(LocalDateTime.now());

        return admissionRepository.save(admission);
    }
}
