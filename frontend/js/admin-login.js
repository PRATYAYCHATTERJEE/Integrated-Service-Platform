
const adminLoginForm = document.getElementById("adminLoginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const togglePassword = document.getElementById("togglePassword");
const rememberAdmin = document.getElementById("rememberAdmin");
const adminLoginMessage = document.getElementById("adminLoginMessage");

const API_URL = "http://localhost:8080/api/auth/login";

// Show / Hide Password
togglePassword.addEventListener("click", () => {

    const isPassword = adminPassword.type === "password";

    adminPassword.type = isPassword ? "text" : "password";

    togglePassword.innerHTML = isPassword
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';

});

// Admin Login
adminLoginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = adminEmail.value.trim();
    const password = adminPassword.value;

    adminLoginMessage.style.color = "#dc3545";
    adminLoginMessage.textContent = "Signing in...";

    try {

        const response = await fetch(API_URL, {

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
            throw new Error(
                data.message || "Invalid email or password."
            );
        }

        // Only ADMIN accounts can access the admin dashboard.
        if (data.role !== "ADMIN") {
            throw new Error("Access denied. Admin account required.");
        }

        if (!data.token) {
            throw new Error("Authentication token was not received.");
        }

        // Clear old sessions
        localStorage.removeItem("adminSession");
        sessionStorage.removeItem("adminSession");

        const adminSession = {
            id: data.id,
            fullName: data.fullName,
            email: data.email,
            role: data.role,
            token: data.token,
            loggedIn: true
        };

        if (rememberAdmin.checked) {

            localStorage.setItem(
                "adminSession",
                JSON.stringify(adminSession)
            );

        } else {

            sessionStorage.setItem(
                "adminSession",
                JSON.stringify(adminSession)
            );

        }

        adminLoginMessage.style.color = "#20a36b";
        adminLoginMessage.textContent =
            "Login successful! Redirecting...";

        window.location.href = "admin-dashboard.html";

    } catch (error) {

        adminLoginMessage.style.color = "#dc3545";
        adminLoginMessage.textContent = error.message;

        console.error("Admin login error:", error);

    }

});
