
package com.isp.platform.rental.service;

import com.isp.platform.rental.entity.RentalUser;
import com.isp.platform.rental.entity.RentalProperty;
import com.isp.platform.rental.repository.RentalRepository;
import com.isp.platform.rental.repository.RentalPropertyRepository;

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

@Service
@Transactional
public class RentalService {

    private final RentalRepository rentalRepository;
    private final RentalPropertyRepository propertyRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${rental.upload.directory:uploads/rental}")
    private String uploadDirectory;

    public RentalService(
            RentalRepository rentalRepository,
            RentalPropertyRepository propertyRepository,
            PasswordEncoder passwordEncoder) {

        this.rentalRepository = rentalRepository;
        this.propertyRepository = propertyRepository;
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

        // Validate all five uploaded images
        validateImage(identityDocument, "Identity document");
        validateImage(ownerPhoto, "Owner photo");
        validateImage(frontPhoto, "Front property photo");
        validateImage(interiorPhoto1, "First interior photo");
        validateImage(interiorPhoto2, "Second interior photo");

        try {

            // Create provider account
            RentalUser user = new RentalUser();

            user.setFullName(fullName.trim());
            user.setEmail(normalizedEmail);
            user.setPhone(phone.trim());
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(RentalUser.RentalRole.RENTAL_PROVIDER);
            user.setStatus(RentalUser.RentalAccountStatus.PENDING);

            user = rentalRepository.save(user);

            // Store all five uploaded images
            String identityDocumentPath =
                    saveImage(identityDocument);

            String ownerPhotoPath =
                    saveImage(ownerPhoto);

            String frontPhotoPath =
                    saveImage(frontPhoto);

            String interiorPhoto1Path =
                    saveImage(interiorPhoto1);

            String interiorPhoto2Path =
                    saveImage(interiorPhoto2);

            // Create property record
            RentalProperty property = new RentalProperty();

            property.setProvider(user);

            // Provider information
            property.setOwnerIdentity(ownerIdentity);
            property.setIdentityDocumentPath(identityDocumentPath);
            property.setOwnerAddress(ownerAddress);
            property.setAlternatePhone(alternatePhone);
            property.setOwnerPhotoPath(ownerPhotoPath);

            // Property information
            property.setPropertyName(propertyName.trim());
            property.setPropertyType(propertyType.trim());
            property.setBedrooms(bedrooms);
            property.setBathrooms(bathrooms);
            property.setAvailability(availability.trim());
            property.setPreferredTenant(preferredTenant);
            property.setPropertyDescription(
                    propertyDescription.trim());

            property.setAmenities(
                    amenities == null
                            ? ""
                            : String.join(", ", amenities)
            );

            // Property photographs
            property.setFrontPhotoPath(frontPhotoPath);
            property.setInteriorPhoto1Path(interiorPhoto1Path);
            property.setInteriorPhoto2Path(interiorPhoto2Path);

            // Property address
            property.setPropertyAddress(propertyAddress.trim());
            property.setPropertyCity(propertyCity.trim());
            property.setPropertyState(propertyState.trim());
            property.setPropertyPincode(propertyPincode.trim());

            // Property requires separate admin approval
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
            String password) {

        validateRegistration(fullName, email, phone, password);

        String normalizedEmail = email.trim().toLowerCase();

        if (rentalRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists.");
        }

        RentalUser user = new RentalUser();

        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPhone(phone.trim());
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(RentalUser.RentalRole.TENANT);
        user.setStatus(RentalUser.RentalAccountStatus.ACTIVE);

        return rentalRepository.save(user);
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
