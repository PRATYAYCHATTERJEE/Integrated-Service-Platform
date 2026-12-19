
package com.isp.platform.controller;

import com.isp.platform.dto.AdmissionRequest;
import com.isp.platform.dto.ApprovedAdmissionResponse;
import com.isp.platform.entity.Admission;
import com.isp.platform.entity.User;
import com.isp.platform.enums.AdmissionStatus;
import com.isp.platform.repository.UserRepository;
import com.isp.platform.service.AdmissionService;
import com.isp.platform.service.StudentAdmissionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class AdmissionController {

    private final AdmissionService admissionService;
    private final StudentAdmissionService studentAdmissionService;
    private final UserRepository userRepository;

    public AdmissionController(
            AdmissionService admissionService,
            StudentAdmissionService studentAdmissionService,
            UserRepository userRepository) {

        this.admissionService = admissionService;
        this.studentAdmissionService = studentAdmissionService;
        this.userRepository = userRepository;
    }

    // ================= STUDENT ENDPOINTS =================

    // Submit a new admission request
    @PostMapping("/api/student/admissions")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> submitAdmission(
            @Valid @RequestBody AdmissionRequest request,
            Authentication authentication) {

        Admission admission = admissionService.submitAdmission(
                authentication.getName(),
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Admission request submitted successfully. Waiting for admin approval.",
                        "admissionId", admission.getId(),
                        "status", admission.getStatus()
                )
        );
    }

    // Get admin-approved admissions waiting for teacher confirmation
    @GetMapping("/api/student/admissions/approved")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ApprovedAdmissionResponse>> getApprovedAdmissions(
            Authentication authentication) {

        User student = userRepository.findByEmail(authentication.getName())
                .filter(User::isEnabled)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Active student account not found."
                        )
                );

        List<ApprovedAdmissionResponse> admissions =
                studentAdmissionService.getApprovedAdmissions(student.getId());

        return ResponseEntity.ok(admissions);
    }

    // ================= TEACHER ENDPOINTS =================

    // Get students whose admissions have been approved by admin
    @GetMapping("/api/teacher/admissions/pending")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<List<Admission>> getPendingStudents(
            Authentication authentication) {

        List<Admission> admissions =
                admissionService.getTeacherStudents(
                        authentication.getName(),
                        AdmissionStatus.APPROVED
                );

        return ResponseEntity.ok(admissions);
    }

    // Get students confirmed by the teacher
    @GetMapping("/api/teacher/admissions/active")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<List<Admission>> getActiveStudents(
            Authentication authentication) {

        List<Admission> admissions =
                admissionService.getTeacherStudents(
                        authentication.getName(),
                        AdmissionStatus.TEACHER_APPROVED
                );

        return ResponseEntity.ok(admissions);
    }

    // Teacher approves a student
    @PatchMapping("/api/teacher/admissions/{admissionId}/approve")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> approveStudent(
            @PathVariable Long admissionId,
            Authentication authentication) {

        Admission admission = admissionService.approveStudent(
                authentication.getName(),
                admissionId
        );

        return ResponseEntity.ok(
                Map.of(
                        "message", "Student approved successfully.",
                        "admissionId", admission.getId(),
                        "status", admission.getStatus()
                )
        );
    }
}
