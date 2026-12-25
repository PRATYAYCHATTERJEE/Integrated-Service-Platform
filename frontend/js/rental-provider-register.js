
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("rentalProviderForm");
    const progressBar = document.getElementById("progressBar");
    const progressText = document.getElementById("progressText");
    const formMessage = document.getElementById("formMessage");
    const submitButton = document.getElementById("submitButton");

    const API_URL = "http://localhost:8080/api/rental/provider/register";
    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    const imageFields = [
        { input: "ownerPhoto", preview: "ownerPhotoPreview" },
        { input: "frontPhoto", preview: "frontPhotoPreview" },
        { input: "interiorPhoto1", preview: "interiorPhoto1Preview" },
        { input: "interiorPhoto2", preview: "interiorPhoto2Preview" }
    ];

    const requiredFields = [
        "ownerName",
        "ownerEmail",
        "ownerPhone",
        "ownerIdentity",
        "ownerAddress",
        "propertyName",
        "propertyType",
        "bedrooms",
        "bathrooms",
        "availability",
        "propertyDescription",
        "propertyAddress",
        "propertyCity",
        "propertyState",
        "propertyPincode",
        "password",
        "confirmPassword"
    ];

    // --------------------------------
    // PROGRESS BAR
    // --------------------------------

    function updateProgress() {
        let completed = 0;
        const total = requiredFields.length + imageFields.length + 1;

        requiredFields.forEach(id => {
            const field = document.getElementById(id);

            if (field && field.value.trim() !== "") {
                completed++;
            }
        });

        imageFields.forEach(item => {
            const field = document.getElementById(item.input);

            if (field && field.files.length > 0) {
                completed++;
            }
        });

        if (document.getElementById("agreeTerms").checked) {
            completed++;
        }

        const percentage = Math.round((completed / total) * 100);

        progressBar.style.width = percentage + "%";
        progressText.textContent = percentage + "% completed";
    }

    form.addEventListener("input", updateProgress);
    form.addEventListener("change", updateProgress);

    // --------------------------------
    // IMAGE PREVIEWS
    // --------------------------------

    function formatFileSize(bytes) {
        return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    }

    function showImagePreview(inputId, previewId) {

        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        input.addEventListener("change", () => {

            preview.innerHTML = "";
            preview.classList.remove("visible");

            if (!input.files || !input.files[0]) {
                updateProgress();
                return;
            }

            const file = input.files[0];

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {
                showMessage(
                    "Please upload a JPG, PNG or WEBP image.",
                    "error"
                );

                input.value = "";
                updateProgress();
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                showMessage(
                    "Image size must not exceed 5MB.",
                    "error"
                );

                input.value = "";
                updateProgress();
                return;
            }

            const imageURL = URL.createObjectURL(file);

            const image = document.createElement("img");
            image.src = imageURL;
            image.alt = "Uploaded image preview";

            const info = document.createElement("div");
            info.className = "preview-info";

            const fileName = document.createElement("strong");
            fileName.textContent = file.name;

            const fileSize = document.createElement("span");
            fileSize.textContent = formatFileSize(file.size);

            info.appendChild(fileName);
            info.appendChild(fileSize);

            preview.appendChild(image);
            preview.appendChild(info);
            preview.classList.add("visible");

            clearMessage();
            updateProgress();
        });
    }

    imageFields.forEach(item => {
        showImagePreview(item.input, item.preview);
    });

    // --------------------------------
    // PASSWORD VISIBILITY
    // --------------------------------

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const input = document.getElementById(button.dataset.target);

            if (input.type === "password") {
                input.type = "text";
                button.textContent = "Hide";
            } else {
                input.type = "password";
                button.textContent = "Show";
            }
        });
    });

    // --------------------------------
    // MESSAGE HANDLING
    // --------------------------------

    function showMessage(message, type) {

        formMessage.textContent = message;
        formMessage.className = "form-message " + type;

        formMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    function clearMessage() {
        formMessage.textContent = "";
        formMessage.className = "form-message";
    }

    // --------------------------------
    // VALIDATION
    // --------------------------------

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidPhone(phone) {
        return /^[6-9]\d{9}$/.test(phone);
    }

    function validateImages() {

        for (const item of imageFields) {

            const input = document.getElementById(item.input);

            if (!input.files || input.files.length === 0) {
                showMessage(
                    "Please upload all four required photographs.",
                    "error"
                );

                input.focus();
                return false;
            }

            const file = input.files[0];

            if (file.size > MAX_FILE_SIZE) {
                showMessage(
                    "Each photograph must be smaller than 5MB.",
                    "error"
                );

                input.focus();
                return false;
            }

            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                showMessage(
                    "Only JPG, PNG and WEBP photographs are allowed.",
                    "error"
                );

                input.focus();
                return false;
            }
        }

        return true;
    }

    function validateForm() {

        for (const id of requiredFields) {

            const field = document.getElementById(id);

            if (!field.value.trim()) {
                showMessage(
                    "Please complete all required fields.",
                    "error"
                );

                field.focus();
                return false;
            }
        }

        const email = document.getElementById("ownerEmail").value.trim();
        const phone = document.getElementById("ownerPhone").value.trim();

        const alternatePhone =
            document.getElementById("ownerAlternatePhone").value.trim();

        const pincode =
            document.getElementById("propertyPincode").value.trim();

        if (!isValidEmail(email)) {
            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            document.getElementById("ownerEmail").focus();
            return false;
        }

        if (!isValidPhone(phone)) {
            showMessage(
                "Please enter a valid 10-digit Indian mobile number.",
                "error"
            );

            document.getElementById("ownerPhone").focus();
            return false;
        }

        if (alternatePhone && !isValidPhone(alternatePhone)) {
            showMessage(
                "Please enter a valid alternate mobile number.",
                "error"
            );

            document.getElementById("ownerAlternatePhone").focus();
            return false;
        }

        if (!/^\d{6}$/.test(pincode)) {
            showMessage(
                "Please enter a valid 6-digit PIN code.",
                "error"
            );

            document.getElementById("propertyPincode").focus();
            return false;
        }

        const bedrooms =
            Number(document.getElementById("bedrooms").value);

        const bathrooms =
            Number(document.getElementById("bathrooms").value);

        if (!Number.isInteger(bedrooms) || bedrooms < 0 ||
            !Number.isInteger(bathrooms) || bathrooms < 0) {

            showMessage(
                "Please enter valid bedroom and bathroom counts.",
                "error"
            );

            return false;
        }

        const password = document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (password.length < 8 ||
            !/[A-Za-z]/.test(password) ||
            !/\d/.test(password)) {

            showMessage(
                "Password must contain at least 8 characters, including a letter and a number.",
                "error"
            );

            document.getElementById("password").focus();
            return false;
        }

        if (password !== confirmPassword) {
            showMessage(
                "Passwords do not match.",
                "error"
            );

            document.getElementById("confirmPassword").focus();
            return false;
        }

        if (!document.getElementById("agreeTerms").checked) {
            showMessage(
                "Please confirm the information and accept the declaration.",
                "error"
            );

            return false;
        }

        if (!validateImages()) {
            return false;
        }

        return true;
    }

    // --------------------------------
    // CREATE MULTIPART FORM DATA
    // --------------------------------

    function createRegistrationFormData() {

        const data = new FormData();

        const fields = [
            "ownerName",
            "ownerEmail",
            "ownerPhone",
            "ownerAlternatePhone",
            "password",
            "ownerIdentity",
            "ownerAddress",
            "propertyName",
            "propertyType",
            "bedrooms",
            "bathrooms",
            "availability",
            "preferredTenant",
            "propertyDescription",
            "propertyAddress",
            "propertyCity",
            "propertyState",
            "propertyPincode"
        ];

        fields.forEach(id => {

            const field = document.getElementById(id);

            if (field) {
                data.append(id, field.value.trim());
            }
        });

        // Append all four images
        imageFields.forEach(item => {

            const input = document.getElementById(item.input);

            data.append(item.input, input.files[0]);
        });

        // Append selected amenities separately
        const amenities = document.querySelectorAll(
            'input[name="amenities"]:checked'
        );

        amenities.forEach(item => {
            data.append("amenities", item.value);
        });

        // confirmPassword and agreeTerms are intentionally not sent.
        return data;
    }

    // --------------------------------
    // FORM SUBMISSION TO SPRING BOOT
    // --------------------------------

    form.addEventListener("submit", async event => {

        event.preventDefault();
        clearMessage();

        if (!validateForm()) {
            return;
        }

        const originalButtonText = submitButton.innerHTML;

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Submitting Registration...";

            const formData = createRegistrationFormData();

            const response = await fetch(API_URL, {
                method: "POST",
                body: formData
            });

            let result;

            try {
                result = await response.json();
            } catch {
                throw new Error(
                    "The server returned an invalid response. Please try again."
                );
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Registration failed. Please try again."
                );
            }

            showMessage(
                result.message ||
                "Registration submitted successfully. Waiting for admin approval.",
                "success"
            );

            submitButton.textContent = "Registration Submitted";

            console.log("Rental Provider Registration:", result);

        } catch (error) {

            console.error("Registration Error:", error);

            showMessage(
                error.message ||
                "Unable to connect to the server. Please try again.",
                "error"
            );

            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonText;
        }
    });

    // --------------------------------
    // RESET FORM
    // --------------------------------

    form.addEventListener("reset", () => {

        setTimeout(() => {

            imageFields.forEach(item => {

                const preview = document.getElementById(item.preview);

                preview.innerHTML = "";
                preview.classList.remove("visible");
            });

            document.querySelectorAll(".toggle-password").forEach(button => {
                button.textContent = "Show";
            });

            submitButton.disabled = false;
            submitButton.innerHTML =
                'Submit Registration <span>→</span>';

            clearMessage();
            updateProgress();

        }, 0);
    });

    updateProgress();
});
