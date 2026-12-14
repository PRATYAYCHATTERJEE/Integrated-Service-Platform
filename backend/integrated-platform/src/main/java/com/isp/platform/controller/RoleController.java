
package com.isp.platform.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class RoleController {

    // Student-only endpoint
    @GetMapping("/student/dashboard")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> studentDashboard() {

        return ResponseEntity.ok(
                Map.of("message", "Welcome to Student Dashboard!")
        );
    }

    // Teacher-only endpoint
    @GetMapping("/teacher/dashboard")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> teacherDashboard() {

        return ResponseEntity.ok(
                Map.of("message", "Welcome to Teacher Dashboard!")
        );
    }
}
