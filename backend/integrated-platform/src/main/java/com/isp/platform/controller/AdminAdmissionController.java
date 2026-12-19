
package com.isp.platform.controller;

import com.isp.platform.dto.AdmissionReviewRequest;
import com.isp.platform.entity.Admission;
import com.isp.platform.enums.AdmissionStatus;
import com.isp.platform.repository.AdmissionRepository;
import com.isp.platform.service.AdmissionService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/admissions")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAdmissionController {

    private final AdmissionRepository admissionRepository;
    private final AdmissionService admissionService;

    public AdminAdmissionController(
            AdmissionRepository admissionRepository,
            AdmissionService admissionService) {

        this.admissionRepository = admissionRepository;
        this.admissionService = admissionService;
    }

    // 1. Get all admission requests
    @GetMapping
    public ResponseEntity<List<Admission>> getAllAdmissions() {

        List<Admission> admissions =
                admissionRepository.findAll();

        return ResponseEntity.ok(admissions);
    }

    // 2. Get pending admission requests
    @GetMapping("/pending")
    public ResponseEntity<List<Admission>> getPendingAdmissions() {

        List<Admission> admissions =
                admissionRepository.findByStatusOrderByRequestedAtDesc(
                        AdmissionStatus.PENDING
                );

        return ResponseEntity.ok(admissions);
    }

    // 3. Get a particular admission request
    @GetMapping("/{id}")
    public ResponseEntity<Admission> getAdmissionById(
            @PathVariable Long id) {

        return admissionRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 4. Approve or reject an admission request
    @PatchMapping("/{id}/review")
    public ResponseEntity<?> reviewAdmission(
            @PathVariable Long id,
            @Valid @RequestBody AdmissionReviewRequest request) {

        Admission admission = admissionService.reviewAdmission(
                id,
                request.getStatus(),
                request.getAdminRemarks()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message", "Admission request reviewed successfully.",
                        "admissionId", admission.getId(),
                        "status", admission.getStatus()
                )
        );
    }
}
