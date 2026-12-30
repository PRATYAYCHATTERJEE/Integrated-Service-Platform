
package com.isp.platform.rental.service;

import com.isp.platform.rental.entity.RentalUser;
import com.isp.platform.rental.entity.RentalProperty;
import com.isp.platform.rental.entity.RentalApplication;
import com.isp.platform.rental.entity.RentalApplication.ApplicationStatus;

import com.isp.platform.rental.repository.RentalRepository;
import com.isp.platform.rental.repository.RentalPropertyRepository;
import com.isp.platform.rental.repository.RentalApplicationRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

@Service
@Transactional
public class RentalService {

    private final RentalRepository rentalRepository;
    private final RentalPropertyRepository propertyRepository;
    private final RentalApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${rental.upload.directory:uploads/rental}")
    private String uploadDirectory;

    public RentalService(
            RentalRepository rentalRepository,
            RentalPropertyRepository propertyRepository,
            RentalApplicationRepository applicationRepository,
            PasswordEncoder passwordEncoder) {

        this.rentalRepository = rentalRepository;
        this.propertyRepository = propertyRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // PROVIDER REGISTRATION + PROPERTY SUBMISSION
    // ==========================================

    public RentalUser registerProvider(
            String fullName,
            String email,
            String phone,
            String alternatePhone,
            String password,
            String ownerIdentity,
            MultipartFile identityDocument,
            String ownerAddress,
            MultipartFile ownerPhoto,
            String propertyName,
            String propertyType,
            Integer bedrooms,
            Integer bathrooms,
            String availability,
            String preferredTenant,
            String propertyDescription,
            List<String> amenities,
            MultipartFile frontPhoto,
            MultipartFile interiorPhoto1,
            MultipartFile interiorPhoto2,
            String propertyAddress,
            String propertyCity,
            String propertyState,
            String propertyPincode) {

        validateRegistration(fullName, email, phone, password);

        String normalizedEmail = email.trim().toLowerCase();

        if (rentalRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists.");
        }

        validateProperty(
                propertyName,
                propertyType,
                bedrooms,
                bathrooms,
                availability,
                propertyDescription,
                propertyAddress,
                propertyCity,
                propertyState,
                propertyPincode
        );

        validateImage(identityDocument, "Identity document");
        validateImage(ownerPhoto, "Owner photo");
        validateImage(frontPhoto, "Front property photo");
        validateImage(interiorPhoto1, "First interior photo");
        validateImage(interiorPhoto2, "Second interior photo");

        try {

            RentalUser user = new RentalUser();

            user.setFullName(fullName.trim());
            user.setEmail(normalizedEmail);
            user.setPhone(phone.trim());
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(RentalUser.RentalRole.RENTAL_PROVIDER);
            user.setStatus(RentalUser.RentalAccountStatus.PENDING);

            user = rentalRepository.save(user);

            String identityDocumentPath = saveImage(identityDocument);
            String ownerPhotoPath = saveImage(ownerPhoto);
            String frontPhotoPath = saveImage(frontPhoto);
            String interiorPhoto1Path = saveImage(interiorPhoto1);
            String interiorPhoto2Path = saveImage(interiorPhoto2);

            RentalProperty property = new RentalProperty();

            property.setProvider(user);

            property.setOwnerIdentity(ownerIdentity);
            property.setIdentityDocumentPath(identityDocumentPath);
            property.setOwnerAddress(ownerAddress);
            property.setAlternatePhone(alternatePhone);
            property.setOwnerPhotoPath(ownerPhotoPath);

            property.setPropertyName(propertyName.trim());
            property.setPropertyType(propertyType.trim());
            property.setBedrooms(bedrooms);
            property.setBathrooms(bathrooms);
            property.setAvailability(availability.trim());
            property.setPreferredTenant(preferredTenant);
            property.setPropertyDescription(propertyDescription.trim());

            property.setAmenities(
                    amenities == null
                            ? ""
                            : String.join(", ", amenities)
            );

            property.setFrontPhotoPath(frontPhotoPath);
            property.setInteriorPhoto1Path(interiorPhoto1Path);
            property.setInteriorPhoto2Path(interiorPhoto2Path);

            property.setPropertyAddress(propertyAddress.trim());
            property.setPropertyCity(propertyCity.trim());
            property.setPropertyState(propertyState.trim());
            property.setPropertyPincode(propertyPincode.trim());

            property.setStatus(
                    RentalProperty.PropertyStatus.PENDING);

            propertyRepository.save(property);

            return user;

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Unable to store registration images. Please try again.",
                    e
            );
        }
    }

