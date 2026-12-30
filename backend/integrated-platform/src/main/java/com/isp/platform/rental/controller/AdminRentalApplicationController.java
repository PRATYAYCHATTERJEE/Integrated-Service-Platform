
package com.isp.platform.rental.controller;

import com.isp.platform.rental.entity.RentalApplication;
import com.isp.platform.rental.entity.RentalProperty;
import com.isp.platform.rental.entity.RentalUser;
import com.isp.platform.rental.repository.RentalApplicationRepository;
import com.isp.platform.rental.repository.RentalPropertyRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/rental-applications")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = {
        "http://localhost:5500",
        "http://127.0.0.1:5500"
})
public class AdminRentalApplicationController {

    private final RentalPropertyRepository propertyRepository;
    private final RentalApplicationRepository rentalApplicationRepository;

    @Value("${rental.upload.directory:uploads/rental}")
    private String uploadDirectory;

    public AdminRentalApplicationController(
            RentalPropertyRepository propertyRepository,
            RentalApplicationRepository rentalApplicationRepository) {

        this.propertyRepository = propertyRepository;
        this.rentalApplicationRepository = rentalApplicationRepository;
    }

    // =====================================================
    // ROOM APPROVAL - GET ALL TENANT APPLICATIONS
    // =====================================================

    @GetMapping("/rooms")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getAllRoomApplications() {

        List<RentalApplication> applications =
                rentalApplicationRepository.findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "submittedAt"
                        )
                );

        List<Map<String, Object>> response = new ArrayList<>();

        for (RentalApplication application : applications) {

            RentalProperty property = application.getProperty();

            Map<String, Object> item = new LinkedHashMap<>();

            item.put("id", application.getId());

            // Tenant information
            item.put("tenantName", application.getApplicantName());
            item.put("tenantEmail", application.getApplicantEmail());
            item.put("tenantPhone", application.getApplicantPhone());
            item.put("tenantType", application.getTenantType());
            item.put("tenantAddress", application.getApplicantAddress());

            // Property information
            item.put("propertyId", property.getId());
            item.put("propertyName", property.getPropertyName());
            item.put("propertyType", property.getPropertyType());
            item.put("propertyCity", property.getPropertyCity());
            item.put("propertyState", property.getPropertyState());

            // Application information
            item.put("status", application.getStatus().name());
            item.put("submittedAt", application.getSubmittedAt());
            item.put("reviewedAt", application.getReviewedAt());
            item.put("adminRemarks", application.getAdminRemarks());

            response.add(item);
        }

        return ResponseEntity.ok(response);
    }

    
// =====================================================
// ROOM APPROVAL - GET COMPLETE TENANT APPLICATION DETAILS
// =====================================================

@GetMapping("/rooms/{id}")
@Transactional(readOnly = true)
public ResponseEntity<?> getRoomApplicationDetails(
        @PathVariable Long id) {

    RentalApplication application =
            rentalApplicationRepository.findById(id)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Room application not found."
                            )
                    );

    RentalProperty property = application.getProperty();

    Map<String, Object> details = new LinkedHashMap<>();

    // Tenant registered details (application snapshot)
    details.put("id", application.getId());
    details.put("tenantName", application.getApplicantName());
    details.put("tenantEmail", application.getApplicantEmail());
    details.put("tenantPhone", application.getApplicantPhone());
    details.put("tenantType", application.getTenantType());
    details.put("tenantAddress", application.getApplicantAddress());

    // Property details
    details.put("propertyId", property.getId());
    details.put("propertyName", property.getPropertyName());
    details.put("propertyType", property.getPropertyType());
    details.put("propertyCity", property.getPropertyCity());
    details.put("propertyState", property.getPropertyState());
    details.put("bedrooms", property.getBedrooms());

    // Application details
    details.put("status", application.getStatus().name());
    details.put("submittedAt", application.getSubmittedAt());
    details.put("reviewedAt", application.getReviewedAt());
    details.put("adminRemarks", application.getAdminRemarks());

    // Secure document preview URLs
    details.put(
            "profilePhotoUrl",
            "/api/admin/rental-applications/rooms/"
                    + id + "/files/profile-photo"
    );

    details.put(
            "identityDocumentUrl",
            "/api/admin/rental-applications/rooms/"
                    + id + "/files/identity-document"
    );

    return ResponseEntity.ok(details);
}


