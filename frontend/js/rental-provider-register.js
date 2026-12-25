
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("rentalProviderForm");
    const progressBar = document.getElementById("progressBar");
    const progressText = document.getElementById("progressText");
    const formMessage = document.getElementById("formMessage");
    const submitButton = document.getElementById("submitButton");

    // Success popup elements
    const successPopup = document.getElementById("successPopup");
    const closeSuccessPopup = document.getElementById("closeSuccessPopup");

    const API_URL = "http://localhost:8080/api/rental/provider/register";
    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    // --------------------------------
    // IMAGE FIELDS
    // --------------------------------

    const imageFields = [
        { input: "identityDocument", preview: "identityDocumentPreview" },
        { input: "ownerPhoto", preview: "ownerPhotoPreview" },
        { input: "frontPhoto", preview: "frontPhotoPreview" },
        { input: "interiorPhoto1", preview: "interiorPhoto1Preview" },
        { input: "interiorPhoto2", preview: "interiorPhoto2Preview" }
    ];

    const allowedImageTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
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

    // Store preview URLs so they can be released later.
    const previewURLs = new Map();

    // --------------------------------
    // SUCCESS POPUP
    // --------------------------------

    function openSuccessPopup() {

        if (!successPopup) {
            console.error("Success popup element not found.");
            return;
        }

        successPopup.classList.add("show");
        document.body.style.overflow = "hidden";

        if (closeSuccessPopup) {
            closeSuccessPopup.focus();
        }
    }

    function hideSuccessPopup() {

        if (!successPopup) return;

        successPopup.classList.remove("show");
        document.body.style.overflow = "";
    }

    if (closeSuccessPopup) {
        closeSuccessPopup.addEventListener("click", hideSuccessPopup);
    }

    // Close popup when clicking outside the popup card.
    if (successPopup) {
        successPopup.addEventListener("click", event => {

            if (event.target === successPopup) {
                hideSuccessPopup();
            }

        });
    }

    // Close popup using Escape key.
    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && successPopup?.classList.contains("show")) {
            hideSuccessPopup();
        }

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
    // PROGRESS BAR
    // --------------------------------

    function updateProgress() {

        let completed = 0;

        const total =
            requiredFields.length +
            imageFields.length +
            1;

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

    function releasePreviewURL(inputId) {

        if (previewURLs.has(inputId)) {

            URL.revokeObjectURL(previewURLs.get(inputId));
            previewURLs.delete(inputId);
        }
    }

    function showImagePreview(inputId, previewId) {

        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        input.addEventListener("change", () => {

            preview.innerHTML = "";
            preview.classList.remove("visible");

            releasePreviewURL(inputId);

            if (!input.files || !input.files[0]) {
                updateProgress();
                return;
            }

            const file = input.files[0];

            if (!allowedImageTypes.includes(file.type)) {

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

            previewURLs.set(inputId, imageURL);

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
    // BASIC VALIDATION
    // --------------------------------

    function isValidEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidPhone(phone) {

        return /^[6-9]\d{9}$/.test(phone);
    }

    // --------------------------------
    // IMAGE VALIDATION
    // --------------------------------

    function validateImages() {

        for (const item of imageFields) {

            const input = document.getElementById(item.input);

            if (!input.files || input.files.length === 0) {

                showMessage(
                    "Please upload all five required images.",
                    "error"
                );

                input.focus();
                return false;
            }

            const file = input.files[0];

            if (file.size > MAX_FILE_SIZE) {

                showMessage(
                    "Each image must not exceed 5MB.",
                    "error"
                );

                input.focus();
                return false;
            }

            if (!allowedImageTypes.includes(file.type)) {

                showMessage(
                    "Only JPG, PNG and WEBP images are allowed.",
                    "error"
                );

                input.focus();
                return false;
            }
        }

        return true;
    }

    // --------------------------------
    // COMPLETE FORM VALIDATION
    // --------------------------------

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

        const email =
            document.getElementById("ownerEmail").value.trim();

        const phone =
            document.getElementById("ownerPhone").value.trim();

        const alternatePhone =
            document.getElementById("ownerAlternatePhone").value.trim();

        const pincode =
            document.getElementById("propertyPincode").value.trim();

        // Email validation
        if (!isValidEmail(email)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            document.getElementById("ownerEmail").focus();
            return false;
        }

        // Phone validation
        if (!isValidPhone(phone)) {

            showMessage(
                "Please enter a valid 10-digit Indian mobile number.",
                "error"
            );

            document.getElementById("ownerPhone").focus();
            return false;
        }

        // Alternate phone validation
        if (alternatePhone && !isValidPhone(alternatePhone)) {

            showMessage(
                "Please enter a valid alternate mobile number.",
                "error"
            );

            document.getElementById("ownerAlternatePhone").focus();
            return false;
        }

        // PIN code validation
        if (!/^\d{6}$/.test(pincode)) {

            showMessage(
                "Please enter a valid 6-digit PIN code.",
                "error"
            );

            document.getElementById("propertyPincode").focus();
            return false;
        }

        // Bedroom and bathroom validation
        const bedrooms =
            Number(document.getElementById("bedrooms").value);

        const bathrooms =
            Number(document.getElementById("bathrooms").value);

        if (
            !Number.isInteger(bedrooms) ||
            bedrooms < 0 ||
            bedrooms > 50 ||
            !Number.isInteger(bathrooms) ||
            bathrooms < 0 ||
            bathrooms > 50
        ) {

            showMessage(
                "Please enter valid bedroom and bathroom counts.",
                "error"
            );

            return false;
        }

        // Password validation
        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (
            password.length < 8 ||
            !/[A-Za-z]/.test(password) ||
            !/\d/.test(password)
        ) {

            showMessage(
                "Password must contain at least 8 characters, including a letter and a number.",
                "error"
            );

            document.getElementById("password").focus();
            return false;
        }

        // Confirm password
        if (password !== confirmPassword) {

            showMessage(
                "Passwords do not match.",
                "error"
            );

            document.getElementById("confirmPassword").focus();
            return false;
        }

        // Declaration
        if (!document.getElementById("agreeTerms").checked) {

            showMessage(
                "Please confirm the information and accept the declaration.",
                "error"
            );

            return false;
        }

        // All five images
        if (!validateImages()) {
            return false;
        }

        return true;
    }

    // --------------------------------
    // CREATE MULTIPART FORM DATA
    // --------------------------------

    function createRegistrationFormData() {

        const formData = new FormData();

        // Provider information
        formData.append(
            "ownerName",
            document.getElementById("ownerName").value.trim()
        );

        formData.append(
            "ownerEmail",
            document.getElementById("ownerEmail").value.trim()
        );

        formData.append(
            "ownerPhone",
            document.getElementById("ownerPhone").value.trim()
        );

        formData.append(
            "ownerAlternatePhone",
            document.getElementById("ownerAlternatePhone").value.trim()
        );

        formData.append(
            "password",
            document.getElementById("password").value
        );

        formData.append(
            "ownerIdentity",
            document.getElementById("ownerIdentity").value
        );

        formData.append(
            "ownerAddress",
            document.getElementById("ownerAddress").value.trim()
        );

        // Property information
        formData.append(
            "propertyName",
            document.getElementById("propertyName").value.trim()
        );

        formData.append(
            "propertyType",
            document.getElementById("propertyType").value
        );

        formData.append(
            "bedrooms",
            document.getElementById("bedrooms").value
        );

        formData.append(
            "bathrooms",
            document.getElementById("bathrooms").value
        );

        formData.append(
            "availability",
            document.getElementById("availability").value
        );

        formData.append(
            "preferredTenant",
            document.getElementById("preferredTenant").value
        );

        formData.append(
            "propertyDescription",
            document.getElementById("propertyDescription").value.trim()
        );

        // Amenities
        const amenities = document.querySelectorAll(
            'input[name="amenities"]:checked'
        );

        amenities.forEach(item => {

            formData.append("amenities", item.value);
        });

        // Property address
        formData.append(
            "propertyAddress",
            document.getElementById("propertyAddress").value.trim()
        );

        formData.append(
            "propertyCity",
            document.getElementById("propertyCity").value.trim()
        );

        formData.append(
            "propertyState",
            document.getElementById("propertyState").value.trim()
        );

        formData.append(
            "propertyPincode",
            document.getElementById("propertyPincode").value.trim()
        );

        // Five required images
        imageFields.forEach(item => {

            const input = document.getElementById(item.input);

            formData.append(
                item.input,
                input.files[0]
            );
        });

        return formData;
    }

    // --------------------------------
    // FORM SUBMISSION
    // --------------------------------

    form.addEventListener("submit", async event => {

        event.preventDefault();
        clearMessage();

        if (!validateForm()) {
            return;
        }

        const originalButtonHTML = submitButton.innerHTML;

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

            // Check both HTTP response and backend success flag.
            if (!response.ok || result.success !== true) {

                throw new Error(
                    result.message || "Registration failed. Please try again."
                );
            }

            // Registration successful.
            // Show popup only after backend confirmation.
            clearMessage();
            openSuccessPopup();

            submitButton.disabled = true;
            submitButton.textContent = "Registration Submitted";

        } catch (error) {

            console.error("Rental Provider Registration Error:", error);

            showMessage(
                error.message ||
                "Unable to connect to the server. Please check your backend connection.",
                "error"
            );

            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonHTML;
        }
    });

    // --------------------------------
    // RESET FORM
    // --------------------------------

    form.addEventListener("reset", () => {

        setTimeout(() => {

            imageFields.forEach(item => {

                const preview =
                    document.getElementById(item.preview);

                preview.innerHTML = "";
                preview.classList.remove("visible");

                releasePreviewURL(item.input);
            });

            document.querySelectorAll(".toggle-password").forEach(button => {

                button.textContent = "Show";
            });

            submitButton.disabled = false;

            submitButton.innerHTML =
                'Submit Registration <span>→</span>';

            hideSuccessPopup();
            clearMessage();
            updateProgress();

        }, 0);
    });

    // --------------------------------
    // INITIAL PROGRESS
    // --------------------------------

    updateProgress();

});