    // ==========================================
    // TENANT REGISTRATION
    // ==========================================

    public RentalUser registerTenant(
            String fullName,
            String email,
            String phone,
            String password,
            MultipartFile profilePhoto,
            String tenantType,
            String address,
            MultipartFile identityDocument) {

        validateRegistration(fullName, email, phone, password);

        String normalizedEmail = email.trim().toLowerCase();

        if (rentalRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists.");
        }

        if (isBlank(tenantType)) {
            throw new IllegalArgumentException(
                    "Please select your tenant type.");
        }

        if (isBlank(address)) {
            throw new IllegalArgumentException(
                    "Residential address is required.");
        }

        validateImage(profilePhoto, "Profile photo");
        validateImage(identityDocument, "Identity document");

        try {

            RentalUser user = new RentalUser();

            user.setFullName(fullName.trim());
            user.setEmail(normalizedEmail);
            user.setPhone(phone.trim());
            user.setPassword(passwordEncoder.encode(password));

            user.setRole(RentalUser.RentalRole.TENANT);
            user.setStatus(RentalUser.RentalAccountStatus.ACTIVE);

            user.setTenantType(tenantType.trim());
            user.setAddress(address.trim());

            user.setProfilePhoto(saveImage(profilePhoto));
            user.setIdentityDocument(saveImage(identityDocument));

            return rentalRepository.save(user);

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Unable to store tenant registration images. Please try again.",
                    e
            );
        }
    }

    // ==========================================
    // LOGIN AUTHENTICATION
    // ==========================================

    @Transactional(readOnly = true)
    public RentalUser authenticate(
            String email,
            String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException(
                    "Email and password are required.");
        }

        String normalizedEmail = email.trim().toLowerCase();

        RentalUser user = rentalRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password."));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException(
                    "Invalid email or password.");
        }

        if (user.getRole() == RentalUser.RentalRole.RENTAL_PROVIDER
                && user.getStatus()
                == RentalUser.RentalAccountStatus.PENDING) {

            throw new IllegalStateException(
                    "Your Rental Provider account is waiting for admin approval.");
        }

        if (user.getStatus()
                == RentalUser.RentalAccountStatus.REJECTED) {

            throw new IllegalStateException(
                    "Your account registration has been rejected.");
        }

        if (user.getStatus()
                != RentalUser.RentalAccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "Your account is not active.");
        }

        return user;
    }

    // ==========================================
    // RENTAL PROVIDER DASHBOARD
    // ==========================================

    @Transactional(readOnly = true)
    public Map<String, Object> getProviderDashboard(String email) {

        RentalUser provider = rentalRepository
                .findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Rental provider account not found."
                        )
                );

        if (provider.getRole()
                != RentalUser.RentalRole.RENTAL_PROVIDER
                || provider.getStatus()
                != RentalUser.RentalAccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "You are not authorized to access this dashboard."
            );
        }

        List<RentalProperty> properties =
                propertyRepository.findByProviderIdOrderByCreatedAtDesc(
                        provider.getId()
                );

        Map<String, Object> response = new HashMap<>();

        Map<String, Object> profile = new HashMap<>();

        profile.put("id", provider.getId());
        profile.put("fullName", provider.getFullName());
        profile.put("email", provider.getEmail());
        profile.put("phone", provider.getPhone());
        profile.put("status", provider.getStatus().name());

        response.put("profile", profile);

        List<Map<String, Object>> propertyList = new ArrayList<>();

        for (RentalProperty property : properties) {

            Map<String, Object> item = new HashMap<>();

            item.put("id", property.getId());
            item.put("propertyName", property.getPropertyName());
            item.put("propertyType", property.getPropertyType());

            item.put("bedrooms", property.getBedrooms());
            item.put("bathrooms", property.getBathrooms());

            item.put("availability", property.getAvailability());
            item.put("preferredTenant", property.getPreferredTenant());

            item.put("description", property.getPropertyDescription());
            item.put("amenities", property.getAmenities());

            item.put("address", property.getPropertyAddress());
            item.put("city", property.getPropertyCity());
            item.put("state", property.getPropertyState());
            item.put("pincode", property.getPropertyPincode());

            item.put("status", property.getStatus().name());
            item.put("adminRemarks", property.getAdminRemarks());

            item.put("createdAt", property.getCreatedAt());
            item.put("reviewedAt", property.getReviewedAt());

            item.put("hasIdentityDocument",
                    property.getIdentityDocumentPath() != null);

            item.put("hasOwnerPhoto",
                    property.getOwnerPhotoPath() != null);

            item.put("hasFrontPhoto",
                    property.getFrontPhotoPath() != null);

            item.put("hasInteriorPhoto1",
                    property.getInteriorPhoto1Path() != null);

            item.put("hasInteriorPhoto2",
                    property.getInteriorPhoto2Path() != null);

            propertyList.add(item);
        }

        response.put("properties", propertyList);
        response.put("totalProperties", propertyList.size());

        return response;
    }

    // ==========================================
    // TENANT - FETCH APPROVED RENTAL PROPERTIES
    // ==========================================

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getApprovedProperties() {

        List<RentalProperty> properties =
                propertyRepository.findByStatusOrderByCreatedAtDesc(
                        RentalProperty.PropertyStatus.APPROVED
                );

        List<Map<String, Object>> propertyList = new ArrayList<>();

        for (RentalProperty property : properties) {

            Map<String, Object> item = new HashMap<>();

            item.put("id", property.getId());

            item.put("propertyName", property.getPropertyName());
            item.put("propertyType", property.getPropertyType());

            item.put("bedrooms", property.getBedrooms());
            item.put("bathrooms", property.getBathrooms());

            item.put("availability", property.getAvailability());
            item.put("preferredTenant", property.getPreferredTenant());

            item.put("description", property.getPropertyDescription());
            item.put("amenities", property.getAmenities());

            item.put("address", property.getPropertyAddress());
            item.put("city", property.getPropertyCity());
            item.put("state", property.getPropertyState());
            item.put("pincode", property.getPropertyPincode());

            item.put("hasFrontPhoto",
                    property.getFrontPhotoPath() != null);

            item.put("hasInteriorPhoto1",
                    property.getInteriorPhoto1Path() != null);

            item.put("hasInteriorPhoto2",
                    property.getInteriorPhoto2Path() != null);

            item.put("createdAt", property.getCreatedAt());

            propertyList.add(item);
        }

        return propertyList;
    }

    // ==========================================
    // TENANT - SUBMIT ROOM RENTAL APPLICATION
    // ==========================================

    public Map<String, Object> submitRentalApplication(
            String tenantEmail,
            Long propertyId) {

        if (tenantEmail == null || tenantEmail.isBlank()) {
            throw new IllegalArgumentException(
                    "Tenant authentication is required.");
        }

        if (propertyId == null) {
            throw new IllegalArgumentException(
                    "Property ID is required.");
        }

        RentalUser tenant = rentalRepository
                .findByEmail(tenantEmail.trim().toLowerCase())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Tenant account not found."
                        )
                );

        if (tenant.getRole() != RentalUser.RentalRole.TENANT
                || tenant.getStatus()
                != RentalUser.RentalAccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "Only active tenants can apply for rental properties."
            );
        }

        RentalProperty property = propertyRepository
                .findById(propertyId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Property not found."
                        )
                );

        if (property.getStatus()
                != RentalProperty.PropertyStatus.APPROVED) {

            throw new IllegalStateException(
                    "This property is not available for applications."
            );
        }

        if (applicationRepository.existsByTenantIdAndPropertyId(
                tenant.getId(), property.getId())) {

            throw new IllegalStateException(
                    "You have already applied for this property."
            );
        }

        RentalApplication application = new RentalApplication();

        application.setTenant(tenant);
        application.setProperty(property);

        application.setApplicantName(tenant.getFullName());
        application.setApplicantEmail(tenant.getEmail());
        application.setApplicantPhone(tenant.getPhone());
        application.setTenantType(tenant.getTenantType());
        application.setApplicantAddress(tenant.getAddress());

        application.setProfilePhotoPath(tenant.getProfilePhoto());
        application.setIdentityDocumentPath(
                tenant.getIdentityDocument()
        );

        application.setStatus(ApplicationStatus.PENDING);

        RentalApplication savedApplication =
                applicationRepository.save(application);

        Map<String, Object> response = new HashMap<>();

        response.put("applicationId", savedApplication.getId());
        response.put("propertyId", property.getId());
        response.put("propertyName", property.getPropertyName());
        response.put("tenantName", tenant.getFullName());
        response.put("status", savedApplication.getStatus().name());

        response.put(
                "message",
                "Your rental application has been submitted for admin approval."
        );

        return response;
    }

    // ==========================================
