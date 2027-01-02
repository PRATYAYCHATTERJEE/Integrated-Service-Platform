document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("domesticOwnerRegisterForm");
    const registerButton = document.getElementById("registerButton");
    const messageBox = document.getElementById("registerMessage");

    const phoneInput = document.getElementById("phone");
    const pincodeInput = document.getElementById("pincode");
    const dobInput = document.getElementById("dateOfBirth");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const profilePhotoInput = document.getElementById("profilePhoto");

    const API_URL = "http://localhost:8080/api/domestic-help/owner/register";

    function showMessage(message, type) {
        messageBox.textContent = message;
        messageBox.className = "form-message " + type;
        messageBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function clearMessage() {
        messageBox.textContent = "";
        messageBox.className = "form-message";
    }

    document.querySelectorAll(".password-toggle").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById(button.dataset.target);
            if (!input) return;
            const show = input.type === "password";
            input.type = show ? "text" : "password";
            button.textContent = show ? "Hide" : "Show";
            button.setAttribute("aria-label", show ? "Hide password" : "Show password");
        });
    });

    phoneInput.addEventListener("input", () => {
        phoneInput.value = phoneInput.value.replace(/\\D/g, "").slice(0, 10);
    });

    pincodeInput.addEventListener("input", () => {
        pincodeInput.value = pincodeInput.value.replace(/\\D/g, "").slice(0, 6);
    });

    function calculateAge(value) {
        const today = new Date();
        const birthDate = new Date(value + "T00:00:00");
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDifference = today.getMonth() - birthDate.getMonth();
        if (monthDifference < 0 ||
            (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    profilePhotoInput.addEventListener("change", () => {
        const file = profilePhotoInput.files[0];
        if (!file) return;
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            showMessage("Please upload a JPG, PNG or WEBP profile photo.", "error");
            profilePhotoInput.value = "";
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            showMessage("Profile photo must be smaller than 5 MB.", "error");
            profilePhotoInput.value = "";
            return;
        }
        clearMessage();
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        clearMessage();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const address = document.getElementById("address").value.trim();
        const workerTypes = Array.from(
            form.querySelectorAll('input[name="workerTypes"]:checked')
        ).map(input => input.value);

        if (fullName.length < 3) {
            showMessage("Please enter a valid full name.", "error");
            return;
        }
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
            showMessage("Please enter a valid email address.", "error");
            return;
        }
        if (!/^[6-9]\\d{9}$/.test(phoneInput.value)) {
            showMessage("Please enter a valid 10-digit Indian mobile number.", "error");
            phoneInput.focus();
            return;
        }
        if (!dobInput.value || calculateAge(dobInput.value) < 18) {
            showMessage("You must be at least 18 years old to register.", "error");
            dobInput.focus();
            return;
        }
        if (workerTypes.length === 0) {
            showMessage("Please select at least one worker type.", "error");
            return;
        }
        if (!address || address.length < 5) {
            showMessage("Please enter your complete address.", "error");
            return;
        }
        if (!/^\\d{6}$/.test(pincodeInput.value)) {
            showMessage("Please enter a valid 6-digit PIN code.", "error");
            pincodeInput.focus();
            return;
        }
        if (passwordInput.value.length < 8) {
            showMessage("Password must contain at least 8 characters.", "error");
            passwordInput.focus();
            return;
        }
        if (passwordInput.value !== confirmPasswordInput.value) {
            showMessage("Password and confirm password do not match.", "error");
            confirmPasswordInput.focus();
            return;
        }
        if (!document.getElementById("terms").checked) {
            showMessage("Please accept the Terms & Conditions to continue.", "error");
            return;
        }

        const formData = new FormData(form);
        formData.set("workerTypes", workerTypes.join(","));

        registerButton.disabled = true;
        registerButton.textContent = "Creating Account...";

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                body: formData
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Registration failed. Please try again.");
            }

            showMessage(
                result.message || "Household Owner account created successfully.",
                "success"
            );
            form.reset();

        } catch (error) {
            console.error("Household Owner registration error:", error);
            showMessage(
                error.message || "Unable to connect to the server. Make sure Spring Boot is running.",
                "error"
            );
        } finally {
            registerButton.disabled = false;
            registerButton.innerHTML = 'Create Domestic Owner Account <span>→</span>';
        }
    });
});
