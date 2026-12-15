
package com.isp.platform.controller;

import com.isp.platform.dto.TeacherApplicationRequest;
import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.service.TeacherApplicationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;
import java.util.Set;

@RestController
@RequestMapping("/api/teacher-applications")
@CrossOrigin(origins = {
        "http://127.0.0.1:5500",
        "http://localhost:5500"
})
public class TeacherApplicationController {

    private final TeacherApplicationService applicationService;

    private static final Path UPLOAD_DIRECTORY =
            Paths.get("uploads", "teacher-documents");

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    public TeacherApplicationController(
            TeacherApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping(
        value = "/apply",
        consumes = "multipart/form-data"
    )
    public ResponseEntity<?> submitApplication(
            @Valid @ModelAttribute TeacherApplicationRequest request,
            @RequestParam(required = false) MultipartFile profilePhoto,
            @RequestParam(required = false) MultipartFile educationCertificate,
            @RequestParam(required = false) MultipartFile experienceCertificate,
            @RequestParam(required = false) MultipartFile identityDocument) {

        try {
            TeacherApplication application = new TeacherApplication();

            // Personal Information
            application.setFullName(request.getFullName());
            application.setEmail(request.getEmail());
            application.setPhone(request.getPhone());
            application.setDateOfBirth(request.getDateOfBirth());
            application.setGender(request.getGender());
            application.setBio(request.getBio());

            // Education Information
            application.setQualification(request.getQualification());
            application.setInstitution(request.getInstitution());
            application.setSpecialization(request.getSpecialization());
            application.setGraduationYear(request.getGraduationYear());

            // Teaching Information
            application.setExperience(request.getExperience());
            application.setTeachingMode(request.getTeachingMode());
            application.setClasses(request.getClasses());
            application.setLanguages(request.getLanguages());
            application.setSubjects(request.getSubjects());

            // Address and Location
            application.setFullAddress(request.getFullAddress());
            application.setLatitude(request.getLatitude());
            application.setLongitude(request.getLongitude());

            // Identity Information
            application.setIdType(request.getIdType());

            // Save uploaded documents
            application.setProfilePhotoPath(
                    saveFile(profilePhoto, true));

            application.setEducationCertificatePath(
                    saveFile(educationCertificate, false));

            application.setExperienceCertificatePath(
                    saveFile(experienceCertificate, false));

            application.setIdentityDocumentPath(
                    saveFile(identityDocument, false));

            // Submit application
            TeacherApplication savedApplication =
                    applicationService.submitApplication(
                            application,
                            request.getPassword(),
                            request.getConfirmPassword()
                    );

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    Map.of(
                            "message",
                            "Teacher application submitted successfully. Awaiting admin approval.",
                            "applicationId",
                            savedApplication.getId(),
                            "status",
                            savedApplication.getStatus()
                    )
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    Map.of("message", "Unable to save uploaded documents."));
        }
    }

    private String saveFile(
            MultipartFile file,
            boolean imageOnly) throws IOException {

        if (file == null || file.isEmpty()) {
            return null;
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Each document must be 5 MB or smaller.");
        }

        String contentType = file.getContentType();

        Set<String> allowedTypes = imageOnly
                ? Set.of("image/jpeg", "image/png")
                : Set.of(
                        "application/pdf",
                        "image/jpeg",
                        "image/png"
                );

        if (contentType == null || !allowedTypes.contains(contentType)) {
            throw new IllegalArgumentException(
                    imageOnly
                    ? "Profile photo must be JPG or PNG."
                    : "Documents must be PDF, JPG or PNG.");
        }

        Files.createDirectories(UPLOAD_DIRECTORY);

        String originalName = file.getOriginalFilename();
        String extension = "";

        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(
                    originalName.lastIndexOf(".")).toLowerCase();
        }

        String fileName = UUID.randomUUID() + extension;

        Path destination = UPLOAD_DIRECTORY.resolve(fileName).normalize();

        if (!destination.startsWith(UPLOAD_DIRECTORY.normalize())) {
            throw new IllegalArgumentException("Invalid file name.");
        }

        file.transferTo(destination);

        return UPLOAD_DIRECTORY.resolve(fileName)
                .toString()
                .replace("\\", "/");
    }
}