// =====================================================
// ROOM APPROVAL - SECURE TENANT DOCUMENT PREVIEW
// =====================================================

@GetMapping("/rooms/{id}/files/{fileType}")
@Transactional(readOnly = true)
public ResponseEntity<Resource> viewTenantApplicationFile(
        @PathVariable Long id,
        @PathVariable String fileType) throws IOException {

    RentalApplication application =
            rentalApplicationRepository.findById(id)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Room application not found."
                            )
                    );

    String storedPath = switch (fileType) {

        case "profile-photo" ->
                application.getProfilePhotoPath();

        case "identity-document" ->
                application.getIdentityDocumentPath();

        default ->
                throw new IllegalArgumentException(
                        "Invalid tenant document type."
                );
    };

    if (storedPath == null || storedPath.isBlank()) {
        return ResponseEntity.notFound().build();
    }

    Path uploadRoot = Paths.get(uploadDirectory)
            .toAbsolutePath()
            .normalize();

    Path filePath = Paths.get(storedPath)
            .toAbsolutePath()
            .normalize();

    // Prevent access outside the rental upload directory
    if (!filePath.startsWith(uploadRoot)
            || !Files.isRegularFile(filePath)) {

        return ResponseEntity.notFound().build();
    }

    Resource resource = new FileSystemResource(filePath);

    String contentType = Files.probeContentType(filePath);

    MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;

    if (contentType != null
            && (
            contentType.equalsIgnoreCase("image/jpeg")
            || contentType.equalsIgnoreCase("image/png")
            || contentType.equalsIgnoreCase("image/webp")
            )) {

        mediaType = MediaType.parseMediaType(contentType);
    }

    return ResponseEntity.ok()
            .contentType(mediaType)
            .header(HttpHeaders.CACHE_CONTROL, "no-store")
            .body(resource);
}

// =====================================================
// ROOM APPROVAL - APPROVE OR REJECT TENANT APPLICATION
// =====================================================


