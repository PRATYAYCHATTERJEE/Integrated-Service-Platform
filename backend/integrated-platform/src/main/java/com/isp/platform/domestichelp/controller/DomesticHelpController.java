
package com.isp.platform.domestichelp.controller;

import com.isp.platform.domestichelp.entity.DomesticUser;
import com.isp.platform.domestichelp.service.DomesticHelpService;
import com.isp.platform.security.JwtService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/domestic-help")
@CrossOrigin(
    origins = {
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    }
)
public class DomesticHelpController {

    private final DomesticHelpService domesticHelpService;
    private final JwtService jwtService;

    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public DomesticHelpController(
            DomesticHelpService domesticHelpService,
            JwtService jwtService) {

        this.domesticHelpService = domesticHelpService;
        this.jwtService = jwtService;
    }

    // ==========================================
    // DOMESTIC WORKER REGISTRATION
    // ==========================================

    @PostMapping(
        value = "/worker/register",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> registerWorker(

            @RequestParam("fullName")
            String fullName,

            @RequestParam("email")
            String email,

            @RequestParam("phone")
            String phone,

            @RequestParam("dateOfBirth")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dateOfBirth,

            @RequestParam("gender")
            String gender,

            @RequestParam("profilePhoto")
            MultipartFile profilePhoto,

            @RequestParam("experienceYears")
            Integer experienceYears,

            @RequestParam("availability")
            String availability,

            @RequestParam("primaryService")
            String primaryService,

            @RequestParam(value = "additionalSkills", required = false)
            String additionalSkills,

            @RequestParam("address")
            String address,

            @RequestParam("city")
            String city,

            @RequestParam("state")
            String state,

            @RequestParam("pincode")
            String pincode,

            @RequestParam("password")
            String password) {

        try {

            DomesticUser worker =
                    domesticHelpService.registerWorker(

                    fullName,
                    email,
                    phone,
                    dateOfBirth,
                    gender,
                    profilePhoto,
                    experienceYears,
                    availability,
                    primaryService,
                    additionalSkills,
                    address,
                    city,
                    state,
                    pincode,
                    password
            );

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put(
                    "message",
                    "Registration submitted successfully. Please wait for admin approval."
            );

            response.put("worker", createUserResponse(worker));

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );

        } catch (IllegalStateException e) {

            return errorResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    e.getMessage()
            );
        }
    }

    // ==========================================
    // DOMESTIC OWNER REGISTRATION
    // ==========================================

    @PostMapping(
        value = "/owner/register",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> registerOwner(
            @RequestParam("fullName") String fullName,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam("dateOfBirth")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateOfBirth,
            @RequestParam("gender") String gender,
            @RequestParam(value = "profilePhoto", required = false) MultipartFile profilePhoto,
            @RequestParam("householdType") String householdType,
            @RequestParam("preferredWorker") String preferredWorker,
            @RequestParam("workerTypes") String workerTypes,
            @RequestParam(value = "additionalRequirements", required = false) String additionalRequirements,
            @RequestParam("address") String address,
            @RequestParam("city") String city,
            @RequestParam("state") String state,
            @RequestParam("pincode") String pincode,
            @RequestParam("password") String password) {

        try {
            DomesticUser owner = domesticHelpService.registerOwner(
                    fullName, email, phone, dateOfBirth, gender, profilePhoto,
                    householdType, preferredWorker, workerTypes, additionalRequirements,
                    address, city, state, pincode, password);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Household Owner account created successfully. You can now sign in.");
            response.put("owner", createUserResponse(owner));

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            return errorResponse(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (IllegalStateException e) {
            return errorResponse(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    // ==========================================
    // DOMESTIC WORKER LOGIN
    // ==========================================

    @PostMapping("/worker/login")
    public ResponseEntity<?> workerLogin(
            @RequestBody Map<String, String> request) {

        try {

            DomesticUser worker =
                    domesticHelpService.authenticateWorker(
                            request.get("email"),
                            request.get("password")
                    );

            // Generate Domestic Help JWT token
            String token =
                    jwtService.generateDomesticToken(worker);

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put("message", "Login successful.");

            response.put("token", token);
            response.put("tokenType", "Bearer");

            response.put("worker", createUserResponse(worker));

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.UNAUTHORIZED,
                    e.getMessage()
            );

        } catch (IllegalStateException e) {

            return errorResponse(
                    HttpStatus.FORBIDDEN,
                    e.getMessage()
            );
        }
    }

    // ==========================================
    // DOMESTIC OWNER LOGIN
    // ==========================================

    @PostMapping("/owner/login")
    public ResponseEntity<?> ownerLogin(
            @RequestBody Map<String, String> request) {
        try {
            DomesticUser owner = domesticHelpService.authenticateOwner(
                    request.get("email"),
                    request.get("password")
            );

            String token = jwtService.generateDomesticToken(owner);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful.");
            response.put("token", token);
            response.put("tokenType", "Bearer");
            response.put("owner", createUserResponse(owner));

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return errorResponse(HttpStatus.UNAUTHORIZED, e.getMessage());
        } catch (IllegalStateException e) {
            return errorResponse(HttpStatus.FORBIDDEN, e.getMessage());
        }
    }

    // ==========================================
    // ADMIN - GET DOMESTIC WORKER APPLICATIONS
    // ==========================================

    @GetMapping("/admin/workers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getWorkerApplications() {

        java.util.List<Map<String, Object>> workers =
                domesticHelpService.getWorkerApplications()
                        .stream()
                        .map(this::createUserResponse)
                        .toList();

        return ResponseEntity.ok(workers);
    }

    // ==========================================
    // ==========================================
    // HOUSEHOLD OWNER - BROWSE APPROVED WORKERS
    // ==========================================

    @GetMapping("/workers/available")
    @PreAuthorize("hasRole('DOMESTIC_OWNER')")
    public ResponseEntity<?> getAvailableWorkers() {
        java.util.List<Map<String, Object>> workers =
                domesticHelpService.getAvailableWorkers().stream()
                        .map(worker -> {
                            Map<String, Object> data = new HashMap<>();
                            data.put("id", worker.getId());
                            data.put("fullName", worker.getFullName());
                            data.put("experienceYears", worker.getExperienceYears());
                            data.put("availability", worker.getAvailability());
                            data.put("primaryService", worker.getPrimaryService());
                            data.put("additionalSkills", worker.getAdditionalSkills());
                            data.put("city", worker.getCity());
                            data.put("state", worker.getState());
                            return data;
                        })
                        .toList();
        return ResponseEntity.ok(workers);
    }

    // ADMIN - REVIEW WORKER APPLICATION
    // ==========================================

    @PatchMapping("/admin/workers/{workerId}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> reviewWorkerApplication(

            @PathVariable("workerId")
            Long workerId,

            @RequestBody
            Map<String, String> request) {

        try {

            String decision = request.get("decision");
            String remarks = request.get("remarks");

            Map<String, Object> response =
                    domesticHelpService.reviewWorkerApplication(
                            workerId,
                            decision,
                            remarks
                    );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );

        } catch (IllegalStateException e) {

            return errorResponse(
                    HttpStatus.CONFLICT,
                    e.getMessage()
            );
        }
    }

    // ==========================================
    // SAFE USER RESPONSE
    // Never return password or password hash.
    // ==========================================

    private Map<String, Object> createUserResponse(
            DomesticUser user) {

        Map<String, Object> data = new HashMap<>();

        data.put("id", user.getId());
        data.put("fullName", user.getFullName());
        data.put("email", user.getEmail());
        data.put("phone", user.getPhone());

        data.put("dateOfBirth", user.getDateOfBirth());
        data.put("gender", user.getGender());

        data.put(
                "profilePhotoPath",
                user.getProfilePhotoPath()
        );

        data.put(
                "experienceYears",
                user.getExperienceYears()
        );

        data.put("availability", user.getAvailability());

        data.put("primaryService", user.getPrimaryService());

        data.put(
                "additionalSkills",
                user.getAdditionalSkills()
        );

        data.put("address", user.getAddress());
        data.put("city", user.getCity());
        data.put("state", user.getState());
        data.put("pincode", user.getPincode());

        data.put("householdType", user.getHouseholdType());
        data.put("preferredWorker", user.getPreferredWorker());
        data.put("workerTypes", user.getWorkerTypes());
        data.put("additionalRequirements", user.getAdditionalRequirements());

        data.put("role", user.getRole().name());
        data.put("status", user.getStatus().name());

        data.put("createdAt", user.getCreatedAt());

        return data;
    }

    // ==========================================
    // COMMON ERROR RESPONSE
    // ==========================================

    private ResponseEntity<Map<String, Object>> errorResponse(
            HttpStatus status,
            String message) {

        Map<String, Object> response = new HashMap<>();

        response.put("success", false);
        response.put("message", message);

        return ResponseEntity
                .status(status)
                .body(response);
    }
}
