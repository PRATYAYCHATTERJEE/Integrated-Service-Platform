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
    const forgotPasswordLink = document.getElementById("forgotPasswordLink");

    const API_URL = "http://localhost:8080/api/domestic-help";
    let selectedRole = "DOMESTIC_WORKER";

    roleOptions.forEach(option => {
        option.addEventListener("click", function () {
            roleOptions.forEach(tab => tab.classList.remove("active"));
            this.classList.add("active");
            selectedRole = this.dataset.role;
            loginMessage.textContent = "";
            loginMessage.className = "login-message";
        });
    });

    togglePassword.addEventListener("click", function () {
        const isPassword = passwordInput.type === "password";
        passwordInput.type = isPassword ? "text" : "password";
        togglePassword.innerHTML = isPassword
            ? '<i class="fa-regular fa-eye-slash"></i>'
            : '<i class="fa-regular fa-eye"></i>';
        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );
    });

    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = passwordInput.value;
        const rememberMe = document.getElementById("rememberMe").checked;

        loginMessage.textContent = "";
        loginMessage.className = "login-message";

        if (!email || !password) {
            showMessage("Please enter your email address and password.", "error");
            return;
        }

        loginButton.disabled = true;
        loginButton.innerHTML = '<span>Signing in...</span><i class="fa-solid fa-spinner fa-spin"></i>';

        try {
            const loginPath = selectedRole === "DOMESTIC_OWNER"
                ? "/owner/login"
                : "/worker/login";

            const response = await fetch(API_URL + loginPath, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Unable to sign in. Please try again.");
            }

            const account = selectedRole === "DOMESTIC_OWNER"
                ? data.owner
                : data.worker;

            if (!data.success || !data.token || !account) {
                throw new Error("The server returned an incomplete login response.");
            }

            if (account.role !== selectedRole || account.status !== "ACTIVE") {
                throw new Error("This account does not have active access for the selected account type.");
            }

            const session = {
                token: data.token,
                tokenType: data.tokenType || "Bearer",
                account: account,
                loggedIn: true
            };

            const storageKey = selectedRole === "DOMESTIC_OWNER"
                ? "domesticOwnerSession"
                : "domesticWorkerSession";

            if (rememberMe) {
                localStorage.setItem(storageKey, JSON.stringify(session));
                sessionStorage.removeItem(storageKey);
            } else {
                sessionStorage.setItem(storageKey, JSON.stringify(session));
                localStorage.removeItem(storageKey);
            }

            showMessage("Login successful! Opening your dashboard...", "success");
            window.location.href = selectedRole === "DOMESTIC_OWNER"
                ? "domestic-owner-dashboard.html"
                : "domestic-worker-dashboard.html";

        } catch (error) {
            showMessage(error.message || "Something went wrong. Please try again.", "error");
        } finally {
            loginButton.disabled = false;
            loginButton.innerHTML = '<span>Sign In</span><i class="fa-solid fa-arrow-right"></i>';
        }
    });

    forgotPasswordLink.addEventListener("click", function (event) {
        event.preventDefault();
        showMessage("Password recovery will be available soon.", "error");
    });

    function showMessage(message, type) {
        loginMessage.textContent = message;
        loginMessage.className = "login-message " + type;
    }
});
