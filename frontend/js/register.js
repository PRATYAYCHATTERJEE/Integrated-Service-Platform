
// ========================================
// REGISTRATION CONFIGURATION
// ========================================

const API_URL = "http://localhost:8080/api/auth";

let selectedRole = "STUDENT";


// ========================================
// ELEMENTS
// ========================================

const registerForm = document.getElementById("registerForm");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const registerButton = document.getElementById("registerButton");
const registerMessage = document.getElementById("registerMessage");

const roleButtons = document.querySelectorAll(".role-btn");


// ========================================
// ROLE SELECTION
// ========================================

roleButtons.forEach(button => {

    button.addEventListener("click", () => {

        const role = button.dataset.role;

        // Open separate teacher registration page
        if (role === "TEACHER") {
            window.location.href = "teacher-register.html";
            return;
        }

        // Keep student registration on this page
        selectedRole = "STUDENT";

        roleButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

    });

});


// ========================================
// SHOW / HIDE PASSWORD
// ========================================

function setupPasswordToggle(inputId, buttonId) {

    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);

    button.addEventListener("click", () => {

        const isPassword = input.type === "password";

        input.type = isPassword ? "text" : "password";

        button.innerHTML = isPassword
            ? '<i class="fa-regular fa-eye-slash"></i>'
            : '<i class="fa-regular fa-eye"></i>';

    });

}

setupPasswordToggle("password", "togglePassword");

setupPasswordToggle("confirmPassword", "toggleConfirmPassword");


// ========================================
// DISPLAY MESSAGE
// ========================================

function showMessage(message, type) {

    registerMessage.textContent = message;

    registerMessage.className = `register-message ${type}`;

}


// ========================================
// REGISTRATION API
// ========================================

registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // Check password match
    if (password !== confirmPassword) {

        showMessage("Passwords do not match!", "error");

        return;

    }

    // Check password length
    if (password.length < 8) {

        showMessage("Password must contain at least 8 characters.", "error");

        return;

    }

    registerButton.disabled = true;

    registerButton.innerHTML = "<span>Creating Account...</span>";

    registerMessage.className = "register-message";

    try {

        const response = await fetch(`${API_URL}/register`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                fullName: fullName,
                email: email,
                password: password,
                role: selectedRole
            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Registration failed. Please try again."
            );

        }

        showMessage(
            data.message || "Registration successful! Redirecting to login...",
            "success"
        );

        registerForm.reset();

        // Reset selected role to Student
        selectedRole = "STUDENT";

        roleButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.role === "STUDENT"
            );

        });

        // Go to login page after successful registration
        setTimeout(() => {

            window.location.href = "login.html";

        }, 2000);

    } catch (error) {

        showMessage(error.message, "error");

    } finally {

        registerButton.disabled = false;

        registerButton.innerHTML = `
            <span>Create Account</span>
            <i class="fa-solid fa-arrow-right"></i>
        `;

    }

});
