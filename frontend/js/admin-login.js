
// Admin Login - Frontend Demo

const adminLoginForm = document.getElementById("adminLoginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const togglePassword = document.getElementById("togglePassword");
const rememberAdmin = document.getElementById("rememberAdmin");
const adminLoginMessage = document.getElementById("adminLoginMessage");

// Demo credentials
// Replace these with your preferred credentials.
const ADMIN_EMAIL = "admin@servicehub.com";
const ADMIN_PASSWORD = "Admin@123";

// Show / Hide Password
togglePassword.addEventListener("click", () => {
    const isPassword = adminPassword.type === "password";

    adminPassword.type = isPassword ? "text" : "password";

    togglePassword.innerHTML = isPassword
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';
});

// Admin Login
adminLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = adminEmail.value.trim();
    const password = adminPassword.value;

    adminLoginMessage.style.color = "#dc3545";
    adminLoginMessage.textContent = "";

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {

        const adminSession = {
            email: ADMIN_EMAIL,
            role: "ADMIN",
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
        adminLoginMessage.textContent = "Login successful! Redirecting...";

        setTimeout(() => {
            window.location.href = "admin-dashboard.html";
        }, 1000);

    } else {
        adminLoginMessage.textContent =
            "Invalid admin email or password.";
    }
});