@PatchMapping("/rooms/{id}/review")
@Transactional
public ResponseEntity<?> reviewRoomApplication(
        @PathVariable Long id,
        @RequestBody ReviewRequest request) {

    RentalApplication application =
            rentalApplicationRepository.findById(id)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Room application not found."
                            )
                    );

    // Only pending applications can be reviewed by admin
    if (application.getStatus()
            != RentalApplication.ApplicationStatus.PENDING) {

        return ResponseEntity.badRequest().body(
                Map.of(
                        "success", false,
                        "message",
                        "This room application has already been reviewed."
                )
        );
    }

    if (request == null || request.getDecision() == null) {
        return ResponseEntity.badRequest().body(
                Map.of(
                        "success", false,
                        "message", "Please provide a review decision."
                )
        );
    }

    String decision =
            request.getDecision().trim().toUpperCase();

    if (!decision.equals("APPROVE")
            && !decision.equals("REJECT")) {

        return ResponseEntity.badRequest().body(
                Map.of(
                        "success", false,
                        "message", "Invalid review decision."
                )
        );
    }

    if (decision.equals("REJECT")
            && (request.getRemarks() == null
            || request.getRemarks().isBlank())) {

        return ResponseEntity.badRequest().body(
                Map.of(
                        "success", false,
                        "message", "Please provide a rejection reason."
                )
        );
    }

    if (decision.equals("APPROVE")) {

        // Admin approval is not the final room approval
        application.setStatus(
                RentalApplication.ApplicationStatus.PENDING_PROVIDER
        );

    } else {

        application.setStatus(
                RentalApplication.ApplicationStatus.REJECTED
        );
    }

    application.setAdminRemarks(
            request.getRemarks() == null
                    ? ""
                    : request.getRemarks().trim()
    );

    application.setReviewedAt(LocalDateTime.now());

    rentalApplicationRepository.save(application);

    return ResponseEntity.ok(
            Map.of(
                    "success", true,
                    "message",
                    decision.equals("APPROVE")
                            ? "Tenant application approved by admin and forwarded for rental provider review."
                            : "Tenant application rejected by admin.",
                    "status", application.getStatus().name()
            )
    );
}



    // =====================================================
    // 1. GET ALL RENTAL APPLICATIONS
    // =====================================================

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getAllApplications() {

        List<RentalProperty> properties =
                propertyRepository.findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "createdAt"
                        )
                );

        List<Map<String, Object>> response = new ArrayList<>();

        for (RentalProperty property : properties) {

            Map<String, Object> item = new LinkedHashMap<>();

            RentalUser provider = property.getProvider();

            item.put("id", property.getId());

            // Provider information
            item.put("providerId", provider.getId());
            item.put("providerName", provider.getFullName());
            item.put("providerEmail", provider.getEmail());
            item.put("providerPhone", provider.getPhone());
            item.put("providerStatus", provider.getStatus().name());

            // Owner information
            item.put("ownerIdentity", property.getOwnerIdentity());
            item.put("ownerAddress", property.getOwnerAddress());
            item.put("alternatePhone", property.getAlternatePhone());

            // Property information
            item.put("propertyName", property.getPropertyName());
            item.put("propertyType", property.getPropertyType());
            item.put("bedrooms", property.getBedrooms());
            item.put("bathrooms", property.getBathrooms());
            item.put("availability", property.getAvailability());
            item.put("preferredTenant", property.getPreferredTenant());
            item.put(
                    "propertyDescription",
                    property.getPropertyDescription()
            );
            item.put("amenities", property.getAmenities());

            // Property address
            item.put("propertyAddress", property.getPropertyAddress());
            item.put("propertyCity", property.getPropertyCity());
            item.put("propertyState", property.getPropertyState());
            item.put("propertyPincode", property.getPropertyPincode());

            // Approval information
            item.put("status", property.getStatus().name());
            item.put("adminRemarks", property.getAdminRemarks());
            item.put("createdAt", property.getCreatedAt());
            item.put("reviewedAt", property.getReviewedAt());

            response.add(item);
        }

        return ResponseEntity.ok(response);
    }

    // =====================================================
    // 2. GET COMPLETE APPLICATION DETAILS
    // =====================================================

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getApplicationDetails(
            @PathVariable Long id) {

        RentalProperty property = propertyRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Rental application not found."
                        )
                );

        RentalUser provider = property.getProvider();

        Map<String, Object> item = new LinkedHashMap<>();

        item.put("id", property.getId());

        // Provider details
        item.put("providerId", provider.getId());
        item.put("providerName", provider.getFullName());
        item.put("providerEmail", provider.getEmail());
        item.put("providerPhone", provider.getPhone());
        item.put("providerStatus", provider.getStatus().name());

        // Owner details
        item.put("ownerIdentity", property.getOwnerIdentity());
        item.put("ownerAddress", property.getOwnerAddress());
        item.put("alternatePhone", property.getAlternatePhone());

        // Property details
        item.put("propertyName", property.getPropertyName());
        item.put("propertyType", property.getPropertyType());
        item.put("bedrooms", property.getBedrooms());
        item.put("bathrooms", property.getBathrooms());
        item.put("availability", property.getAvailability());
        item.put("preferredTenant", property.getPreferredTenant());

        item.put(
                "propertyDescription",
                property.getPropertyDescription()
        );

        item.put("amenities", property.getAmenities());

        // Address
        item.put("propertyAddress", property.getPropertyAddress());
        item.put("propertyCity", property.getPropertyCity());
        item.put("propertyState", property.getPropertyState());
        item.put("propertyPincode", property.getPropertyPincode());

        // Application status
        item.put("status", property.getStatus().name());
        item.put("adminRemarks", property.getAdminRemarks());
        item.put("createdAt", property.getCreatedAt());
        item.put("reviewedAt", property.getReviewedAt());

        // Secure file URLs
        item.put(
                "identityDocumentUrl",
                "/api/admin/rental-applications/" + id + "/files/identity"
        );

        item.put(
                "ownerPhotoUrl",
                "/api/admin/rental-applications/" + id + "/files/owner-photo"
        );

        item.put(
                "frontPhotoUrl",
                "/api/admin/rental-applications/" + id + "/files/front"
        );

        item.put(
                "interiorPhoto1Url",
                "/api/admin/rental-applications/" + id + "/files/interior-1"
        );

        item.put(
                "interiorPhoto2Url",
                "/api/admin/rental-applications/" + id + "/files/interior-2"
        );

        return ResponseEntity.ok(item);
    }

    // =====================================================
    // 3. SECURE DOCUMENT AND PHOTO PREVIEW
    // =====================================================

    @GetMapping("/{id}/files/{fileType}")
    @Transactional(readOnly = true)
    public ResponseEntity<Resource> viewApplicationFile(
            @PathVariable Long id,
            @PathVariable String fileType) throws IOException {

        RentalProperty property = propertyRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Rental application not found."
                        )
                );

        String storedPath = switch (fileType) {

            case "identity" ->
                    property.getIdentityDocumentPath();

            case "owner-photo" ->
                    property.getOwnerPhotoPath();

            case "front" ->
                    property.getFrontPhotoPath();

            case "interior-1" ->
                    property.getInteriorPhoto1Path();

            case "interior-2" ->
                    property.getInteriorPhoto2Path();

            default ->
                    throw new IllegalArgumentException(
                            "Invalid file type."
                    );
        };

        if (storedPath == null || storedPath.isBlank()) {
            return ResponseEntity.notFound().build();
        }

        Path uploadRoot = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Path filePath = Paths.get(storedPath)
                .toAbsolutePath()
                .normalize();

        // Prevent access outside the rental upload directory
        if (!filePath.startsWith(uploadRoot)
                || !Files.isRegularFile(filePath)) {

            return ResponseEntity.notFound().build();
        }

        Resource resource = new FileSystemResource(filePath);

        String contentType = Files.probeContentType(filePath);

        MediaType mediaType =
                MediaType.APPLICATION_OCTET_STREAM;

        if (contentType != null
                && (
                contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png")
                || contentType.equalsIgnoreCase("image/webp")
                )) {

            mediaType = MediaType.parseMediaType(contentType);
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(resource);
    }

    // =====================================================
    // 4. APPROVE OR REJECT RENTAL APPLICATION
    // =====================================================

    @PatchMapping("/{id}/review")
    @Transactional
    public ResponseEntity<?> reviewApplication(
            @PathVariable Long id,
            @RequestBody ReviewRequest request) {

        RentalProperty property = propertyRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Rental application not found."
                        )
                );

        // Do not allow reviewing an already-reviewed application
        if (property.getStatus()
                != RentalProperty.PropertyStatus.PENDING) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "success", false,
                            "message",
                            "This application has already been reviewed."
                    )
            );
        }

        if (request == null || request.getDecision() == null) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "success", false,
                            "message",
                            "Please provide an approval decision."
                    )
            );
        }

        String decision =
                request.getDecision().trim().toUpperCase();

        if (!decision.equals("APPROVE")
                && !decision.equals("REJECT")) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "success", false,
                            "message",
                            "Invalid review decision."
                    )
            );
        }

        // A rejection must include a reason
        if (decision.equals("REJECT")
                && (
                request.getRemarks() == null
                || request.getRemarks().isBlank()
                )) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "success", false,
                            "message",
                            "Please provide a rejection reason."
                    )
            );
        }

        RentalUser provider = property.getProvider();

        LocalDateTime now = LocalDateTime.now();

        if (decision.equals("APPROVE")) {

            property.setStatus(
                    RentalProperty.PropertyStatus.APPROVED
            );

            provider.setStatus(
                    RentalUser.RentalAccountStatus.ACTIVE
            );

            property.setAdminRemarks(
                    request.getRemarks() == null
                            ? ""
                            : request.getRemarks().trim()
            );

        } else {

            property.setStatus(
                    RentalProperty.PropertyStatus.REJECTED
            );

            provider.setStatus(
                    RentalUser.RentalAccountStatus.REJECTED
            );

            property.setAdminRemarks(
                    request.getRemarks().trim()
            );
        }

        property.setReviewedAt(now);
        provider.setReviewedAt(now);

        propertyRepository.save(property);

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        decision.equals("APPROVE")
                                ? "Rental application approved successfully."
                                : "Rental application rejected successfully.",
                        "status", property.getStatus().name()
                )
        );
    }

    // =====================================================
    // 5. REVIEW REQUEST DTO
    // =====================================================

    public static class ReviewRequest {

        private String decision;
        private String remarks;

        public String getDecision() {
            return decision;
        }

        public void setDecision(String decision) {
            this.decision = decision;
        }

        public String getRemarks() {
            return remarks;
        }

        public void setRemarks(String remarks) {
            this.remarks = remarks;
        }
    }
}
