
package com.isp.platform.controller;

import com.isp.platform.dto.TeacherApplicationReviewRequest;
import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.service.TeacherApplicationService;

import jakarta.validation.Valid;

import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/admin/teacher-applications")
@PreAuthorize("hasRole('ADMIN')")
public class AdminTeacherApplicationController {

    private final TeacherApplicationService applicationService;

    private static final Path UPLOAD_DIRECTORY =
            Paths.get("uploads", "teacher-documents")
                    .toAbsolutePath().normalize();

    public AdminTeacherApplicationController(
            TeacherApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // Get all applications
    @GetMapping
    public ResponseEntity<List<TeacherApplication>> getAllApplications() {
        return ResponseEntity.ok(
                applicationService.getAllApplications()
        );
    }

    // Get application details
    @GetMapping("/{id}")
    public ResponseEntity<TeacherApplication> getApplicationById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                applicationService.getApplicationById(id)
        );
    }

    // View uploaded teacher document securely
    @GetMapping("/{id}/documents/{documentType}")
    public ResponseEntity<Resource> viewDocument(
            @PathVariable Long id,
            @PathVariable String documentType) throws IOException {

        TeacherApplication application =
                applicationService.getApplicationById(id);

        String storedPath;

        switch (documentType) {
            case "profilePhoto":
                storedPath = application.getProfilePhotoPath();
                break;

            case "educationCertificate":
                storedPath = application.getEducationCertificatePath();
                break;

            case "experienceCertificate":
                storedPath = application.getExperienceCertificatePath();
                break;

            case "identityDocument":
                storedPath = application.getIdentityDocumentPath();
                break;

            default:
                return ResponseEntity.badRequest().build();
        }

        if (storedPath == null || storedPath.isBlank()) {
            return ResponseEntity.notFound().build();
        }

        Path filePath = Paths.get(storedPath)
                .toAbsolutePath().normalize();

        // Prevent access outside the teacher documents directory
        if (!filePath.startsWith(UPLOAD_DIRECTORY)) {
            return ResponseEntity.notFound().build();
        }

        if (!Files.exists(filePath) ||
                !Files.isRegularFile(filePath)) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new FileSystemResource(filePath);

        String contentType = Files.probeContentType(filePath);

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;

        if (contentType != null) {
            try {
                mediaType = MediaType.parseMediaType(contentType);
            } catch (Exception ignored) {
                // Keep default content type
            }
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" +
                                filePath.getFileName().toString() + "\""
                )
                .body(resource);
    }

    // Approve or reject application
    @PatchMapping("/{id}/review")
    public ResponseEntity<TeacherApplication> reviewApplication(
            @PathVariable Long id,
            @Valid @RequestBody TeacherApplicationReviewRequest request) {

        TeacherApplication reviewedApplication =
                applicationService.reviewApplication(
                        id,
                        request.getStatus(),
                        request.getAdminRemarks()
                );

        return ResponseEntity.ok(reviewedApplication);
    }
}
