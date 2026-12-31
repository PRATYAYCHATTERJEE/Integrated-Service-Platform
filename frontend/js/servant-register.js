
// ==========================================
// SERVICEHUB - SERVANT REGISTRATION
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

    // ==========================================
    // PASSWORD SHOW / HIDE
    // ==========================================

    document.querySelectorAll(".password-toggle").forEach(button => {

        button.addEventListener("click", function () {

            const targetId = this.dataset.target;
            const input = document.getElementById(targetId);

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

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        const maxSize = 5 * 1024 * 1024; // 5 MB

        if (!allowedTypes.includes(file.type)) {

            this.value = "";

            showMessage(
                "Please upload a JPG, PNG or WEBP image.",
                "error"
            );

            return;

        }

        if (file.size > maxSize) {

            this.value = "";

            showMessage(
                "Profile photo must be smaller than 5 MB.",
                "error"
            );

            return;

        }

        clearMessage();

    });


    // ==========================================
    // FORM SUBMISSION
    // ==========================================

    registerForm.addEventListener("submit", function (event) {

        event.preventDefault();

        clearMessage();

        const phone = phoneInput.value.trim();
        const pincode = pincodeInput.value.trim();

        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        const dateOfBirth = new Date(dateOfBirthInput.value);

        const todayDate = new Date();

        // Phone validation
        if (!/^[6-9]\d{9}$/.test(phone)) {

            showMessage(
                "Please enter a valid 10-digit Indian mobile number.",
                "error"
            );

            phoneInput.focus();
            return;

        }


        // PIN code validation
        if (!/^[1-9][0-9]{5}$/.test(pincode)) {

            showMessage(
                "Please enter a valid 6-digit PIN code.",
                "error"
            );

            pincodeInput.focus();
            return;

        }


        // Date validation
        if (!dateOfBirthInput.value || isNaN(dateOfBirth.getTime())) {

            showMessage(
                "Please enter a valid date of birth.",
                "error"
            );

            dateOfBirthInput.focus();
            return;

        }


        let age = todayDate.getFullYear() - dateOfBirth.getFullYear();

        const monthDifference =
            todayDate.getMonth() - dateOfBirth.getMonth();

        if (
            monthDifference < 0 ||
            (
                monthDifference === 0 &&
                todayDate.getDate() < dateOfBirth.getDate()
            )
        ) {
            age--;
        }

        if (age < 18) {

            showMessage(
                "You must be at least 18 years old to register.",
                "error"
            );

            dateOfBirthInput.focus();
            return;

        }


        // Password validation
        if (password.length < 8) {

            showMessage(
                "Password must contain at least 8 characters.",
                "error"
            );

            passwordInput.focus();
            return;

        }


        // Confirm password validation
        if (password !== confirmPassword) {

            showMessage(
                "Password and confirm password do not match.",
                "error"
            );

            confirmPasswordInput.focus();
            return;

        }


        // HTML required field and terms validation
        if (!registerForm.checkValidity()) {

            registerForm.reportValidity();
            return;

        }


        // ==========================================
        // FRONTEND VALIDATION COMPLETE
        // BACKEND INTEGRATION WILL BE ADDED LATER
        // ==========================================

        showMessage(
            "Your registration details are valid! Backend registration will be connected in the next stage.",
            "success"
        );

    });


    // ==========================================
    // MESSAGE HELPERS
    // ==========================================

    function showMessage(message, type) {

        registerMessage.textContent = message;

        registerMessage.className =
            "register-message " + type;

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