// TENANT - FETCH MY RENTAL APPLICATIONS
// ==========================================

@Transactional(readOnly = true)
public List<Map<String, Object>> getTenantRentalApplications(
        String tenantEmail) {

    if (tenantEmail == null || tenantEmail.isBlank()) {
        throw new IllegalArgumentException(
                "Tenant authentication is required."
        );
    }

    RentalUser tenant = rentalRepository
            .findByEmail(tenantEmail.trim().toLowerCase())
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Tenant account not found."
                    )
            );

    if (tenant.getRole() != RentalUser.RentalRole.TENANT
            || tenant.getStatus()
            != RentalUser.RentalAccountStatus.ACTIVE) {

        throw new IllegalStateException(
                "Only active tenants can view their applications."
        );
    }

    List<RentalApplication> applications =
            applicationRepository
                    .findByTenantIdOrderBySubmittedAtDesc(
                            tenant.getId()
                    );

    List<Map<String, Object>> result = new ArrayList<>();

    for (RentalApplication application : applications) {

        RentalProperty property = application.getProperty();

        Map<String, Object> item = new HashMap<>();

        item.put("applicationId", application.getId());
        item.put("propertyId", property.getId());
        item.put("propertyName", property.getPropertyName());
        item.put("propertyType", property.getPropertyType());
        item.put("propertyCity", property.getPropertyCity());
        item.put("propertyState", property.getPropertyState());

        item.put("status", application.getStatus().name());
        item.put("submittedAt", application.getSubmittedAt());
        item.put("adminRemarks", application.getAdminRemarks());
        item.put("providerRemarks", application.getProviderRemarks());

        // Provider details are shared after admin approval.
        if (application.getStatus()
                != ApplicationStatus.PENDING) {

            RentalUser provider = property.getProvider();

            if (provider != null) {
                item.put("providerName", provider.getFullName());
                item.put("providerEmail", provider.getEmail());
                item.put("providerPhone", provider.getPhone());
            }
        }

        result.add(item);
    }

    return result;
}
    // ==========================================
    // PROVIDER - FETCH TENANT ROOM APPLICATIONS
    // ==========================================

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getProviderRoomApplications(
            String providerEmail) {

        if (providerEmail == null || providerEmail.isBlank()) {
            throw new IllegalArgumentException(
                    "Provider authentication is required.");
        }

        RentalUser provider = rentalRepository
                .findByEmail(providerEmail.trim().toLowerCase())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Rental provider account not found."));

        if (provider.getRole()
                != RentalUser.RentalRole.RENTAL_PROVIDER
                || provider.getStatus()
                != RentalUser.RentalAccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "You are not authorized to access room applications.");
        }

        List<RentalApplication> applications =
                applicationRepository
                        .findByProperty_Provider_EmailAndStatusOrderBySubmittedAtDesc(
                                provider.getEmail(),
                                ApplicationStatus.PENDING_PROVIDER
                        );

        List<Map<String, Object>> result = new ArrayList<>();

        for (RentalApplication application : applications) {

            RentalProperty property = application.getProperty();

            Map<String, Object> item = new HashMap<>();

            item.put("applicationId", application.getId());

            // Tenant details
            item.put("tenantName", application.getApplicantName());
            item.put("tenantEmail", application.getApplicantEmail());
            item.put("tenantPhone", application.getApplicantPhone());
            item.put("tenantType", application.getTenantType());
            item.put("tenantAddress", application.getApplicantAddress());

            item.put("hasProfilePhoto",
                    application.getProfilePhotoPath() != null);

            item.put("hasIdentityDocument",
                    application.getIdentityDocumentPath() != null);

            // Property details
            item.put("propertyId", property.getId());
            item.put("propertyName", property.getPropertyName());
            item.put("propertyCity", property.getPropertyCity());
            item.put("propertyState", property.getPropertyState());

            item.put("submittedAt", application.getSubmittedAt());
            item.put("status", application.getStatus().name());

            result.add(item);
        }

        return result;
    }



    // ==========================================
    // PROVIDER - FINAL ROOM APPLICATION REVIEW
    // ==========================================

    public Map<String, Object> reviewProviderRoomApplication(
            String providerEmail,
            Long applicationId,
            String decision,
            String remarks) {

        if (providerEmail == null || providerEmail.isBlank()) {
            throw new IllegalArgumentException(
                    "Provider authentication is required."
            );
        }

        RentalUser provider = rentalRepository
                .findByEmail(providerEmail.trim().toLowerCase())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Rental provider account not found."
                        )
                );

        if (provider.getRole()
                != RentalUser.RentalRole.RENTAL_PROVIDER
                || provider.getStatus()
                != RentalUser.RentalAccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "You are not authorized to review room applications."
            );
        }

        RentalApplication application =
                applicationRepository.findById(applicationId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Room application not found."
                                )
                        );

        // Verify that this property belongs to the logged-in provider
        RentalProperty property = application.getProperty();

        if (property.getProvider() == null
                || !property.getProvider().getEmail()
                        .equalsIgnoreCase(provider.getEmail())) {

            throw new IllegalStateException(
                    "You are not authorized to review this application."
            );
        }

        // Only admin-approved applications can be reviewed
        if (application.getStatus()
                != ApplicationStatus.PENDING_PROVIDER) {

            throw new IllegalStateException(
                    "This application is not waiting for provider approval."
            );
        }

        if (decision == null || decision.isBlank()) {
            throw new IllegalArgumentException(
                    "Please select an approval decision."
            );
        }

        String normalizedDecision =
                decision.trim().toUpperCase();

        if (!normalizedDecision.equals("APPROVE")
                && !normalizedDecision.equals("REJECT")) {

            throw new IllegalArgumentException(
                    "Invalid approval decision."
            );
        }

        if (normalizedDecision.equals("REJECT")
                && (remarks == null || remarks.isBlank())) {

            throw new IllegalArgumentException(
                    "Please provide a reason for rejecting this tenant."
            );
        }

        if (normalizedDecision.equals("APPROVE")) {

            application.setStatus(
                    ApplicationStatus.APPROVED
            );

        } else {

            application.setStatus(
                    ApplicationStatus.PROVIDER_REJECTED
            );
        }

        application.setProviderRemarks(
                remarks == null ? "" : remarks.trim()
        );

        application.setProviderReviewedAt(
                java.time.LocalDateTime.now()
        );
        application.setProviderDecisionRead(false);
        applicationRepository.save(application);

        Map<String, Object> response = new HashMap<>();

        response.put("success", true);
        response.put(
                "applicationId",
                application.getId()
        );
        response.put(
                "status",
                application.getStatus().name()
        );
        response.put(
                "message",
                normalizedDecision.equals("APPROVE")
                        ? "Tenant approved successfully."
                        : "Tenant application rejected."
        );

        return response;
    }



    // ==========================================
    // TENANT - FETCH UNREAD PROVIDER NOTIFICATIONS
    // ==========================================

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getTenantUnreadNotifications(
            String tenantEmail) {

        if (tenantEmail == null || tenantEmail.isBlank()) {
            throw new IllegalArgumentException(
                    "Tenant authentication is required.");
        }

        RentalUser tenant = rentalRepository
                .findByEmail(tenantEmail.trim().toLowerCase())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Tenant account not found."));

        if (tenant.getRole() != RentalUser.RentalRole.TENANT
                || tenant.getStatus()
                != RentalUser.RentalAccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "You are not authorized to view notifications.");
        }

        List<RentalApplication> applications =
                applicationRepository
                        .findByTenantIdOrderBySubmittedAtDesc(
                                tenant.getId());

        List<Map<String, Object>> notifications =
                new ArrayList<>();

        for (RentalApplication application : applications) {

            boolean finalDecision =
                    application.getStatus() == ApplicationStatus.APPROVED
                    || application.getStatus()
                    == ApplicationStatus.PROVIDER_REJECTED;

            if (!finalDecision || application.isProviderDecisionRead()) {
                continue;
            }

            Map<String, Object> item = new HashMap<>();

            item.put("applicationId", application.getId());
            item.put("propertyName",
                    application.getProperty().getPropertyName());
            item.put("status", application.getStatus().name());
            item.put("providerRemarks",
                    application.getProviderRemarks());
            item.put("providerReviewedAt",
                    application.getProviderReviewedAt());

            item.put(
                    "message",
                    application.getStatus() == ApplicationStatus.APPROVED
                            ? "Your room application has been approved by the Rental Provider."
                            : "Your room application has been rejected by the Rental Provider."
            );

            notifications.add(item);
        }

        return notifications;
    }

    @Transactional
