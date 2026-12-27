
const API_URL = "http://localhost:8080/api/rental";

let selectedRole = "RENTAL_PROVIDER";

const roleButtons = document.querySelectorAll(".role-option");
const loginForm = document.getElementById("rentalLoginForm");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

// ROLE SELECTION
roleButtons.forEach(button => {
    button.addEventListener("click", () => {
        roleButtons.forEach(item => item.classList.remove("active"));

        button.classList.add("active");
        selectedRole = button.dataset.role;

        loginMessage.textContent = "";
        loginMessage.className = "login-message";
    });
});

// SHOW / HIDE PASSWORD
togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.innerHTML = isPassword
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
});

// MESSAGE
function showMessage(message, type) {
    loginMessage.textContent = message;
    loginMessage.className = `login-message ${type}`;
}

// LOGIN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;
    const rememberMe = document.getElementById("rememberMe").checked;

    if (!email || !password) {
        showMessage("Please enter your email and password.", "error");
        return;
    }

    loginButton.disabled = true;
    loginButton.innerHTML = '<span>Signing in...</span>';

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Invalid email or password.");
        }

        // VERIFY SELECTED ACCOUNT TYPE
        if (data.role !== selectedRole) {
            throw new Error(
                `This account is registered as ${data.role.replace("_", " ")}. Please select the correct account type.`
            );
        }

        if (!data.token) {
            throw new Error("Login succeeded but no authentication token was returned.");
        }

        // CREATE RENTAL SESSION
        const rentalSession = {
            id: data.userId,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            role: data.role,
            status: data.status,
            token: data.token,
            loggedIn: true
        };

        // SAVE SESSION
        if (rememberMe) {
            localStorage.setItem(
                "rentalSession",
                JSON.stringify(rentalSession)
            );

            sessionStorage.removeItem("rentalSession");

        } else {
            sessionStorage.setItem(
                "rentalSession",
                JSON.stringify(rentalSession)
            );

            localStorage.removeItem("rentalSession");
        }

        showMessage("Login successful! Redirecting...", "success");

        // REDIRECT BY ROLE
        setTimeout(() => {

            if (selectedRole === "RENTAL_PROVIDER") {
                window.location.href = "rental-provider-dashboard.html";
            } else {
                window.location.href = "tenant-dashboard.html";
            }

        }, 800);

    } catch (error) {

        showMessage(
            error.message || "Something went wrong. Please try again.",
            "error"
        );

    } finally {

        loginButton.disabled = false;

        loginButton.innerHTML =
            '<span>Sign In</span><i class="fa-solid fa-arrow-right"></i>';
    }
});

// FORGOT PASSWORD
document.getElementById("forgotPasswordLink").addEventListener("click", event => {
    event.preventDefault();
    showMessage("Password recovery will be available soon.", "error");
});
