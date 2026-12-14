
document.addEventListener("DOMContentLoaded", () => {

    // 1. Verify Admin Session
    const savedSession =
        localStorage.getItem("adminSession") ||
        sessionStorage.getItem("adminSession");

    if (!savedSession) {
        window.location.replace("admin-login.html");
        return;
    }

    let adminSession;

    try {
        adminSession = JSON.parse(savedSession);
    } catch (error) {
        localStorage.removeItem("adminSession");
        sessionStorage.removeItem("adminSession");
        window.location.replace("admin-login.html");
        return;
    }

    if (
        !adminSession ||
        adminSession.role !== "ADMIN" ||
        adminSession.loggedIn !== true
    ) {
        localStorage.removeItem("adminSession");
        sessionStorage.removeItem("adminSession");
        window.location.replace("admin-login.html");
        return;
    }

    // 2. Logout
    const logoutButton = document.getElementById("adminLogout");

    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("adminSession");
        sessionStorage.removeItem("adminSession");

        window.location.replace("admin-login.html");
    });

    // 3. Mobile Sidebar
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    // Close sidebar after clicking a navigation link
    document.querySelectorAll(".sidebar-nav .nav-link").forEach(link => {
        link.addEventListener("click", () => {
            sidebar.classList.remove("open");
        });
    });

    // 4. Current Date
    const currentDate = document.getElementById("currentDate");

    currentDate.textContent = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // 5. Application Data
    // Real teacher applications will be loaded from Spring Boot later.
    let applications = [];

    // 6. Render Applications
    function renderApplications() {

        const tableBody = document.getElementById(
            "applicationsTableBody"
        );

        const searchValue = document
            .getElementById("applicationSearch")
            .value.toLowerCase()
            .trim();

        const selectedStatus = document.getElementById(
            "applicationStatusFilter"
        ).value;

        const filteredApplications = applications.filter(application => {

            const matchesSearch =
                application.fullName.toLowerCase().includes(searchValue) ||
                application.email.toLowerCase().includes(searchValue);

            const matchesStatus =
                selectedStatus === "ALL" ||
                application.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filteredApplications.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-folder-open"></i>
                        <p>No teacher applications available.</p>
                    </td>
                </tr>
            `;
        }

        updateStatistics();
    }

    // 7. Update Statistics
    function updateStatistics() {

        const total = applications.length;

        const pending = applications.filter(
            app => app.status === "PENDING"
        ).length;

        const approved = applications.filter(
            app => app.status === "APPROVED"
        ).length;

        const rejected = applications.filter(
            app => app.status === "REJECTED"
        ).length;

        document.getElementById("totalApplications").textContent = total;
        document.getElementById("pendingApplications").textContent = pending;
        document.getElementById("approvedTeachers").textContent = approved;
        document.getElementById("rejectedApplications").textContent = rejected;

        document.getElementById("pendingNavCount").textContent = pending;
    }

    // 8. Search Applications
    document.getElementById("applicationSearch").addEventListener(
        "input",
        renderApplications
    );

    // 9. Filter Applications
    document.getElementById("applicationStatusFilter").addEventListener(
        "change",
        renderApplications
    );

    // 10. Refresh
    document.getElementById("refreshApplications").addEventListener(
        "click",
        () => {
            renderApplications();
        }
    );

    // Initial Dashboard Load
    renderApplications();

});
