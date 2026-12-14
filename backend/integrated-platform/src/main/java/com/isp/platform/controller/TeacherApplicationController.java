
package com.isp.platform.controller;

import com.isp.platform.dto.TeacherApplicationRequest;
import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.service.TeacherApplicationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/teacher-applications")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class TeacherApplicationController {

    private final TeacherApplicationService applicationService;

    public TeacherApplicationController(
            TeacherApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // Submit teacher application
    @PostMapping("/apply")
    public ResponseEntity<?> submitApplication(
            @Valid @RequestBody TeacherApplicationRequest request) {

        TeacherApplication application = new TeacherApplication();

        application.setFullName(request.getFullName());
        application.setEmail(request.getEmail());
        application.setPhone(request.getPhone());
        application.setDateOfBirth(request.getDateOfBirth());
        application.setGender(request.getGender());
        application.setBio(request.getBio());

        application.setQualification(request.getQualification());
        application.setInstitution(request.getInstitution());
        application.setSpecialization(request.getSpecialization());
        application.setGraduationYear(request.getGraduationYear());

        application.setExperience(request.getExperience());
        application.setTeachingMode(request.getTeachingMode());
        application.setClasses(request.getClasses());
        application.setLanguages(request.getLanguages());
        application.setSubjects(request.getSubjects());

        application.setFullAddress(request.getFullAddress());
        application.setLatitude(request.getLatitude());
        application.setLongitude(request.getLongitude());

        application.setIdType(request.getIdType());

        TeacherApplication savedApplication =
                applicationService.submitApplication(application);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Teacher application submitted successfully.",
                        "applicationId", savedApplication.getId(),
                        "status", savedApplication.getStatus()
                )
        );
    }
}
