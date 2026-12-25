
package com.isp.platform.rental.controller;

import com.isp.platform.rental.entity.RentalUser;
import com.isp.platform.rental.service.RentalService;
import com.isp.platform.rental.service.RentalJwtService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.util.HashMap;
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

    @PostMapping("/provider/register")
    public ResponseEntity<?> registerProvider(
            @RequestBody Map<String, String> request) {

        try {
            RentalUser user = rentalService.registerProvider(
                    request.get("fullName"),
                    request.get("email"),
                    request.get("phone"),
                    request.get("password")
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(createUserResponse(
                            user,
                            "Provider registration submitted. Waiting for admin approval."
                    ));

        } catch (IllegalArgumentException e) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );
        }
    }

    // ==========================================
    // TENANT REGISTRATION
    // ==========================================

    @PostMapping("/tenant/register")
    public ResponseEntity<?> registerTenant(
            @RequestBody Map<String, String> request) {

        try {
            RentalUser user = rentalService.registerTenant(
                    request.get("fullName"),
                    request.get("email"),
                    request.get("phone"),
                    request.get("password")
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
        }
    }

    // ==========================================
    // RENTAL LOGIN WITH JWT
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request) {

        try {
            RentalUser user = rentalService.authenticate(
                    request.get("email"),
                    request.get("password")
            );

            // Generate independent Rental JWT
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
    // SAFE USER RESPONSE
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
    // ERROR RESPONSE
    // ==========================================

    private ResponseEntity<Map<String, Object>> errorResponse(
            HttpStatus status,
            String message) {

        Map<String, Object> response = new HashMap<>();

        response.put("success", false);
        response.put("message", message);

        return ResponseEntity.status(status).body(response);
    }
    
    // ==========================================
// PROTECTED RENTAL PROFILE
// ==========================================

@GetMapping("/me")
public ResponseEntity<?> getRentalProfile(Authentication authentication) {

    Map<String, Object> response = new HashMap<>();

    response.put("success", true);
    response.put("message", "Rental authentication successful.");
    response.put("email", authentication.getName());
    response.put("role", authentication.getAuthorities()
            .iterator()
            .next()
            .getAuthority());

    return ResponseEntity.ok(response);
}



}
