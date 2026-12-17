
package com.isp.platform.controller;

import com.isp.platform.dto.TeacherFeeRequest;
import com.isp.platform.entity.TeacherFee;
import com.isp.platform.service.TeacherFeeService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/teacher/fees")
@PreAuthorize("hasRole('TEACHER')")
public class TeacherFeeController {

    private final TeacherFeeService teacherFeeService;

    public TeacherFeeController(TeacherFeeService teacherFeeService) {
        this.teacherFeeService = teacherFeeService;
    }

    // Save or update the logged-in teacher's fees
    @PostMapping
    public ResponseEntity<?> saveFees(
            @Valid @RequestBody TeacherFeeRequest request,
            Authentication authentication) {

        TeacherFee savedFee = teacherFeeService.saveOrUpdateFees(
                authentication.getName(),
                request
        );

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Fee structure saved successfully.");
        response.put("id", savedFee.getId());
        response.put("teacherEmail", savedFee.getTeacherEmail());
        response.put("monthlyFee", savedFee.getMonthlyFee());
        response.put("subjects", savedFee.getSubjects());
        response.put("oneToOneFee", savedFee.getOneToOneFee());
        response.put("groupFee", savedFee.getGroupFee());
        response.put("onlineFee", savedFee.getOnlineFee());
        response.put("offlineFee", savedFee.getOfflineFee());
        response.put("updatedAt", savedFee.getUpdatedAt());
        response.put("feeDetailsCompleted", true);

        return ResponseEntity.ok(response);
    }

    // Get the logged-in teacher's saved fee structure
    @GetMapping
    public ResponseEntity<?> getFees(Authentication authentication) {

        return teacherFeeService
                .getTeacherFees(authentication.getName())
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Check fee completion status
    @GetMapping("/status")
    public ResponseEntity<?> getFeeStatus(Authentication authentication) {

        boolean completed = teacherFeeService.hasSavedFees(
                authentication.getName()
        );

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("feeDetailsCompleted", completed);
        response.put(
                "message",
                completed
                        ? "Fee details are saved."
                        : "Please complete your fee details."
        );

        return ResponseEntity.ok(response);
    }
}
