
package com.isp.platform.rental.controller;

import com.isp.platform.rental.entity.RentalUser;
import com.isp.platform.rental.service.RentalService;
import com.isp.platform.rental.service.RentalJwtService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rental")
@CrossOrigin(origins = {
        "http://localhost:5500",
        "http://127.0.0.1:5500"
})
public class RentalController {

    private final RentalService rentalService;
    private final RentalJwtService rentalJwtService;

    public RentalController(
            RentalService rentalService,
            RentalJwtService rentalJwtService) {

        this.rentalService = rentalService;
        this.rentalJwtService = rentalJwtService;
    }

    // ==========================================
    // RENTAL PROVIDER REGISTRATION
    // ==========================================

    @PostMapping(
            value = "/provider/register",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> registerProvider(

            @RequestParam("ownerName") String ownerName,
            @RequestParam("ownerEmail") String ownerEmail,
            @RequestParam("ownerPhone") String ownerPhone,

            @RequestParam(
                    value = "ownerAlternatePhone",
                    required = false
            )
            String ownerAlternatePhone,

            @RequestParam("password") String password,
            @RequestParam("ownerIdentity") String ownerIdentity,

            @RequestParam("identityDocument")
            MultipartFile identityDocument,

            @RequestParam("ownerAddress") String ownerAddress,

            @RequestParam("ownerPhoto")
            MultipartFile ownerPhoto,

            @RequestParam("propertyName") String propertyName,
            @RequestParam("propertyType") String propertyType,
            @RequestParam("bedrooms") Integer bedrooms,
            @RequestParam("bathrooms") Integer bathrooms,
            @RequestParam("availability") String availability,

            @RequestParam(
                    value = "preferredTenant",
                    required = false
            )
            String preferredTenant,

            @RequestParam("propertyDescription")
            String propertyDescription,

            @RequestParam(
                    value = "amenities",
                    required = false
            )
            List<String> amenities,

            @RequestParam("frontPhoto")
            MultipartFile frontPhoto,

            @RequestParam("interiorPhoto1")
            MultipartFile interiorPhoto1,

            @RequestParam("interiorPhoto2")
            MultipartFile interiorPhoto2,

            @RequestParam("propertyAddress")
            String propertyAddress,

            @RequestParam("propertyCity")
            String propertyCity,

            @RequestParam("propertyState")
            String propertyState,

            @RequestParam("propertyPincode")
            String propertyPincode) {

        try {

            RentalUser user = rentalService.registerProvider(
                    ownerName,
                    ownerEmail,
                    ownerPhone,
                    ownerAlternatePhone,
                    password,
                    ownerIdentity,
                    identityDocument,
                    ownerAddress,
                    ownerPhoto,
                    propertyName,
                    propertyType,
                    bedrooms,
                    bathrooms,
                    availability,
                    preferredTenant,
                    propertyDescription,
                    amenities,
                    frontPhoto,
                    interiorPhoto1,
                    interiorPhoto2,
                    propertyAddress,
                    propertyCity,
                    propertyState,
                    propertyPincode
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(createUserResponse(
                            user,
                            "Provider registration and property submission successful. Waiting for admin approval."
                    ));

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
    // TENANT REGISTRATION
    // ==========================================

    @PostMapping(
            value = "/tenant/register",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> registerTenant(

            @RequestParam("fullName") String fullName,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam("password") String password,

            @RequestParam("profilePhoto")
            MultipartFile profilePhoto,

            @RequestParam("tenantType")
            String tenantType,

            @RequestParam("address")
            String address,

            @RequestParam("identityDocument")
            MultipartFile identityDocument) {

        try {

            RentalUser user = rentalService.registerTenant(
                    fullName,
                    email,
                    phone,
                    password,
                    profilePhoto,
                    tenantType,
                    address,
                    identityDocument
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(createUserResponse(
                            user,
                            "Tenant registration successful."
                    ));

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
    // RENTAL LOGIN
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request) {

        try {

            RentalUser user = rentalService.authenticate(
                    request.get("email"),
                    request.get("password")
            );

            String token = rentalJwtService.generateToken(user);

            Map<String, Object> response =
                    createUserResponse(user, "Login successful.");

            response.put("token", token);
            response.put("tokenType", "Bearer");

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
    // AUTHENTICATED RENTAL PROFILE
    // ==========================================

    @GetMapping("/me")
    public ResponseEntity<?> getRentalProfile(
            Authentication authentication) {

        Map<String, Object> response = new HashMap<>();

        response.put("success", true);
        response.put(
                "message",
                "Rental authentication successful."
        );

        response.put("email", authentication.getName());

        response.put(
                "role",
                authentication.getAuthorities()
                        .iterator()
                        .next()
                        .getAuthority()
        );

        return ResponseEntity.ok(response);
    }

    // ==========================================
    // RENTAL PROVIDER DASHBOARD
    // ==========================================

    @GetMapping("/provider/dashboard")
    public ResponseEntity<?> getProviderDashboard(
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_RENTAL_PROVIDER"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Access denied. Only approved Rental Providers can access this dashboard."
                );
            }

            Map<String, Object> dashboardData =
                    rentalService.getProviderDashboard(
                            authentication.getName()
                    );

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put(
                    "message",
                    "Rental Provider dashboard loaded successfully."
            );
            response.put("data", dashboardData);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.NOT_FOUND,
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
    // PROVIDER - REVIEW ROOM APPLICATION
    // ==========================================

    @PatchMapping("/provider/room-applications/{id}/review")
    public ResponseEntity<?> reviewProviderRoomApplication(
            @PathVariable Long id,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_RENTAL_PROVIDER"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Access denied. Only Rental Providers can review room applications."
                );
            }

            String decision = request.get("decision");
            String remarks = request.get("remarks");

            Map<String, Object> result =
                    rentalService.reviewProviderRoomApplication(
                            authentication.getName(),
                            id,
                            decision,
                            remarks
                    );

            return ResponseEntity.ok(result);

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
    // PROVIDER - VIEW ROOM APPROVAL REQUESTS
    // ==========================================

    @GetMapping("/provider/room-applications")
    public ResponseEntity<?> getProviderRoomApplications(
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_RENTAL_PROVIDER"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Only authenticated Rental Providers can access room applications."
                );
            }

            List<Map<String, Object>> applications =
                    rentalService.getProviderRoomApplications(
                            authentication.getName()
                    );

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put(
                    "message",
                    "Room applications loaded successfully."
            );
            response.put("totalApplications", applications.size());
            response.put("applications", applications);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.NOT_FOUND,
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
    // TENANT - BROWSE APPROVED PROPERTIES
    // ==========================================

    @GetMapping("/tenant/properties")
    public ResponseEntity<?> getApprovedProperties(
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_TENANT"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Access denied. Only tenants can browse rental properties."
                );
            }

            List<Map<String, Object>> properties =
                    rentalService.getApprovedProperties();

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put(
                    "message",
                    "Approved properties loaded successfully."
            );
            response.put("totalProperties", properties.size());
            response.put("properties", properties);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            return errorResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to load approved properties."
            );
        }
    }

    // ==========================================
    // TENANT - APPLY FOR ROOM RENT
    // ==========================================

    @PostMapping("/tenant/apply/{propertyId}")
    public ResponseEntity<?> applyForRoomRent(
            @PathVariable Long propertyId,
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_TENANT"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Only authenticated tenants can apply for rental properties."
                );
            }

            Map<String, Object> application =
                    rentalService.submitRentalApplication(
                            authentication.getName(),
                            propertyId
                    );

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put(
                    "message",
                    "Your rental application has been sent to the admin for approval."
            );
            response.put("application", application);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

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
    // TENANT - FETCH MY RENTAL APPLICATIONS
    // ==========================================

    @GetMapping("/tenant/applications")
    public ResponseEntity<?> getTenantRentalApplications(
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_TENANT"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Only authenticated tenants can view their applications."
                );
            }

