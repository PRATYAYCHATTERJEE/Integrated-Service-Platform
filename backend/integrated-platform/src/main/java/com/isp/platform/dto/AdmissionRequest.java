
package com.isp.platform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class AdmissionRequest {

    @NotNull(message = "Teacher selection is required")
    private Long teacherApplicationId;

    @NotBlank(message = "Student class is required")
    @Size(max = 50)
    private String studentClass;

    @Size(max = 150)
    private String schoolName;

    @NotBlank(message = "Student address is required")
    @Size(max = 500)
    private String studentAddress;

    @NotBlank(message = "Student phone number is required")
    @Size(max = 20)
    private String studentPhone;

    @NotBlank(message = "Guardian name is required")
    @Size(max = 100)
    private String guardianName;

    @NotBlank(message = "Guardian phone number is required")
    @Size(max = 20)
    private String guardianPhone;

    @NotBlank(message = "Subjects are required")
    @Size(max = 300)
    private String subjects;

    @NotBlank(message = "Teaching mode is required")
    private String teachingMode;

    @Size(max = 1000)
    private String additionalMessage;

    // Getters and setters

    public Long getTeacherApplicationId() {
        return teacherApplicationId;
    }

    public void setTeacherApplicationId(Long teacherApplicationId) {
        this.teacherApplicationId = teacherApplicationId;
    }

    public String getStudentClass() {
        return studentClass;
    }

    public void setStudentClass(String studentClass) {
        this.studentClass = studentClass;
    }

    public String getSchoolName() {
        return schoolName;
    }

    public void setSchoolName(String schoolName) {
        this.schoolName = schoolName;
    }

    public String getStudentAddress() {
        return studentAddress;
    }

    public void setStudentAddress(String studentAddress) {
        this.studentAddress = studentAddress;
    }

    public String getStudentPhone() {
        return studentPhone;
    }

    public void setStudentPhone(String studentPhone) {
        this.studentPhone = studentPhone;
    }

    public String getGuardianName() {
        return guardianName;
    }

    public void setGuardianName(String guardianName) {
        this.guardianName = guardianName;
    }

    public String getGuardianPhone() {
        return guardianPhone;
    }

    public void setGuardianPhone(String guardianPhone) {
        this.guardianPhone = guardianPhone;
    }

    public String getSubjects() {
        return subjects;
    }

    public void setSubjects(String subjects) {
        this.subjects = subjects;
    }

    public String getTeachingMode() {
        return teachingMode;
    }

    public void setTeachingMode(String teachingMode) {
        this.teachingMode = teachingMode;
    }

    public String getAdditionalMessage() {
        return additionalMessage;
    }

    public void setAdditionalMessage(String additionalMessage) {
        this.additionalMessage = additionalMessage;
    }
}
