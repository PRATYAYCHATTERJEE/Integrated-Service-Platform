
package com.isp.platform.enums;

public enum AdmissionStatus {
    PENDING,           // Waiting for admin approval
    APPROVED,          // Admin approved, waiting for teacher
    TEACHER_APPROVED,  // Teacher approved, active student
    REJECTED           // Admission rejected by admin
}
