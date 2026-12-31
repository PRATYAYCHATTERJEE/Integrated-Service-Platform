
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


    // =====================================
    // SHOW / HIDE PASSWORD
    // =====================================

    document.querySelectorAll(".password-toggle").forEach(button => {

        button.addEventListener("click", () => {

            const targetId = button.dataset.target;
            const input = document.getElementById(targetId);

            if (!input) return;

            if (input.type === "password") {
                input.type = "text";
                button.textContent = "Hide";
                button.setAttribute("aria-label", "Hide password");
            } else {
                input.type = "password";
                button.textContent = "Show";
                button.setAttribute("aria-label", "Show password");
            }

        });

    });


    // =====================================
    // PHONE NUMBER VALIDATION
    // =====================================

    phoneInput.addEventListener("input", () => {

        phoneInput.value = phoneInput.value
            .replace(/\D/g, "")
            .slice(0, 10);

    });


    // =====================================
    // PINCODE VALIDATION
    // =====================================

    pincodeInput.addEventListener("input", () => {

        pincodeInput.value = pincodeInput.value
            .replace(/\D/g, "")
            .slice(0, 6);

    });


    // =====================================
    // DATE OF BIRTH - MINIMUM AGE 18
    // =====================================

    function calculateAge(dateOfBirth) {

        const today = new Date();
        const birthDate = new Date(dateOfBirth);

        let age = today.getFullYear() - birthDate.getFullYear();

        const monthDifference = today.getMonth() - birthDate.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 && today.getDate() < birthDate.getDate())
        ) {
            age--;
        }

        return age;

    }


    // =====================================
    // PROFILE PHOTO VALIDATION
    // =====================================

    profilePhotoInput.addEventListener("change", () => {

        const file = profilePhotoInput.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        const maximumSize = 5 * 1024 * 1024;

        if (!allowedTypes.includes(file.type)) {

            showMessage(
                "Please upload a JPG, PNG or WEBP profile photo.",
                "error"
            );

            profilePhotoInput.value = "";
            return;

        }

        if (file.size > maximumSize) {

            showMessage(
                "Profile photo must be smaller than 5 MB.",
                "error"
            );

            profilePhotoInput.value = "";
            return;

        }

        clearMessage();

    });


    // =====================================
    // MESSAGE FUNCTIONS
    // =====================================

    function showMessage(message, type) {

        messageBox.textContent = message;
        messageBox.className = "form-message " + type;

        messageBox.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }


    function clearMessage() {

        messageBox.textContent = "";
        messageBox.className = "form-message";

    }


    // =====================================
    // FORM SUBMISSION
    // =====================================

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        clearMessage();


        // FULL NAME

        const fullName = document.getElementById("fullName").value.trim();

        if (fullName.length < 3) {

            showMessage(
                "Please enter a valid full name.",
                "error"
            );

            return;

        }


        // EMAIL

        const email = document.getElementById("email").value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            return;

        }


        // PHONE

        if (!/^[6-9]\d{9}$/.test(phoneInput.value)) {

            showMessage(
                "Please enter a valid 10-digit Indian mobile number.",
                "error"
            );

            phoneInput.focus();
            return;

        }


        // DATE OF BIRTH

        if (!dobInput.value) {

            showMessage(
                "Please select your date of birth.",
                "error"
            );

            return;

        }

        const age = calculateAge(dobInput.value);

        if (age < 18 || age > 100) {

            showMessage(
                "You must be at least 18 years old to register.",
                "error"
            );

            dobInput.focus();
            return;

        }


        // HOUSEHOLD INFORMATION

        const familyMembers = Number(
            document.getElementById("familyMembers").value
        );

        const bedrooms = Number(
            document.getElementById("bedrooms").value
        );

        if (familyMembers < 1 || !Number.isInteger(familyMembers)) {

            showMessage(
                "Please enter a valid number of family members.",
                "error"
            );

            return;

        }

        if (bedrooms < 1 || !Number.isInteger(bedrooms)) {

            showMessage(
                "Please enter a valid number of bedrooms.",
                "error"
            );

            return;

        }


        // PINCODE

        if (!/^\d{6}$/.test(pincodeInput.value)) {

            showMessage(
                "Please enter a valid 6-digit PIN code.",
                "error"
            );

            pincodeInput.focus();
            return;

        }


        // ADDRESS

        const address = document.getElementById("address").value.trim();

        if (address.length < 5) {

            showMessage(
                "Please enter your complete address.",
                "error"
            );

            return;

        }


        // PASSWORD

        if (passwordInput.value.length < 8) {

            showMessage(
                "Password must contain at least 8 characters.",
                "error"
            );

            passwordInput.focus();
            return;

        }


        // CONFIRM PASSWORD

        if (passwordInput.value !== confirmPasswordInput.value) {

            showMessage(
                "Password and confirm password do not match.",
                "error"
            );

            confirmPasswordInput.focus();
            return;

        }


        // TERMS AND CONDITIONS

        const terms = document.getElementById("terms");

        if (!terms.checked) {

            showMessage(
                "Please accept the Terms & Conditions to continue.",
                "error"
            );

            return;

        }


        // =====================================
        // FRONTEND VALIDATION SUCCESS
        // =====================================

        showMessage(
            "All details are valid! Backend registration integration is pending.",
            "success"
        );

        registerButton.disabled = true;
        registerButton.textContent = "Validation Successful";

        // This page is not connected to the backend yet.
        // We will connect the registration API in a later step.

    });

});