public void markTenantNotificationRead(String tenantEmail, Long applicationId) {

    if (tenantEmail == null || tenantEmail.isBlank()) {
        throw new IllegalArgumentException(
            "Tenant authentication is required."
        );
    }

    RentalUser tenant = rentalRepository
        .findByEmail(tenantEmail.trim().toLowerCase())
        .orElseThrow(() -> new IllegalArgumentException(
            "Tenant account not found."
        ));

    if (tenant.getRole() != RentalUser.RentalRole.TENANT
            || tenant.getStatus() != RentalUser.RentalAccountStatus.ACTIVE) {
        throw new IllegalStateException(
            "You are not authorized to update notifications."
        );
    }

    RentalApplication application = applicationRepository
        .findById(applicationId)
        .orElseThrow(() -> new IllegalArgumentException(
            "Application not found."
        ));

    // Ensure the application belongs to this tenant
    if (!application.getTenant().getId().equals(tenant.getId())) {
        throw new IllegalStateException(
            "You cannot update another tenant's notification."
        );
    }

    // Only final provider decisions can be marked as read
    if (application.getStatus() != ApplicationStatus.APPROVED
            && application.getStatus() != ApplicationStatus.PROVIDER_REJECTED) {
        throw new IllegalStateException(
            "This application has no final provider decision."
        );
    }

    application.setProviderDecisionRead(true);
    applicationRepository.save(application);
}
    // ==========================================
    // IMAGE VALIDATION
    // ==========================================

    private void validateImage(
            MultipartFile file,
            String fieldName) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    fieldName + " is required.");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    fieldName + " must not exceed 5 MB.");
        }

        String contentType = file.getContentType();

        if (contentType == null
                || !(contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png")
                || contentType.equalsIgnoreCase("image/webp"))) {

            throw new IllegalArgumentException(
                    fieldName + " must be JPG, PNG, or WEBP.");
        }
    }

    // ==========================================
    // SAVE IMAGE WITH GENERATED FILENAME
    // ==========================================

    private String saveImage(MultipartFile file)
            throws IOException {

        Path directory = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(directory);

        String originalName = file.getOriginalFilename();

        String extension = ".jpg";

        if (originalName != null
                && originalName.lastIndexOf('.') >= 0) {

            String suppliedExtension = originalName
                    .substring(originalName.lastIndexOf('.'))
                    .toLowerCase();

            if (suppliedExtension.matches(
                    "\\.(jpg|jpeg|png|webp)")) {

                extension = suppliedExtension;
            }
        }

        String filename = UUID.randomUUID() + extension;

        Path destination = directory.resolve(filename).normalize();

        if (!destination.startsWith(directory)) {
            throw new IOException(
                    "Invalid image destination.");
        }

        file.transferTo(destination);

        return destination.toString();
    }

    // ==========================================
    // PROPERTY VALIDATION
    // ==========================================

    private void validateProperty(
            String propertyName,
            String propertyType,
            Integer bedrooms,
            Integer bathrooms,
            String availability,
            String description,
            String address,
            String city,
            String state,
            String pincode) {

        if (isBlank(propertyName)
                || isBlank(propertyType)
                || bedrooms == null || bedrooms < 0
                || bathrooms == null || bathrooms < 0
                || isBlank(availability)
                || isBlank(description)
                || isBlank(address)
                || isBlank(city)
                || isBlank(state)
                || pincode == null
                || !pincode.trim().matches("[0-9]{6}")) {

            throw new IllegalArgumentException(
                    "Please provide all required property details correctly.");
        }
    }

    // ==========================================
    // COMMON VALIDATION
    // ==========================================

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private void validateRegistration(
            String fullName,
            String email,
            String phone,
            String password) {

        if (isBlank(fullName)) {
            throw new IllegalArgumentException(
                    "Full name is required.");
        }

        if (email == null || email.isBlank()
                || !email.trim().matches(
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {

            throw new IllegalArgumentException(
                    "Please enter a valid email address.");
        }

        if (phone == null
                || !phone.trim().matches("[6-9][0-9]{9}")) {

            throw new IllegalArgumentException(
                    "Please enter a valid 10-digit Indian mobile number.");
        }

        if (password == null || password.length() < 8
                || !password.matches(".*[A-Za-z].*")
                || !password.matches(".*[0-9].*")) {

            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters, including a letter and a number.");
        }
    }
}
