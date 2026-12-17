
package com.isp.platform.controller;

import com.isp.platform.dto.TeacherDirectoryResponse;
import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.enums.TeacherApplicationStatus;
import com.isp.platform.repository.TeacherApplicationRepository;
import com.isp.platform.service.TeacherDirectoryService;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/public/teachers")
@CrossOrigin(origins = {
        "http://localhost:5500",
        "http://127.0.0.1:5500"
})
public class TeacherDirectoryController {

    private final TeacherDirectoryService teacherDirectoryService;
    private final TeacherApplicationRepository teacherApplicationRepository;

    public TeacherDirectoryController(
            TeacherDirectoryService teacherDirectoryService,
            TeacherApplicationRepository teacherApplicationRepository) {

        this.teacherDirectoryService = teacherDirectoryService;
        this.teacherApplicationRepository = teacherApplicationRepository;
    }

    // ==========================================
    // 1. GET ALL APPROVED TEACHERS / SEARCH
    // ==========================================

    @GetMapping
    public ResponseEntity<List<TeacherDirectoryResponse>> getTeachers(

            @RequestParam(required = false) String name,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String subject) {

        List<TeacherDirectoryResponse> teachers =
                teacherDirectoryService.getApprovedTeachers();

        // Search by teacher name
        if (name != null && !name.isBlank()) {

            String searchName = name.trim().toLowerCase(Locale.ROOT);

            teachers = teachers.stream()
                    .filter(teacher ->
                            teacher.getFullName() != null &&
                            teacher.getFullName()
                                    .trim()
                                    .toLowerCase(Locale.ROOT)
                                    .contains(searchName))
                    .toList();
        }

        // Search by dedicated city field
        if (city != null && !city.isBlank()) {

            String searchCity = city.trim().toLowerCase(Locale.ROOT);

            teachers = teachers.stream()
                    .filter(teacher ->
                            teacher.getCity() != null &&
                            teacher.getCity()
                                    .trim()
                                    .toLowerCase(Locale.ROOT)
                                    .contains(searchCity))
                    .toList();
        }

        // Search by any registered subject
        if (subject != null && !subject.isBlank()) {

            String searchSubject = subject.trim().toLowerCase(Locale.ROOT);

            teachers = teachers.stream()
                    .filter(teacher ->
                            teacher.getSubjects() != null &&
                            teacher.getSubjects().stream()
                                    .anyMatch(s ->
                                            s != null &&
                                            s.trim()
                                                    .toLowerCase(Locale.ROOT)
                                                    .contains(searchSubject)))
                    .toList();
        }

        return ResponseEntity.ok(teachers);
    }

    // ==========================================
    // 2. GET APPROVED TEACHER PROFILE PHOTO
    // ==========================================

    @GetMapping("/{id}/photo")
    public ResponseEntity<Resource> getTeacherPhoto(
            @PathVariable Long id) {

        TeacherApplication teacher = teacherApplicationRepository
                .findById(id)
                .orElse(null);

        // Only approved teachers can appear publicly
        if (teacher == null ||
                teacher.getStatus() != TeacherApplicationStatus.APPROVED) {

            return ResponseEntity.notFound().build();
        }

        String photoPath = teacher.getProfilePhotoPath();

        if (photoPath == null || photoPath.isBlank()) {
            return ResponseEntity.notFound().build();
        }

        try {

            Path uploadDirectory = Path.of(
                    "uploads", "teacher-documents"
            ).toAbsolutePath().normalize();

            Path filePath = Path.of(photoPath)
                    .toAbsolutePath()
                    .normalize();

            // Security: prevent access outside upload directory
            if (!filePath.startsWith(uploadDirectory) ||
                    !Files.isRegularFile(filePath)) {

                return ResponseEntity.notFound().build();
            }

            // Verify image file
            String contentType = Files.probeContentType(filePath);

            if (contentType == null ||
                    !contentType.startsWith("image/")) {

                return ResponseEntity
                        .status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                        .build();
            }

            Resource resource = new FileSystemResource(filePath);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(
                            HttpHeaders.CACHE_CONTROL,
                            "public, max-age=3600"
                    )
                    .body(resource);

        } catch (Exception exception) {

            return ResponseEntity.notFound().build();
        }
    }

}
