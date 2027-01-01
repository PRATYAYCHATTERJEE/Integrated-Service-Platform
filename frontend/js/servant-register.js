// ==========================================
// SERVICEHUB - DOMESTIC WORKER REGISTRATION
// Frontend validation + Spring Boot integration
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("servantRegisterForm");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const phoneInput = document.getElementById("phone");
    const pincodeInput = document.getElementById("pincode");
    const dateOfBirthInput = document.getElementById("dateOfBirth");
    const profilePhotoInput = document.getElementById("profilePhoto");
    const registerMessage = document.getElementById("registerMessage");
    const submitButton = registerForm.querySelector('button[type="submit"]');

    const API_URL = "http://localhost:8080/api/domestic-help/worker/register";

    // Convert the form's experience range into the integer expected by the backend.
    const experienceYearsMap = {
        FRESHER: 0,
        LESS_THAN_1_YEAR: 0,
        "1_TO_3_YEARS": 2,
        "3_TO_5_YEARS": 4,
        MORE_THAN_5_YEARS: 6
    };

    // ==========================================
    // PASSWORD SHOW / HIDE
    // ==========================================

    document.querySelectorAll(".password-toggle").forEach(button => {
        button.addEventListener("click", function () {
            const input = document.getElementById(this.dataset.target);
            if (!input) return;

            const showPassword = input.type === "password";
            input.type = showPassword ? "text" : "password";
            this.innerHTML = showPassword
                ? '<i class="fa-regular fa-eye-slash"></i>'
                : '<i class="fa-regular fa-eye"></i>';

            this.setAttribute(
                "aria-label",
                showPassword ? "Hide password" : "Show password"
            );
        });
    });

    // ==========================================
    // PHONE NUMBER VALIDATION
    // ==========================================

    phoneInput.addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "").slice(0, 10);
    });

    // ==========================================
    // PIN CODE VALIDATION
    // ==========================================

    pincodeInput.addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "").slice(0, 6);
    });

    // ==========================================
    // DATE OF BIRTH - MINIMUM AGE 18
    // ==========================================

    const today = new Date();
    const maximumDate = new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate()
    );

    dateOfBirthInput.max = [
        maximumDate.getFullYear(),
        String(maximumDate.getMonth() + 1).padStart(2, "0"),
        String(maximumDate.getDate()).padStart(2, "0")
    ].join("-");

    // ==========================================
    // PROFILE PHOTO VALIDATION
    // ==========================================

    profilePhotoInput.addEventListener("change", function () {
        const file = this.files[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        const maxSize = 5 * 1024 * 1024;

        if (!allowedTypes.includes(file.type)) {
            this.value = "";
            showMessage("Please upload a JPG, PNG or WEBP image.", "error");
            return;
        }

        if (file.size > maxSize) {
            this.value = "";
            showMessage("Profile photo must be smaller than 5 MB.", "error");
            return;
        }

        clearMessage();
    });

    // ==========================================
    // FORM SUBMISSION - SPRING BOOT API
    // ==========================================

    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        clearMessage();

        const phone = phoneInput.value.trim();
        const pincode = pincodeInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        const dateOfBirth = new Date(dateOfBirthInput.value);

        if (!/^[6-9]\d{9}$/.test(phone)) {
            showMessage("Please enter a valid 10-digit Indian mobile number.", "error");
            phoneInput.focus();
            return;
        }

        if (!/^[1-9][0-9]{5}$/.test(pincode)) {
            showMessage("Please enter a valid 6-digit PIN code.", "error");
            pincodeInput.focus();
            return;
        }

        if (!dateOfBirthInput.value || isNaN(dateOfBirth.getTime())) {
            showMessage("Please enter a valid date of birth.", "error");
            dateOfBirthInput.focus();
            return;
        }

        let age = todayAge(dateOfBirth);
        if (age < 18) {
            showMessage("You must be at least 18 years old to register.", "error");
            dateOfBirthInput.focus();
            return;
        }

        if (password.length < 8) {
            showMessage("Password must contain at least 8 characters.", "error");
            passwordInput.focus();
            return;
        }

        if (!passwordInput.value.match(/[A-Za-z]/) || !passwordInput.value.match(/[0-9]/)) {
            showMessage("Password must contain at least one letter and one number.", "error");
            passwordInput.focus();
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Password and confirm password do not match.", "error");
            confirmPasswordInput.focus();
            return;
        }

        if (!profilePhotoInput.files || !profilePhotoInput.files[0]) {
            showMessage("Please upload your profile photo.", "error");
            profilePhotoInput.focus();
            return;
        }

        if (!registerForm.checkValidity()) {
            registerForm.reportValidity();
            return;
        }

        const experienceValue = document.getElementById("experience").value;
        const experienceYears = experienceYearsMap[experienceValue];

        if (experienceYears === undefined) {
            showMessage("Please select your work experience.", "error");
            document.getElementById("experience").focus();
            return;
        }

        const formData = new FormData();
        formData.append("fullName", document.getElementById("fullName").value.trim());
        formData.append("email", document.getElementById("email").value.trim());
        formData.append("phone", phone);
        formData.append("dateOfBirth", document.getElementById("dateOfBirth").value);
        formData.append("gender", document.getElementById("gender").value);
        formData.append("profilePhoto", profilePhotoInput.files[0]);
        formData.append("experienceYears", String(experienceYears));
        formData.append("availability", document.getElementById("availability").value);
        formData.append("primaryService", document.getElementById("services").value);
        formData.append("additionalSkills", document.getElementById("otherSkills").value.trim());
        formData.append("address", document.getElementById("address").value.trim());
        formData.append("city", document.getElementById("city").value.trim());
        formData.append("state", document.getElementById("state").value.trim());
        formData.append("pincode", pincode);
        formData.append("password", password);

        submitButton.disabled = true;
        const originalButtonContent = submitButton.innerHTML;
        submitButton.textContent = "Creating Account...";

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                body: formData
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok || result.success !== true) {
                throw new Error(result.message || "Registration failed. Please try again.");
            }

            showMessage(
                result.message || "Registration submitted successfully. Please wait for admin approval.",
                "success"
            );

            registerForm.reset();

        } catch (error) {
            console.error("Domestic worker registration error:", error);

            if (error instanceof TypeError) {
                showMessage(
                    "Unable to connect to the server. Make sure Spring Boot is running on port 8080.",
                    "error"
                );
            } else {
                showMessage(error.message || "Something went wrong. Please try again.", "error");
            }
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonContent;
        }
    });

    function todayAge(dateOfBirth) {
        const now = new Date();
        let age = now.getFullYear() - dateOfBirth.getFullYear();
        const monthDifference = now.getMonth() - dateOfBirth.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 && now.getDate() < dateOfBirth.getDate())
        ) {
            age--;
        }

        return age;
    }

    // ==========================================
    // MESSAGE HELPERS
    // ==========================================

    function showMessage(message, type) {
        registerMessage.textContent = message;
        registerMessage.className = "register-message " + type;
        registerMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    function clearMessage() {
        registerMessage.textContent = "";
        registerMessage.className = "register-message";
    }

});
