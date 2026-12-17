
package com.isp.platform.dto;

import java.util.List;

public class TeacherDirectoryResponse {

    private Long id;
    private String fullName;
    private String city;
    private String profilePhotoUrl;
    private String qualification;
    private String specialization;
    private Integer experience;
    private List<String> subjects;

    public TeacherDirectoryResponse() {
    }

    public TeacherDirectoryResponse(
            Long id,
            String fullName,
            String city,
            String profilePhotoUrl,
            String qualification,
            String specialization,
            Integer experience,
            List<String> subjects) {

        this.id = id;
        this.fullName = fullName;
        this.city = city;
        this.profilePhotoUrl = profilePhotoUrl;
        this.qualification = qualification;
        this.specialization = specialization;
        this.experience = experience;
        this.subjects = subjects;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getCity() {
        return city;
    }

    public String getProfilePhotoUrl() {
        return profilePhotoUrl;
    }

    public String getQualification() {
        return qualification;
    }

    public String getSpecialization() {
        return specialization;
    }

    public Integer getExperience() {
        return experience;
    }

    public List<String> getSubjects() {
        return subjects;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public void setProfilePhotoUrl(String profilePhotoUrl) {
        this.profilePhotoUrl = profilePhotoUrl;
    }

    public void setQualification(String qualification) {
        this.qualification = qualification;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public void setExperience(Integer experience) {
        this.experience = experience;
    }

    public void setSubjects(List<String> subjects) {
        this.subjects = subjects;
    }
}
