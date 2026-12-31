
// ==========================================
// SERVICEHUB - DOMESTIC HELP LOGIN
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const roleOptions = document.querySelectorAll(".role-option");

    const loginForm = document.getElementById("domesticLoginForm");

    const passwordInput = document.getElementById("password");

    const togglePassword = document.getElementById("togglePassword");

    const loginMessage = document.getElementById("loginMessage");

    const loginButton = document.getElementById("loginButton");

    const forgotPasswordLink =
        document.getElementById("forgotPasswordLink");


    // Default selected role
    let selectedRole = "DOMESTIC_WORKER";


    // ==========================================
    // ROLE TAB SWITCHING
    // ==========================================

    roleOptions.forEach(option => {

        option.addEventListener("click", function () {

            roleOptions.forEach(tab => {
                tab.classList.remove("active");
            });

            this.classList.add("active");

            selectedRole = this.dataset.role;

            // Clear old message after changing role
            loginMessage.textContent = "";
            loginMessage.className = "login-message";

        });

    });


    // ==========================================
    // SHOW / HIDE PASSWORD
    // ==========================================

    togglePassword.addEventListener("click", function () {

        const isPassword =
            passwordInput.type === "password";

        passwordInput.type =
            isPassword ? "text" : "password";

        togglePassword.innerHTML = isPassword
            ? '<i class="fa-regular fa-eye-slash"></i>'
            : '<i class="fa-regular fa-eye"></i>';

        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );

    });


    // ==========================================
    // LOGIN FORM VALIDATION
    // ==========================================

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            passwordInput.value.trim();


        loginMessage.textContent = "";
        loginMessage.className = "login-message";


        if (!email || !password) {

            showMessage(
                "Please enter your email address and password.",
                "error"
            );

            return;

        }


        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            return;

        }


        if (password.length < 6) {

            showMessage(
                "Password must contain at least 6 characters.",
                "error"
            );

            return;

        }


        // Backend login will be connected later.
        showMessage(
            `Login form validated for ${
                selectedRole === "DOMESTIC_WORKER"
                    ? "Domestic Worker"
                    : "Household Owner"
            }. Backend authentication will be connected next.`,
            "success"
        );

    });


    // ==========================================
    // FORGOT PASSWORD
    // ==========================================

    forgotPasswordLink.addEventListener("click", function (event) {

        event.preventDefault();

        showMessage(
            "Forgot password functionality will be added later.",
            "error"
        );

    });


    // ==========================================
    // MESSAGE HELPER
    // ==========================================

    function showMessage(message, type) {

        loginMessage.textContent = message;

        loginMessage.className =
            `login-message ${type}`;

    }

});
