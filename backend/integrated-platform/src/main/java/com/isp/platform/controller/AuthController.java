
package com.isp.platform.controller;

import com.isp.platform.dto.AuthResponse;
import com.isp.platform.entity.User;
import com.isp.platform.security.JwtService;
import com.isp.platform.service.AuthService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(
            AuthService authService,
            JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    // Registration
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            User registeredUser = authService.register(user);

            AuthResponse response = new AuthResponse(
                    registeredUser.getId(),
                    registeredUser.getFullName(),
                    registeredUser.getEmail(),
                    registeredUser.getRole().name(),
                    "Registration successful!",
                    null
            );

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Login
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String password = request.get("password");

            if (email == null || password == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message",
                                "Email and password are required!"));
            }

            User user = authService.login(email, password);

            String token = jwtService.generateToken(user);

            AuthResponse response = new AuthResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole().name(),
                    "Login successful!",
                    token
            );

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", e.getMessage()));
        }
    }

@GetMapping("/profile")
public ResponseEntity<?> getProfile(
        org.springframework.security.core.Authentication authentication) {

    return ResponseEntity.ok(
            Map.of(
                    "email", authentication.getName(),
                    "message", "JWT authentication successful!"
             )
    );  
}

}
