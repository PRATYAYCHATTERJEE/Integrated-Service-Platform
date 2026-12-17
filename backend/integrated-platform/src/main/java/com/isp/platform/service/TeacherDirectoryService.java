
package com.isp.platform.service;

import com.isp.platform.dto.TeacherDirectoryResponse;
import com.isp.platform.entity.TeacherApplication;
import com.isp.platform.enums.TeacherApplicationStatus;
import com.isp.platform.repository.TeacherApplicationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TeacherDirectoryService {

    private final TeacherApplicationRepository teacherApplicationRepository;

    public TeacherDirectoryService(
            TeacherApplicationRepository teacherApplicationRepository) {

        this.teacherApplicationRepository = teacherApplicationRepository;
    }

    @Transactional(readOnly = true)
    public List<TeacherDirectoryResponse> getApprovedTeachers() {

        List<TeacherApplication> teachers =
                teacherApplicationRepository
                        .findByStatusOrderByAppliedAtDesc(
                                TeacherApplicationStatus.APPROVED
                        );

        return teachers.stream()
                .map(this::convertToDirectoryResponse)
                .collect(Collectors.toList());
    }

    
private TeacherDirectoryResponse convertToDirectoryResponse(
        TeacherApplication teacher) {

    String city = teacher.getCity();

    // Temporary city mapping for existing teachers
    if (city == null || city.isBlank()) {

        String teacherName = teacher.getFullName() == null
                ? ""
                : teacher.getFullName().trim().toLowerCase();

        if (teacherName.equals("rohit kor")) {
            city = "Durgapur";
        } else if (teacherName.equals("rajesh sorker")) {
            city = "Bardhaman";
        } else {
            city = "City not provided";
        }

    } else {
        city = city.trim();
    }

    // Convert comma-separated subjects into a list.
    List<String> subjects = teacher.getSubjects() == null
            ? List.of()
            : Arrays.stream(teacher.getSubjects().split(","))
                    .map(String::trim)
                    .filter(subject -> !subject.isEmpty())
                    .limit(3)
                    .collect(Collectors.toList());

    return new TeacherDirectoryResponse(
            teacher.getId(),
            teacher.getFullName(),
            city,
            "/api/public/teachers/" + teacher.getId() + "/photo",
            teacher.getQualification(),
            teacher.getSpecialization(),
            teacher.getExperience(),
            subjects
    );
}

}
