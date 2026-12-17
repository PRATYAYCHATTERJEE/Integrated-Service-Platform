
package com.isp.platform.controller;

import com.isp.platform.dto.AdmissionRequest;
import com.isp.platform.entity.Admission;
import com.isp.platform.service.AdmissionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/student/admissions")
@PreAuthorize("hasRole('STUDENT')")
public class AdmissionController {

    private final AdmissionService admissionService;

    public AdmissionController(AdmissionService admissionService) {
        this.admissionService = admissionService;
    }

    // Submit a new admission request
    @PostMapping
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
}
