
// ==========================================
// SERVICEHUB - STUDENT DASHBOARD
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. DOM ELEMENTS
    // ==========================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    const navLinks = document.querySelectorAll(".nav-link[data-section]");
    const dashboardViews = document.querySelectorAll(".dashboard-view");

    const logoutButton = document.getElementById("studentLogout");


    // ==========================================
    // 2. STUDENT SESSION VERIFICATION
    // ==========================================

    const authToken =
        localStorage.getItem("authToken") ||
        sessionStorage.getItem("authToken");

    const userRole =
        localStorage.getItem("userRole") ||
        sessionStorage.getItem("userRole");

    const userEmail =
        localStorage.getItem("userEmail") ||
        sessionStorage.getItem("userEmail");

    const userName =
        localStorage.getItem("userName") ||
        sessionStorage.getItem("userName");

    if (!authToken || userRole !== "STUDENT") {

        window.location.href = "login.html?role=STUDENT";
        return;
    }


    // ==========================================
    // 3. DISPLAY STUDENT INFORMATION
    // ==========================================

    function displayStudentInfo(student) {

        const fullName = student.fullName || userName || "Student";
        const email = student.email || userEmail || "";

        document.getElementById("sidebarStudentName").textContent =
            fullName;

        document.getElementById("welcomeStudentName").textContent =
            fullName;

        document.getElementById("settingsStudentEmail").textContent =
            email;

        document.getElementById("studentProfileContent").innerHTML = `
            <div class="content-card">
                <h2>Personal Information</h2>

                <p><strong>Full Name:</strong> ${escapeHTML(fullName)}</p>

                <p><strong>Email:</strong> ${escapeHTML(email)}</p>

                <p><strong>Account Role:</strong> Student</p>
            </div>
        `;
    }


    // ==========================================
    // 4. HTML ESCAPE
    // ==========================================

    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, function (char) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[char];
        });
    }


    // ==========================================
    // 5. LOAD STUDENT PROFILE
    // ==========================================

    async function loadStudentProfile() {

        try {

            const response = await fetch(
                "http://localhost:8080/api/auth/profile",
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${authToken}`
                    }
                }
            );

            if (response.status === 401 || response.status === 403) {
                throw new Error("SESSION_EXPIRED");
            }

            if (!response.ok) {
                throw new Error("Unable to load student profile.");
            }

            const student = await response.json();

            displayStudentInfo(student);

        } catch (error) {

            console.error("Student profile error:", error);

            if (error.message === "SESSION_EXPIRED") {
                logout();
                return;
            }

            // Use saved login information if profile API fails
            displayStudentInfo({
                fullName: userName,
                email: userEmail
            });
        }
    }


    // ==========================================
    // 6. SIDEBAR NAVIGATION
    // ==========================================

    function showSection(sectionId) {

        const targetSection = document.getElementById(sectionId);

        if (!targetSection ||
            !targetSection.classList.contains("dashboard-view")) {
            return;
        }

        dashboardViews.forEach(section => {
            section.classList.remove("active");
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
        });

        targetSection.classList.add("active");

        const activeLink = document.querySelector(
            `.nav-link[data-section="${sectionId}"]`
        );

        if (activeLink) {
            activeLink.classList.add("active");
        }

        window.location.hash = sectionId;

        if (sidebar) {
            sidebar.classList.remove("open");
        }
    }


    navLinks.forEach(link => {

        link.addEventListener("click", function (event) {

            event.preventDefault();

            const sectionId = this.dataset.section;

            showSection(sectionId);
        });

    });


    // ==========================================
    // 7. DASHBOARD SECTION BUTTONS
    // ==========================================

    document.querySelectorAll("[data-section-link]").forEach(button => {

        button.addEventListener("click", function () {

            showSection(this.dataset.sectionLink);

        });

    });


    // ==========================================
    // 8. LOAD SECTION FROM URL HASH
    // ==========================================

    const initialSection = window.location.hash.replace("#", "");

    if (initialSection) {
        showSection(initialSection);
    }


    // ==========================================
    // 9. MOBILE SIDEBAR
    // ==========================================

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", function () {

            sidebar.classList.toggle("open");

        });

    }


    // ==========================================
    // 10. CURRENT DATE
    // ==========================================

    const currentDate = document.getElementById("currentDate");

    if (currentDate) {

        currentDate.textContent = new Date().toLocaleDateString(
            "en-IN",
            {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

    }


    // ==========================================
    // 11. LOGOUT
    // ==========================================

    function logout() {

        [
            "authToken",
            "userRole",
            "userEmail",
            "userName"
        ].forEach(key => {

            localStorage.removeItem(key);
            sessionStorage.removeItem(key);

        });

        window.location.href = "login.html?role=STUDENT";
    }


    if (logoutButton) {

        logoutButton.addEventListener("click", function (event) {

            event.preventDefault();

            logout();

        });

    }


    // ==========================================
    // 12. INITIAL LOAD
    // ==========================================

    loadStudentProfile();

});
