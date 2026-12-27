
"use strict";

const API_URL = "http://localhost:8080/api/rental/tenant/register";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("tenantRegistrationForm");
    const submitButton = document.getElementById("submitButton");
    const messageBox = document.getElementById("formMessage");

    if (!form || !submitButton || !messageBox) {
        console.error("Tenant registration page elements are missing.");
        return;
    }

    function showError(message) {
        messageBox.textContent = message;
        messageBox.className = "form-message error";
        messageBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function clearError() {
        messageBox.textContent = "";
        messageBox.className = "form-message";
    }

    function validImage(file, fieldName) {
        if (!file) {
            throw new Error(`Please upload your ${fieldName}.`);
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            throw new Error(`${fieldName} must be JPG, PNG or WEBP.`);
        }

        if (file.size > 5 * 1024 * 1024) {
            throw new Error(`${fieldName} must not exceed 5 MB.`);
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearError();

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const tenantType = document.getElementById("tenantType").value;
        const address = document.getElementById("address").value.trim();

        const profilePhoto =
            document.getElementById("profilePhoto").files[0];

        const identityDocument =
            document.getElementById("identityDocument").files[0];

        try {
            if (!/^[0-9]{10}$/.test(phone)) {
                throw new Error("Enter a valid 10-digit phone number.");
            }

            if (password.length < 8 ||
                !/[A-Za-z]/.test(password) ||
                !/[0-9]/.test(password)) {
                throw new Error(
                    "Password must contain at least 8 characters, including a letter and a number."
                );
            }

            if (!tenantType) {
                throw new Error("Please select your tenant type.");
            }

            if (!address) {
                throw new Error("Please enter your residential address.");
            }

            validImage(profilePhoto, "profile photo");
            validImage(identityDocument, "identity document");

            const formData = new FormData();

            formData.append("fullName", fullName);
            formData.append("email", email);
            formData.append("phone", phone);
            formData.append("password", password);
            formData.append("tenantType", tenantType);
            formData.append("address", address);
            formData.append("profilePhoto", profilePhoto);
            formData.append("identityDocument", identityDocument);

            submitButton.disabled = true;
            submitButton.textContent = "Creating your account...";

            const response = await fetch(API_URL, {
                method: "POST",
                body: formData
            });

            const responseText = await response.text();

            let data = {};

            try {
                data = responseText ? JSON.parse(responseText) : {};
            } catch {
                throw new Error(
                    "The server returned an unexpected response. Please check the backend."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message || data.error ||
                    `Registration failed. Server status: ${response.status}`
                );
            }

            // Only redirect after the server confirms successful registration.
            window.location.href = new URL(
                "tenant-registration-success.html",
                window.location.href
            ).href;

        } catch (error) {
            console.error("Tenant registration error:", error);
            showError(error.message || "Something went wrong. Please try again.");

            submitButton.disabled = false;
            submitButton.textContent = "Create Tenant Account";
        }
    });
});
