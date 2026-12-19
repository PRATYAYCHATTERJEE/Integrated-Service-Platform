
package com.isp.platform.dto;

import com.isp.platform.enums.AdmissionStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class AdmissionReviewRequest {

    @NotNull(message = "Admission decision is required")
    private AdmissionStatus status;

    @Size(max = 1000, message = "Remarks cannot exceed 1000 characters")
    private String adminRemarks;

    public AdmissionStatus getStatus() {
        return status;
    }

    public void setStatus(AdmissionStatus status) {
        this.status = status;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
    }
}
