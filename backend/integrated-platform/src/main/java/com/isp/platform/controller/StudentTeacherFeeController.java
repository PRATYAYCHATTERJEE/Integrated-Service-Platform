
package com.isp.platform.controller;

import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.entity.TeacherFee;
import com.isp.platform.enums.TeacherApplicationStatus;
import com.isp.platform.repository.TeacherApplicationRepository;
import com.isp.platform.service.TeacherFeeService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/public/teachers")
@PreAuthorize("hasRole('STUDENT')")
public class StudentTeacherFeeController {

    private final TeacherApplicationRepository teacherApplicationRepository;
    private final TeacherFeeService teacherFeeService;

    public StudentTeacherFeeController(
            TeacherApplicationRepository teacherApplicationRepository,
            TeacherFeeService teacherFeeService) {

        this.teacherApplicationRepository = teacherApplicationRepository;
        this.teacherFeeService = teacherFeeService;
    }

    // Get fee details of an approved teacher
    @GetMapping("/{teacherId}/fees")
    public ResponseEntity<?> getTeacherFees(
            @PathVariable Long teacherId) {

        Optional<TeacherApplication> teacherOptional =
                teacherApplicationRepository.findById(teacherId);

        if (teacherOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        TeacherApplication teacher = teacherOptional.get();

        if (teacher.getStatus() != TeacherApplicationStatus.APPROVED) {
            return ResponseEntity.notFound().build();
        }

        Optional<TeacherFee> feeOptional =
                teacherFeeService.getTeacherFees(teacher.getEmail());

        if (feeOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        TeacherFee fee = feeOptional.get();

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("monthlyFee", fee.getMonthlyFee());

        List<Map<String, Object>> subjects = fee.getSubjects()
                .stream()
                .map(subject -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("subjectName", subject.getSubjectName());
                    item.put("fee", subject.getFee());
                    return item;
                })
                .toList();

        response.put("subjects", subjects);
        response.put("oneToOneFee", fee.getOneToOneFee());
        response.put("groupFee", fee.getGroupFee());
        response.put("onlineFee", fee.getOnlineFee());
        response.put("offlineFee", fee.getOfflineFee());
        response.put("updatedAt", fee.getUpdatedAt());

        return ResponseEntity.ok(response);
    }
}
