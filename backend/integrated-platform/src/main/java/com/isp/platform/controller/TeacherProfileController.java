
package com.isp.platform.controller;

import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.repository.TeacherApplicationRepository;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/teacher")
@PreAuthorize("hasRole('TEACHER')")
public class TeacherProfileController {

    private final TeacherApplicationRepository applicationRepository;

    public TeacherProfileController(
            TeacherApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }


    // ========================================
    // 1. GET TEACHER PROFILE DETAILS
    // ========================================

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getTeacherProfile(
            Authentication authentication) {

        String email = authentication.getName();

        TeacherApplication application = applicationRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Teacher profile not found"));

        Map<String, Object> profile = new LinkedHashMap<>();

        // Personal Information
        profile.put("fullName", application.getFullName());
        profile.put("email", application.getEmail());
        profile.put("phone", application.getPhone());
        profile.put("dateOfBirth", application.getDateOfBirth());
        profile.put("gender", application.getGender());
        profile.put("bio", application.getBio());

        // Educational Information
        profile.put("qualification", application.getQualification());
        profile.put("institution", application.getInstitution());
        profile.put("specialization", application.getSpecialization());
        profile.put("graduationYear", application.getGraduationYear());

        // Professional Experience
        profile.put("experience", application.getExperience());

        // Teaching Information
        profile.put("teachingMode", application.getTeachingMode());
        profile.put("classes", application.getClasses());
        profile.put("languages", application.getLanguages());
        profile.put("subjects", application.getSubjects());

        // Location Information
        profile.put("fullAddress", application.getFullAddress());
        profile.put("latitude", application.getLatitude());
        profile.put("longitude", application.getLongitude());

        // Verification Information
        profile.put("idType", application.getIdType());
        profile.put("status", application.getStatus());

        return ResponseEntity.ok(profile);
    }


    // ========================================
    // 2. GET TEACHER PROFILE PHOTO
    // ========================================

    @GetMapping("/profile-photo")
    public ResponseEntity<Resource> getProfilePhoto(
            Authentication authentication) {

        String email = authentication.getName();

        TeacherApplication application = applicationRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Teacher profile not found"));

        String photoPath = application.getProfilePhotoPath();

        if (photoPath == null || photoPath.isBlank()) {
            return ResponseEntity.notFound().build();
        }

        try {

            Path uploadDirectory = Paths
                    .get("uploads", "teacher-documents")
                    .toAbsolutePath()
                    .normalize();

            Path filePath = Paths.get(photoPath)
                    .toAbsolutePath()
                    .normalize();

            if (!filePath.startsWith(uploadDirectory)
                    || !Files.exists(filePath)
                    || !Files.isRegularFile(filePath)) {

                return ResponseEntity.notFound().build();
            }

            Resource resource = new UrlResource(filePath.toUri());

            String contentType = Files.probeContentType(filePath);

            MediaType mediaType = contentType != null
                    ? MediaType.parseMediaType(contentType)
                    : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\""
                                    + filePath.getFileName() + "\""
                    )
                    .body(resource);

        } catch (Exception exception) {

            exception.printStackTrace();

            return ResponseEntity.notFound().build();
        }
    }
}
