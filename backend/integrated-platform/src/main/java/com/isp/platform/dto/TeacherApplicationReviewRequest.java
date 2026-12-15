
package com.isp.platform.dto;

import com.isp.platform.enums.TeacherApplicationStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class TeacherApplicationReviewRequest {

    @NotNull
    private TeacherApplicationStatus status;

    @Size(max = 1000)
    private String adminRemarks;

    public TeacherApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(TeacherApplicationStatus status) {
        this.status = status;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
    }
}