            List<Map<String, Object>> applications =
                    rentalService.getTenantRentalApplications(
                            authentication.getName()
                    );

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put(
                    "message",
                    "Your rental applications loaded successfully."
            );
            response.put("totalApplications", applications.size());
            response.put("applications", applications);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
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
    // TENANT - FETCH UNREAD NOTIFICATIONS
    // ==========================================

    @GetMapping("/tenant/notifications")
    public ResponseEntity<?> getTenantUnreadNotifications(
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_TENANT"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Only authenticated tenants can view notifications."
                );
            }

            List<Map<String, Object>> notifications =
                    rentalService.getTenantUnreadNotifications(
                            authentication.getName()
                    );

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put("totalNotifications", notifications.size());
            response.put("notifications", notifications);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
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
    // TENANT - MARK NOTIFICATION AS READ
    // ==========================================

    @PatchMapping("/tenant/notifications/{applicationId}/read")
    public ResponseEntity<?> markTenantNotificationRead(
            @PathVariable Long applicationId,
            Authentication authentication) {

        try {

            if (authentication == null
                    || !authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                            authority.getAuthority()
                                    .equals("ROLE_TENANT"))) {

                return errorResponse(
                        HttpStatus.FORBIDDEN,
                        "Only authenticated tenants can update notifications."
                );
            }

            rentalService.markTenantNotificationRead(
                    authentication.getName(),
                    applicationId
            );

            Map<String, Object> response = new HashMap<>();

            response.put("success", true);
            response.put(
                    "message",
                    "Notification marked as read."
            );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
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
    // COMMON SUCCESS RESPONSE
    // ==========================================

    private Map<String, Object> createUserResponse(
            RentalUser user,
            String message) {

        Map<String, Object> response = new HashMap<>();

        response.put("success", true);
        response.put("message", message);
        response.put("userId", user.getId());
        response.put("fullName", user.getFullName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("role", user.getRole().name());
        response.put("status", user.getStatus().name());

        return response;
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

        return ResponseEntity.status(status).body(response);
    }
}
