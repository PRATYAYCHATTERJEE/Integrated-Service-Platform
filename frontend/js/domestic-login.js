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

        if (selectedRole !== "DOMESTIC_WORKER") {
            showMessage(
                "Household Owner login is not connected yet. Please use the Domestic Worker option.",
                "error"
            );
            return;
        }

        if (!email || !password) {
            showMessage("Please enter your email address and password.", "error");
            return;
        }

        loginButton.disabled = true;
        loginButton.innerHTML = '<span>Signing in...</span><i class="fa-solid fa-spinner fa-spin"></i>';

        try {
            const response = await fetch(`${API_URL}/worker/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Unable to sign in. Please try again.");
            }

            if (!data.success || !data.token || !data.worker) {
                throw new Error("The server returned an incomplete login response.");
            }

            if (data.worker.role !== "DOMESTIC_WORKER" ||
                data.worker.status !== "ACTIVE") {
                throw new Error("This account is not approved for Domestic Worker access.");
            }

            const domesticWorkerSession = {
                token: data.token,
                tokenType: data.tokenType || "Bearer",
                worker: data.worker,
                loggedIn: true
            };

            if (rememberMe) {
                localStorage.setItem(
                    "domesticWorkerSession",
                    JSON.stringify(domesticWorkerSession)
                );
                sessionStorage.removeItem("domesticWorkerSession");
            } else {
                sessionStorage.setItem(
                    "domesticWorkerSession",
                    JSON.stringify(domesticWorkerSession)
                );
                localStorage.removeItem("domesticWorkerSession");
            }

            showMessage("Login successful! Opening your dashboard...", "success");
            window.location.href = "domestic-worker-dashboard.html";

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
        loginMessage.className = `login-message ${type}`;
    }
});
