
package com.isp.platform.rental.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "rental_properties")
public class RentalProperty {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Rental Provider account
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "provider_id", nullable = false)
    private RentalUser provider;

    // Provider information
    @Column(length = 30)
    private String ownerIdentity;

    @Column(length = 500)
private String identityDocumentPath;

    @Column(columnDefinition = "TEXT")
    private String ownerAddress;

    @Column(length = 20)
    private String alternatePhone;

    @Column(length = 500)
    private String ownerPhotoPath;

    // Property information
    @Column(nullable = false, length = 150)
    private String propertyName;

    @Column(nullable = false, length = 50)
    private String propertyType;

    @Column(nullable = false)
    private Integer bedrooms;

    @Column(nullable = false)
    private Integer bathrooms;

    @Column(nullable = false, length = 30)
    private String availability;

    @Column(length = 50)
    private String preferredTenant;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String propertyDescription;

    @Column(columnDefinition = "TEXT")
    private String amenities;

    // Property photographs
    @Column(nullable = false, length = 500)
    private String frontPhotoPath;

    @Column(nullable = false, length = 500)
    private String interiorPhoto1Path;

    @Column(nullable = false, length = 500)
    private String interiorPhoto2Path;

    // Property address
    @Column(nullable = false, columnDefinition = "TEXT")
    private String propertyAddress;

    @Column(nullable = false, length = 100)
    private String propertyCity;

    @Column(nullable = false, length = 100)
    private String propertyState;

    @Column(nullable = false, length = 6)
    private String propertyPincode;

    // Admin approval
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PropertyStatus status = PropertyStatus.PENDING;

    @Column(columnDefinition = "TEXT")
    private String adminRemarks;

    private LocalDateTime createdAt;

    private LocalDateTime reviewedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();

        if (status == null) {
            status = PropertyStatus.PENDING;
        }
    }

    // Property status
    public enum PropertyStatus {
        PENDING,
        APPROVED,
        REJECTED
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public RentalUser getProvider() {
        return provider;
    }

    public void setProvider(RentalUser provider) {
        this.provider = provider;
    }

    public String getOwnerIdentity() {
        return ownerIdentity;
    }

    public void setOwnerIdentity(String ownerIdentity) {
        this.ownerIdentity = ownerIdentity;
    }
      
    public String getIdentityDocumentPath() {
    return identityDocumentPath;
}

public void setIdentityDocumentPath(String identityDocumentPath) {
    this.identityDocumentPath = identityDocumentPath;
}
 

    public String getOwnerAddress() {
        return ownerAddress;
    }

    public void setOwnerAddress(String ownerAddress) {
        this.ownerAddress = ownerAddress;
    }

    public String getAlternatePhone() {
        return alternatePhone;
    }

    public void setAlternatePhone(String alternatePhone) {
        this.alternatePhone = alternatePhone;
    }

    public String getOwnerPhotoPath() {
        return ownerPhotoPath;
    }

    public void setOwnerPhotoPath(String ownerPhotoPath) {
        this.ownerPhotoPath = ownerPhotoPath;
    }

    public String getPropertyName() {
        return propertyName;
    }

    public void setPropertyName(String propertyName) {
        this.propertyName = propertyName;
    }

    public String getPropertyType() {
        return propertyType;
    }

    public void setPropertyType(String propertyType) {
        this.propertyType = propertyType;
    }

    public Integer getBedrooms() {
        return bedrooms;
    }

    public void setBedrooms(Integer bedrooms) {
        this.bedrooms = bedrooms;
    }

    public Integer getBathrooms() {
        return bathrooms;
    }

    public void setBathrooms(Integer bathrooms) {
        this.bathrooms = bathrooms;
    }

    public String getAvailability() {
        return availability;
    }

    public void setAvailability(String availability) {
        this.availability = availability;
    }

    public String getPreferredTenant() {
        return preferredTenant;
    }

    public void setPreferredTenant(String preferredTenant) {
        this.preferredTenant = preferredTenant;
    }

    public String getPropertyDescription() {
        return propertyDescription;
    }

    public void setPropertyDescription(String propertyDescription) {
        this.propertyDescription = propertyDescription;
    }

    public String getAmenities() {
        return amenities;
    }

    public void setAmenities(String amenities) {
        this.amenities = amenities;
    }

    public String getFrontPhotoPath() {
        return frontPhotoPath;
    }

    public void setFrontPhotoPath(String frontPhotoPath) {
        this.frontPhotoPath = frontPhotoPath;
    }

    public String getInteriorPhoto1Path() {
        return interiorPhoto1Path;
    }

    public void setInteriorPhoto1Path(String interiorPhoto1Path) {
        this.interiorPhoto1Path = interiorPhoto1Path;
    }

    public String getInteriorPhoto2Path() {
        return interiorPhoto2Path;
    }

    public void setInteriorPhoto2Path(String interiorPhoto2Path) {
        this.interiorPhoto2Path = interiorPhoto2Path;
    }

    public String getPropertyAddress() {
        return propertyAddress;
    }

    public void setPropertyAddress(String propertyAddress) {
        this.propertyAddress = propertyAddress;
    }

    public String getPropertyCity() {
        return propertyCity;
    }

    public void setPropertyCity(String propertyCity) {
        this.propertyCity = propertyCity;
    }

    public String getPropertyState() {
        return propertyState;
    }

    public void setPropertyState(String propertyState) {
        this.propertyState = propertyState;
    }

    public String getPropertyPincode() {
        return propertyPincode;
    }

    public void setPropertyPincode(String propertyPincode) {
        this.propertyPincode = propertyPincode;
    }

    public PropertyStatus getStatus() {
        return status;
    }

    public void setStatus(PropertyStatus status) {
        this.status = status;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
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
}
