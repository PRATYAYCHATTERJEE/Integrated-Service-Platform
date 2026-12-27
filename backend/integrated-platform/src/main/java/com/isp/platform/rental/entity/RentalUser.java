
package com.isp.platform.rental.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "rental_users",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_rental_user_email",
            columnNames = "email"
        )
    }
)
public class RentalUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(nullable = false, length = 20)
    private String phone;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private RentalRole role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private RentalAccountStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime reviewedAt;

    // ==========================================
    // TENANT-SPECIFIC INFORMATION
    // ==========================================

    @Column(length = 500)
    private String profilePhoto;

    @Column(length = 50)
    private String tenantType;

    @Column(length = 500)
    private String address;

    @Column(length = 500)
    private String identityDocument;

    // ==========================================
    // PRE PERSIST
    // ==========================================

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();

        if (status == null) {
            status = RentalAccountStatus.PENDING;
        }
    }

    // ==========================================
    // GETTERS AND SETTERS
    // ==========================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public RentalRole getRole() {
        return role;
    }

    public void setRole(RentalRole role) {
        this.role = role;
    }

    public RentalAccountStatus getStatus() {
        return status;
    }

    public void setStatus(RentalAccountStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    // TENANT GETTERS AND SETTERS

    public String getProfilePhoto() {
        return profilePhoto;
    }

    public void setProfilePhoto(String profilePhoto) {
        this.profilePhoto = profilePhoto;
    }

    public String getTenantType() {
        return tenantType;
    }

    public void setTenantType(String tenantType) {
        this.tenantType = tenantType;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getIdentityDocument() {
        return identityDocument;
    }

    public void setIdentityDocument(String identityDocument) {
        this.identityDocument = identityDocument;
    }

    // ==========================================
    // ENUMS
    // ==========================================

    public enum RentalRole {
        RENTAL_PROVIDER,
        TENANT
    }

    public enum RentalAccountStatus {
        PENDING,
        ACTIVE,
        REJECTED
    }
}
