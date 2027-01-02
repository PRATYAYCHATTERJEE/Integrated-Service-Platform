
package com.isp.platform.domestichelp.service;

import com.isp.platform.domestichelp.entity.DomesticUser;
import com.isp.platform.domestichelp.entity.DomesticUser.AccountStatus;
import com.isp.platform.domestichelp.entity.DomesticUser.DomesticRole;
import com.isp.platform.domestichelp.repository.DomesticUserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional
public class DomesticHelpService {

    private final DomesticUserRepository domesticUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${domestichelp.upload.directory:uploads/domestichelp}")
    private String uploadDirectory;

    public DomesticHelpService(
            DomesticUserRepository domesticUserRepository,
            PasswordEncoder passwordEncoder) {

        this.domesticUserRepository = domesticUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // DOMESTIC WORKER REGISTRATION
    // ==========================================

    public DomesticUser registerWorker(
            String fullName,
            String email,
            String phone,
            LocalDate dateOfBirth,
            String gender,
            MultipartFile profilePhoto,
            Integer experienceYears,
            String availability,
            String primaryService,
            String additionalSkills,
            String address,
            String city,
            String state,
            String pincode,
            String password) {

        validateRegistration(
                fullName,
                email,
                phone,
                dateOfBirth,
                gender,
                experienceYears,
                availability,
                primaryService,
                address,
                city,
                state,
                pincode,
                password
        );

        String normalizedEmail = email.trim().toLowerCase();

        if (domesticUserRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists."
            );
        }

        validateImage(profilePhoto);

        try {

            DomesticUser worker = new DomesticUser();

            worker.setFullName(fullName.trim());
            worker.setEmail(normalizedEmail);
            worker.setPhone(phone.trim());
            worker.setDateOfBirth(dateOfBirth);
            worker.setGender(gender.trim().toUpperCase());

            worker.setProfilePhotoPath(saveImage(profilePhoto));

            worker.setExperienceYears(experienceYears);
            worker.setAvailability(availability.trim());
            worker.setPrimaryService(primaryService.trim());

            worker.setAdditionalSkills(
                    additionalSkills == null
                            ? ""
                            : additionalSkills.trim()
            );

            worker.setAddress(address.trim());
            worker.setCity(city.trim());
            worker.setState(state.trim());
            worker.setPincode(pincode.trim());

            worker.setPassword(passwordEncoder.encode(password));

            worker.setRole(DomesticRole.DOMESTIC_WORKER);

            // Worker must wait for admin approval.
            worker.setStatus(AccountStatus.PENDING);

            return domesticUserRepository.save(worker);

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Unable to store profile photo. Please try again.",
                    e
            );
        }
    }

    // ==========================================
    // DOMESTIC OWNER REGISTRATION
    // ==========================================

    public DomesticUser registerOwner(
            String fullName,
            String email,
            String phone,
            LocalDate dateOfBirth,
            String gender,
            MultipartFile profilePhoto,
            String householdType,
            String preferredWorker,
            String workerTypes,
            String additionalRequirements,
            String address,
            String city,
            String state,
            String pincode,
            String password) {

        if (isBlank(fullName) || fullName.trim().length() < 3) {
            throw new IllegalArgumentException("Please enter a valid full name.");
        }
        if (email == null || email.isBlank()
                || !email.trim().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (phone == null || !phone.trim().matches("[6-9][0-9]{9}")) {
            throw new IllegalArgumentException("Please enter a valid 10-digit Indian mobile number.");
        }
        if (dateOfBirth == null || dateOfBirth.isAfter(LocalDate.now())
                || Period.between(dateOfBirth, LocalDate.now()).getYears() < 18) {
            throw new IllegalArgumentException("Household Owner must be at least 18 years old.");
        }
        if (isBlank(gender) || isBlank(householdType) || isBlank(preferredWorker)) {
            throw new IllegalArgumentException("Please complete all required household details.");
        }
        if (isBlank(workerTypes)) {
            throw new IllegalArgumentException("Please select at least one worker type.");
        }
        if (isBlank(address) || isBlank(city) || isBlank(state)) {
            throw new IllegalArgumentException("Complete address details are required.");
        }
        if (pincode == null || !pincode.trim().matches("[0-9]{6}")) {
            throw new IllegalArgumentException("Please enter a valid 6-digit PIN code.");
        }
        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException("Password must contain at least 8 characters.");
        }

        String normalizedEmail = email.trim().toLowerCase();
        if (domesticUserRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        String photoPath = null;
        if (profilePhoto != null && !profilePhoto.isEmpty()) {
            validateImage(profilePhoto);
            try {
                photoPath = saveImage(profilePhoto);
            } catch (IOException e) {
                throw new IllegalStateException("Unable to store profile photo. Please try again.", e);
            }
        }

        DomesticUser owner = new DomesticUser();
        owner.setFullName(fullName.trim());
        owner.setEmail(normalizedEmail);
        owner.setPhone(phone.trim());
        owner.setDateOfBirth(dateOfBirth);
        owner.setGender(gender.trim().toUpperCase());
        owner.setProfilePhotoPath(photoPath);
        owner.setHouseholdType(householdType.trim().toUpperCase());
        owner.setPreferredWorker(preferredWorker.trim().toUpperCase());
        owner.setWorkerTypes(workerTypes.trim());
        owner.setAdditionalRequirements(
                additionalRequirements == null ? "" : additionalRequirements.trim());
        owner.setAddress(address.trim());
        owner.setCity(city.trim());
        owner.setState(state.trim());
        owner.setPincode(pincode.trim());
        owner.setPassword(passwordEncoder.encode(password));
        owner.setRole(DomesticRole.DOMESTIC_OWNER);

        // Household owners can use the platform immediately after registration.
        owner.setStatus(AccountStatus.ACTIVE);

        return domesticUserRepository.save(owner);
    }

    // ==========================================
    // ==========================================
    // HOUSEHOLD OWNER - LIST APPROVED WORKERS
    // ==========================================

    @Transactional(readOnly = true)
    public java.util.List<DomesticUser> getAvailableWorkers() {
        return domesticUserRepository.findByRoleAndStatusOrderByCreatedAtDesc(
                DomesticRole.DOMESTIC_WORKER,
                AccountStatus.ACTIVE
        );
    }

    // ADMIN - LIST DOMESTIC WORKER APPLICATIONS
    // ==========================================

    @Transactional(readOnly = true)
    public java.util.List<DomesticUser> getWorkerApplications() {
        return domesticUserRepository.findByRoleOrderByCreatedAtDesc(
                DomesticRole.DOMESTIC_WORKER
        );
    }

    // ==========================================
    // DOMESTIC WORKER AUTHENTICATION
    // ==========================================

    @Transactional(readOnly = true)
    public DomesticUser authenticateWorker(
            String email,
            String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException(
                    "Email and password are required."
            );
        }

        String normalizedEmail = email.trim().toLowerCase();

        DomesticUser worker = domesticUserRepository
                .findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password."
                ));

        // Verify account role
        if (worker.getRole() != DomesticRole.DOMESTIC_WORKER) {

            throw new IllegalArgumentException(
                    "This account is not registered as a Domestic Worker."
            );
        }

        // Verify password
        if (!passwordEncoder.matches(
                password,
                worker.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password."
            );
        }

        // Check admin approval status
        if (worker.getStatus() == AccountStatus.PENDING) {

            throw new IllegalStateException(
                    "Your application is waiting for admin approval."
            );
        }

        if (worker.getStatus() == AccountStatus.REJECTED) {

            throw new IllegalStateException(
                    "Your Domestic Worker application has been rejected."
            );
        }

        if (worker.getStatus() != AccountStatus.ACTIVE) {

            throw new IllegalStateException(
                    "Your account is not active."
            );
        }

        return worker;
    }

    // ==========================================
    // DOMESTIC OWNER AUTHENTICATION
    // ==========================================

    @Transactional(readOnly = true)
    public DomesticUser authenticateOwner(String email, String password) {
        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            throw new IllegalArgumentException("Email and password are required.");
        }

        String normalizedEmail = email.trim().toLowerCase();
        DomesticUser owner = domesticUserRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (owner.getRole() != DomesticRole.DOMESTIC_OWNER) {
            throw new IllegalArgumentException("This account is not registered as a Domestic Owner.");
        }
        if (!passwordEncoder.matches(password, owner.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }
        if (owner.getStatus() != AccountStatus.ACTIVE) {
            throw new IllegalStateException("Your Domestic Owner account is not active.");
        }
        return owner;
    }

    // ==========================================
    // ADMIN - APPROVE OR REJECT WORKER
    // ==========================================

    public Map<String, Object> reviewWorkerApplication(
            Long workerId,
            String decision,
            String remarks) {

        if (workerId == null) {
            throw new IllegalArgumentException(
                    "Worker ID is required."
            );
        }

        DomesticUser worker = domesticUserRepository.findById(workerId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Domestic Worker application not found."
                ));

        if (worker.getRole() != DomesticRole.DOMESTIC_WORKER) {
            throw new IllegalArgumentException(
                    "This account is not a Domestic Worker."
            );
        }

        if (worker.getStatus() != AccountStatus.PENDING) {
            throw new IllegalStateException(
                    "This application has already been reviewed."
            );
        }

        if (decision == null || decision.isBlank()) {
            throw new IllegalArgumentException(
                    "Please select an approval decision."
            );
        }

        String normalizedDecision = decision.trim().toUpperCase();

        if (!normalizedDecision.equals("APPROVE")
                && !normalizedDecision.equals("REJECT")) {

            throw new IllegalArgumentException(
                    "Invalid approval decision."
            );
        }

        if (normalizedDecision.equals("REJECT")
                && (remarks == null || remarks.isBlank())) {

            throw new IllegalArgumentException(
                    "Please provide a reason for rejection."
            );
        }

        if (normalizedDecision.equals("APPROVE")) {
            worker.setStatus(AccountStatus.ACTIVE);
        } else {
            worker.setStatus(AccountStatus.REJECTED);
        }

        worker.setAdminRemarks(
                remarks == null ? "" : remarks.trim()
        );

        worker.setReviewedAt(LocalDateTime.now());

        domesticUserRepository.save(worker);

        Map<String, Object> response = new HashMap<>();

        response.put("success", true);
        response.put("workerId", worker.getId());
        response.put("status", worker.getStatus().name());

        response.put(
                "message",
                normalizedDecision.equals("APPROVE")
                        ? "Domestic Worker approved successfully."
                        : "Domestic Worker application rejected."
        );

        return response;
    }

    // ==========================================
    // IMAGE VALIDATION
    // ==========================================

    private void validateImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Profile photo is required."
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Profile photo must not exceed 5 MB."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null
                || !(contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png")
                || contentType.equalsIgnoreCase("image/webp"))) {

            throw new IllegalArgumentException(
                    "Profile photo must be JPG, PNG, or WEBP."
            );
        }
    }

    // ==========================================
    // SAVE PROFILE PHOTO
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
            throw new IOException("Invalid image destination.");
        }

        file.transferTo(destination);

        return destination.toString();
    }

    // ==========================================
    // REGISTRATION VALIDATION
    // ==========================================

    private void validateRegistration(
            String fullName,
            String email,
            String phone,
            LocalDate dateOfBirth,
            String gender,
            Integer experienceYears,
            String availability,
            String primaryService,
            String address,
            String city,
            String state,
            String pincode,
            String password) {

        if (isBlank(fullName)) {
            throw new IllegalArgumentException(
                    "Full name is required."
            );
        }

        if (email == null || email.isBlank()
                || !email.trim().matches(
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {

            throw new IllegalArgumentException(
                    "Please enter a valid email address."
            );
        }

        if (phone == null
                || !phone.trim().matches("[6-9][0-9]{9}")) {

            throw new IllegalArgumentException(
                    "Please enter a valid 10-digit Indian mobile number."
            );
        }

        if (dateOfBirth == null
                || dateOfBirth.isAfter(LocalDate.now())
                || Period.between(
                        dateOfBirth,
                        LocalDate.now()
                ).getYears() < 18) {

            throw new IllegalArgumentException(
                    "Domestic Worker must be at least 18 years old."
            );
        }

        if (isBlank(gender)) {
            throw new IllegalArgumentException(
                    "Please select your gender."
            );
        }

        if (experienceYears == null || experienceYears < 0) {
            throw new IllegalArgumentException(
                    "Please enter valid work experience."
            );
        }

        if (isBlank(availability)) {
            throw new IllegalArgumentException(
                    "Availability is required."
            );
        }

        if (isBlank(primaryService)) {
            throw new IllegalArgumentException(
                    "Please select your primary service."
            );
        }

        if (isBlank(address)
                || isBlank(city)
                || isBlank(state)) {

            throw new IllegalArgumentException(
                    "Complete address details are required."
            );
        }

        if (pincode == null
                || !pincode.trim().matches("[0-9]{6}")) {

            throw new IllegalArgumentException(
                    "Please enter a valid 6-digit PIN code."
            );
        }

        if (password == null
                || password.length() < 8
                || !password.matches(".*[A-Za-z].*")
                || !password.matches(".*[0-9].*")) {

            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters, including a letter and a number."
            );
        }
    }

    // ==========================================
    // COMMON VALIDATION HELPER
    // ==========================================

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
