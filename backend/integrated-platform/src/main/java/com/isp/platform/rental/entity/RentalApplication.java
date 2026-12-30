
package com.isp.platform.rental.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "rental_applications")
public class RentalApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Tenant who submitted the application
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false)
    private RentalUser tenant;

    // Property for which the tenant applied
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "property_id", nullable = false)
    private RentalProperty property;

    // Tenant details saved as an application snapshot
    @Column(nullable = false, length = 150)
    private String applicantName;

    @Column(nullable = false, length = 150)
    private String applicantEmail;

    @Column(nullable = false, length = 20)
    private String applicantPhone;

    @Column(length = 50)
    private String tenantType;

    @Column(length = 500)
    private String applicantAddress;

    @Column(length = 500)
    private String profilePhotoPath;

    @Column(length = 500)
    private String identityDocumentPath;

    // Application approval status
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ApplicationStatus status = ApplicationStatus.PENDING;

    // Admin review details
    @Column(columnDefinition = "TEXT")
    private String adminRemarks;

    private LocalDateTime submittedAt;

    private LocalDateTime reviewedAt;

    // Rental provider review details
    @Column(columnDefinition = "TEXT")
    private String providerRemarks;

    private LocalDateTime providerReviewedAt;

    // Tracks whether the tenant has read the provider's final decision
@Column(nullable = false)
private boolean providerDecisionRead = false;

    @PrePersist
    protected void onCreate() {
        submittedAt = LocalDateTime.now();

        if (status == null) {
            status = ApplicationStatus.PENDING;
        }
    }

    public enum ApplicationStatus {
        PENDING,           // Waiting for admin approval
        PENDING_PROVIDER,  // Admin approved; waiting for provider
        APPROVED,          // Rental provider approved
        REJECTED,          // Admin rejected
        PROVIDER_REJECTED  // Rental provider rejected
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public RentalUser getTenant() {
        return tenant;
    }

    public void setTenant(RentalUser tenant) {
        this.tenant = tenant;
    }

    public RentalProperty getProperty() {
        return property;
    }

    public void setProperty(RentalProperty property) {
        this.property = property;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public void setApplicantName(String applicantName) {
        this.applicantName = applicantName;
    }

    public String getApplicantEmail() {
        return applicantEmail;
    }

    public void setApplicantEmail(String applicantEmail) {
        this.applicantEmail = applicantEmail;
    }

    public String getApplicantPhone() {
        return applicantPhone;
    }

    public void setApplicantPhone(String applicantPhone) {
        this.applicantPhone = applicantPhone;
    }

    public String getTenantType() {
        return tenantType;
    }

    public void setTenantType(String tenantType) {
        this.tenantType = tenantType;
    }

    public String getApplicantAddress() {
        return applicantAddress;
    }

    public void setApplicantAddress(String applicantAddress) {
        this.applicantAddress = applicantAddress;
    }

    public String getProfilePhotoPath() {
        return profilePhotoPath;
    }

    public void setProfilePhotoPath(String profilePhotoPath) {
        this.profilePhotoPath = profilePhotoPath;
    }

    public String getIdentityDocumentPath() {
        return identityDocumentPath;
    }

    public void setIdentityDocumentPath(String identityDocumentPath) {
        this.identityDocumentPath = identityDocumentPath;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public String getProviderRemarks() {
        return providerRemarks;
    }

    public void setProviderRemarks(String providerRemarks) {
        this.providerRemarks = providerRemarks;
    }
    public boolean isProviderDecisionRead() {
    return providerDecisionRead;
}

public void setProviderDecisionRead(boolean providerDecisionRead) {
    this.providerDecisionRead = providerDecisionRead;
}
    public LocalDateTime getProviderReviewedAt() {
        return providerReviewedAt;
    }

    public void setProviderReviewedAt(LocalDateTime providerReviewedAt) {
        this.providerReviewedAt = providerReviewedAt;
    }
}
