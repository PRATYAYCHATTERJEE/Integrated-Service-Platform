
// ========================================
// LOGIN CONFIGURATION
// ========================================

const API_URL = "http://localhost:8080/api/auth";

let selectedRole = "STUDENT";


// ========================================
// ELEMENTS
// ========================================

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

const roleButtons = document.querySelectorAll(".role-btn");
const togglePassword = document.getElementById("togglePassword");


// ========================================
// ROLE SELECTION
// ========================================

roleButtons.forEach(button => {

    button.addEventListener("click", () => {

        roleButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        selectedRole = button.dataset.role;

    });

});


// ========================================
// READ ROLE FROM URL
// Example: login.html?role=STUDENT
// ========================================

const urlParams = new URLSearchParams(window.location.search);
const requestedRole = urlParams.get("role");

if (requestedRole === "STUDENT" || requestedRole === "TEACHER") {

    selectedRole = requestedRole;

    roleButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.role === selectedRole
        );

    });

}


// ========================================
// SHOW / HIDE PASSWORD
// ========================================

togglePassword.addEventListener("click", () => {

    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.innerHTML = isPassword
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';

});


// ========================================
// DISPLAY MESSAGE
// ========================================

function showMessage(message, type) {

    loginMessage.textContent = message;
    loginMessage.className = `login-message ${type}`;

}


// ========================================
// LOGIN API
// ========================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    loginButton.disabled = true;
    loginButton.innerHTML = '<span>Signing in...</span>';

    loginMessage.className = "login-message";
    loginMessage.textContent = "";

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

        // Verify selected account type
        if (data.role !== selectedRole) {
            throw new Error(
                `This account belongs to ${data.role}. Please select the correct account type.`
            );
        }

        if (!data.token) {
            throw new Error("Login succeeded, but no authentication token was received.");
        }

        // Store authentication information
        
// Store authentication information
const storage = document.getElementById("rememberMe").checked
    ? localStorage
    : sessionStorage;

// Save common authentication details
storage.setItem("authToken", data.token);
storage.setItem("userRole", data.role);
storage.setItem("userEmail", data.email);
storage.setItem("userName", data.fullName);

// Save teacher session separately
if (data.role === "TEACHER") {

    const teacherSession = {
        id: data.id,
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        token: data.token,
        loggedIn: true
    };

    storage.setItem(
        "teacherSession",
        JSON.stringify(teacherSession)
    );

    showMessage(
        "Login successful! Redirecting to your dashboard...",
        "success"
    );

    setTimeout(() => {
        window.location.href = "teacher-dashboard.html";
    }, 700);

} else if (data.role === "STUDENT") {

    // Save student session separately
    const studentSession = {
        id: data.id,
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        token: data.token,
        loggedIn: true
    };

    storage.setItem(
        "studentSession",
        JSON.stringify(studentSession)
    );

    showMessage(
        "Login successful! Redirecting to your dashboard...",
        "success"
    );

    setTimeout(() => {
        window.location.href = "student-dashboard.html";
    }, 700);

}


    } catch (error) {

        showMessage(error.message, "error");

    } finally {

        loginButton.disabled = false;

        loginButton.innerHTML = `
            <span>Login to Your Account</span>
            <i class="fa-solid fa-arrow-right"></i>
        `;

    }

});
