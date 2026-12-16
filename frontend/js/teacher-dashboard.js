
document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // 1. CONFIGURATION
    // ========================================

    const API_URL = "http://localhost:8080/api/auth";

    const $ = id => document.getElementById(id);

    let teacherSession = null;


    // ========================================
    // 2. SESSION VALIDATION
    // ========================================

    function getTeacherSession() {

        const savedSession =
            localStorage.getItem("teacherSession") ||
            sessionStorage.getItem("teacherSession");

        if (!savedSession) return null;

        try {
            return JSON.parse(savedSession);
        } catch {
            return null;
        }
    }

    teacherSession = getTeacherSession();

    if (
        !teacherSession ||
        teacherSession.role !== "TEACHER" ||
        teacherSession.loggedIn !== true ||
        !teacherSession.token
    ) {
        window.location.replace("login.html?role=TEACHER");
        return;
    }


    // ========================================
    // 3. AUTHENTICATED API REQUEST
    // ========================================

    async function apiRequest(url) {

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${teacherSession.token}`,
                "Accept": "application/json"
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error("Your session has expired. Please log in again.");
        }

        if (!response.ok) {
            throw new Error(`Unable to load information (${response.status}).`);
        }

        return response.json();
    }


    // ========================================
    // 4. LOGOUT
    // ========================================

    function logout() {

        localStorage.removeItem("teacherSession");
        sessionStorage.removeItem("teacherSession");

        localStorage.removeItem("authToken");
        sessionStorage.removeItem("authToken");

        localStorage.removeItem("userRole");
        sessionStorage.removeItem("userRole");

        localStorage.removeItem("userEmail");
        sessionStorage.removeItem("userEmail");

        localStorage.removeItem("userName");
        sessionStorage.removeItem("userName");

        window.location.replace("login.html?role=TEACHER");
    }

    $("teacherLogout")?.addEventListener("click", logout);
    $("settingsLogout")?.addEventListener("click", logout);


    // ========================================
    // 5. DISPLAY TEACHER INFORMATION
    // ========================================

    function displayTeacherInfo(teacher) {

        const name = teacher.fullName || teacher.name || "Teacher";
        const email = teacher.email || teacherSession.email || "";

        $("sidebarTeacherName").textContent = name;
        $("topbarTeacherName").textContent = name;
        $("welcomeTeacherName").textContent = name;

        $("overviewTeacherName").textContent = name;
        $("overviewTeacherEmail").textContent = email;

        $("profilePageName").textContent = name;
        $("profilePageEmail").textContent = email;

        $("settingsEmail").textContent = email;

        // Keep the local session details up to date.
        teacherSession.fullName = name;
        teacherSession.email = email;

        const storage = localStorage.getItem("teacherSession")
            ? localStorage
            : sessionStorage;

        storage.setItem("teacherSession", JSON.stringify(teacherSession));
    }

    
    // ========================================
    // LOAD TEACHER REGISTRATION PHOTO
    // ========================================

    async function loadTeacherProfilePhoto() {

        const defaultPhoto = "assets/default-avatar.png";

        const imageIds = [
            "sidebarProfileImage",
            "topbarProfileImage",
            "overviewProfileImage",
            "profilePageImage"
        ];

        const images = imageIds
            .map(id => $(id))
            .filter(Boolean);

        // Show default avatar initially.
        images.forEach(img => {
            img.src = defaultPhoto;
        });

        try {

            const response = await fetch(
                "http://localhost:8080/api/teacher/profile-photo",
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${teacherSession.token}`
                    }
                }
            );

            if (!response.ok) {
                console.warn(
                    "Registration photo unavailable:",
                    response.status
                );
                return;
            }

            const photoBlob = await response.blob();
            const photoURL = URL.createObjectURL(photoBlob);

            images.forEach(img => {
                img.src = photoURL;
            });

            console.log("Teacher registration photo loaded successfully.");

        } catch (error) {
            console.error("Teacher photo loading error:", error);
        }
    }




    // ========================================
    // 6. LOAD TEACHER PROFILE
    // ========================================

    async function loadTeacherProfile() {

        try {

            const teacher = await apiRequest(`${API_URL}/profile`);

           displayTeacherInfo(teacher);
loadTeacherProfilePhoto();
loadTeacherDetails();

            console.log("Teacher profile loaded:", teacher);

        } catch (error) {

            console.error("Profile loading error:", error);

            if (error.message.includes("session has expired")) {
                alert(error.message);
                logout();
                return;
            }

            // Keep the dashboard usable with the login details.
            displayTeacherInfo(teacherSession);

        }
    }


    
    // ========================================
    // LOAD COMPLETE TEACHER REGISTRATION DETAILS
    // ========================================

    async function loadTeacherDetails() {

        const container = $("profileInformation");

        if (!container) return;

        container.innerHTML = "<p>Loading profile information...</p>";

        try {

            const teacher = await apiRequest(
                "http://localhost:8080/api/teacher/profile"
            );

            // Update teacher name and email everywhere.
            displayTeacherInfo(teacher);

            // Show missing values clearly.
            const value = (item) => {
                if (item === null || item === undefined || item === "") {
                    return "Not provided";
                }

                if (Array.isArray(item)) {
                    return item.length ? item.join(", ") : "Not provided";
                }

                return String(item);
            };

            // Escape HTML to safely display user-submitted information.
            const escapeHTML = (item) => {
                return value(item).replace(/[&<>"']/g, char => ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                })[char]);
            };

            const sections = [
                {
                    title: "Personal Information",
                    fields: [
                        ["Full Name", teacher.fullName],
                        ["Email Address", teacher.email],
                        ["Phone Number", teacher.phone],
                        ["Date of Birth", teacher.dateOfBirth],
                        ["Gender", teacher.gender]
                    ]
                },
                {
                    title: "Educational Information",
                    fields: [
                        ["Qualification", teacher.qualification],
                        ["Institution", teacher.institution],
                        ["Specialization", teacher.specialization],
                        ["Graduation Year", teacher.graduationYear]
                    ]
                },
                {
                    title: "Professional Information",
                    fields: [
                        ["Teaching Experience", teacher.experience
                            ? `${teacher.experience} years`
                            : teacher.experience],
                        ["Teaching Mode", teacher.teachingMode],
                        ["Classes", teacher.classes],
                        ["Subjects", teacher.subjects],
                        ["Languages", teacher.languages]
                    ]
                },
                {
                    title: "About Teacher",
                    fields: [
                        ["Introduction / Bio", teacher.bio]
                    ]
                },
                {
                    title: "Location Information",
                    fields: [
                        ["Full Address", teacher.fullAddress],
                        ["Latitude", teacher.latitude],
                        ["Longitude", teacher.longitude]
                    ]
                },
                {
                    title: "Verification Information",
                    fields: [
                        ["Identity Document Type", teacher.idType],
                        ["Application Status", teacher.status]
                    ]
                }
            ];

            container.innerHTML = sections.map(section => `
                <div class="profile-info-section">
                    <h3>${escapeHTML(section.title)}</h3>

                    <div class="profile-info-grid">
                        ${section.fields.map(([label, fieldValue]) => `
                            <div class="profile-info-item">
                                <span>${escapeHTML(label)}</span>
                                <strong>${escapeHTML(fieldValue)}</strong>
                            </div>
                        `).join("")}
                    </div>
                </div>
            `).join("");

            console.log("Complete teacher details loaded:", teacher);

        } catch (error) {

            console.error("Teacher details loading error:", error);

            container.innerHTML = `
                <p>Unable to load teacher profile information.
                Please refresh the page.</p>
            `;
        }
    }



    // ========================================
    // 7. SIDEBAR NAVIGATION
    // ========================================

    const navLinks = document.querySelectorAll(
        ".sidebar-nav .nav-link[data-section]"
    );

    const dashboardViews = document.querySelectorAll(
        ".dashboard-view"
    );

    function showSection(sectionId) {

        const target = $(sectionId);

        if (!target || !target.classList.contains("dashboard-view")) {
            sectionId = "overview";
        }

        dashboardViews.forEach(view => {
            view.classList.remove("active");
        });

        $(sectionId)?.classList.add("active");

        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionId
            );
        });

        if (window.location.hash !== `#${sectionId}`) {
            history.replaceState(null, "", `#${sectionId}`);
        }

        $("sidebar")?.classList.remove("open");
    }

    navLinks.forEach(link => {

        link.addEventListener("click", event => {
            event.preventDefault();
            showSection(link.dataset.section);
        });

    });

    document.querySelectorAll("[data-section-link]").forEach(button => {

        button.addEventListener("click", () => {
            showSection(button.dataset.sectionLink);
        });

    });

    window.addEventListener("hashchange", () => {
        showSection(window.location.hash.substring(1) || "overview");
    });

    showSection(window.location.hash.substring(1) || "overview");


    // ========================================
    // 8. MOBILE SIDEBAR
    // ========================================

    $("menuToggle")?.addEventListener("click", () => {
        $("sidebar")?.classList.toggle("open");
    });


    // ========================================
    // 9. CURRENT DATE
    // ========================================

    const today = new Date();

    $("currentDate").textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


    // ========================================
    // 10. INITIAL LOAD
    // ========================================

    loadTeacherProfile();

});
