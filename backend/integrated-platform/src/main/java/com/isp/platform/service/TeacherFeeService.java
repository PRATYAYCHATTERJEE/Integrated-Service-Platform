
package com.isp.platform.service;

import com.isp.platform.dto.TeacherFeeRequest;
import com.isp.platform.entity.TeacherFee;
import com.isp.platform.repository.TeacherFeeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TeacherFeeService {

    private final TeacherFeeRepository teacherFeeRepository;

    public TeacherFeeService(TeacherFeeRepository teacherFeeRepository) {
        this.teacherFeeRepository = teacherFeeRepository;
    }

    @Transactional
    public TeacherFee saveOrUpdateFees(
            String teacherEmail,
            TeacherFeeRequest request) {

        // Prevent duplicate subject names
        Set<String> subjectNames = new HashSet<>();

        for (TeacherFeeRequest.SubjectFeeRequest subject : request.getSubjects()) {

            String normalizedName = subject.getSubjectName()
                    .trim()
                    .toLowerCase(Locale.ROOT);

            if (!subjectNames.add(normalizedName)) {
                throw new IllegalArgumentException(
                        "Duplicate subject names are not allowed."
                );
            }
        }

        // Find existing fee structure or create a new one
        TeacherFee teacherFee = teacherFeeRepository
                .findByTeacherEmail(teacherEmail)
                .orElseGet(TeacherFee::new);

        teacherFee.setTeacherEmail(teacherEmail);
        teacherFee.setMonthlyFee(request.getMonthlyFee());
        teacherFee.setOneToOneFee(request.getOneToOneFee());
        teacherFee.setGroupFee(request.getGroupFee());
        teacherFee.setOnlineFee(request.getOnlineFee());
        teacherFee.setOfflineFee(request.getOfflineFee());

        // Replace old subject fees with new subject fees
        teacherFee.setSubjects(
                request.getSubjects().stream()
                        .map(subject -> new TeacherFee.SubjectFee(
                                subject.getSubjectName().trim(),
                                subject.getFee()
                        ))
                        .collect(Collectors.toCollection(ArrayList::new))
        );

        return teacherFeeRepository.save(teacherFee);
    }

    // Get saved fee structure
    @Transactional(readOnly = true)
    public Optional<TeacherFee> getTeacherFees(String teacherEmail) {

        return teacherFeeRepository.findByTeacherEmail(teacherEmail);
    }

    // Check whether the teacher has saved fee details
    @Transactional(readOnly = true)
    public boolean hasSavedFees(String teacherEmail) {

        return teacherFeeRepository
                .findByTeacherEmail(teacherEmail)
                .isPresent();
    }
}
