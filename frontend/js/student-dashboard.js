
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
// 12. FIND A TEACHER - DIRECTORY
// ==========================================

const teacherResults = document.getElementById("teacherResults");
const teacherResultsCount = document.getElementById("teacherResultsCount");
const teacherEmptyState = document.getElementById("teacherEmptyState");

const searchTeacherName = document.getElementById("searchTeacherName");
const searchTeacherCity = document.getElementById("searchTeacherCity");
const searchTeacherSubject = document.getElementById("searchTeacherSubject");

const searchTeacherButton = document.getElementById("searchTeacherButton");
const clearTeacherSearch = document.getElementById("clearTeacherSearch");
const teacherSort = document.getElementById("teacherSort");

const teacherFeeModal = document.getElementById("teacherFeeModal");
const teacherFeeModalBody = document.getElementById("teacherFeeModalBody");
const closeTeacherFeeModal = document.getElementById("closeTeacherFeeModal");

let availableTeachers = [];


// ==========================================
// 13. LOAD TEACHERS FROM BACKEND
// ==========================================

async function loadTeachers() {

    if (!teacherResults) return;

    teacherResults.innerHTML = `
        <div class="teacher-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading available teachers...</p>
        </div>
    `;

    try {

        const params = new URLSearchParams();

        const name = searchTeacherName?.value.trim();
        const city = searchTeacherCity?.value.trim();
        const subject = searchTeacherSubject?.value.trim();

        if (name) params.append("name", name);
        if (city) params.append("city", city);
        if (subject) params.append("subject", subject);

        const response = await fetch(
            `http://localhost:8080/api/public/teachers?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve teachers.");
        }

        availableTeachers = await response.json();

        displayTeachers(availableTeachers);

    } catch (error) {

        console.error("Teacher directory error:", error);

        teacherResults.innerHTML = `
            <div class="teacher-empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Unable to Load Teachers</h3>
                <p>Please check your backend connection and try again.</p>
            </div>
        `;
    }
}


// ==========================================
// 14. DISPLAY TEACHER CARDS
// ==========================================

function displayTeachers(teachers) {

    if (!teacherResults) return;

    teacherResults.innerHTML = "";

    if (teacherResultsCount) {
        teacherResultsCount.textContent =
            `${teachers.length} teacher${teachers.length !== 1 ? "s" : ""} found`;
    }

    if (teachers.length === 0) {

        teacherEmptyState.style.display = "block";
        return;
    }

    teacherEmptyState.style.display = "none";

    teachers.forEach(teacher => {

        const card = document.createElement("article");

        card.className = "teacher-card";

        const subjects = Array.isArray(teacher.subjects)
            ? teacher.subjects
            : [];

        const subjectHTML = subjects.map(subject => `
            <span class="teacher-subject-tag">
                ${escapeHTML(subject)}
            </span>
        `).join("");

        const photoURL = teacher.profilePhotoUrl
            ? `http://localhost:8080${teacher.profilePhotoUrl}`
            : "assets/default-avatar.png";

        card.innerHTML = `
            <div class="teacher-card-top">

                <img
                    class="teacher-card-image"
                    src="${escapeHTML(photoURL)}"
                    alt="Teacher profile"
                    onerror="this.onerror=null;this.src='assets/default-avatar.png';"
                >

                <h3>${escapeHTML(teacher.fullName || "Teacher")}</h3>

                <p class="teacher-card-city">
                    <i class="fas fa-map-marker-alt"></i>
                    ${escapeHTML(teacher.city || "Location unavailable")}
                </p>

            </div>

            <div class="teacher-card-body">

                <div class="teacher-card-subjects">
                    ${subjectHTML || "Subjects not available"}
                </div>

                <p class="teacher-card-location">
                    <i class="fas fa-graduation-cap"></i>
                    ${escapeHTML(teacher.qualification || "Qualification not available")}
                </p>

                <p class="teacher-card-location">
                    <i class="fas fa-briefcase"></i>
                    ${teacher.experience ?? 0} years experience
                </p>

                <p class="teacher-card-privacy">
                    <i class="fas fa-shield-alt"></i>
                    Contact details are protected
                </p>

                <div class="teacher-card-actions">

                    <button
                        type="button"
                        class="teacher-admission-btn"
                        data-action="admission"
                        data-id="${Number(teacher.id)}"
                    >
                        Apply for Admission
                    </button>

                    <button
                        type="button"
                        class="teacher-fee-btn"
                        data-action="fees"
                        data-id="${Number(teacher.id)}"
                    >
                        View Fee Details
                    </button>

                </div>

            </div>
        `;

        teacherResults.appendChild(card);
    });
}


// ==========================================
// 15. SEARCH BUTTON
// ==========================================

if (searchTeacherButton) {

    searchTeacherButton.addEventListener("click", loadTeachers);
}


// ==========================================
// 16. CLEAR SEARCH FILTERS
// ==========================================

if (clearTeacherSearch) {

    clearTeacherSearch.addEventListener("click", () => {

        searchTeacherName.value = "";
        searchTeacherCity.value = "";
        searchTeacherSubject.value = "";

        loadTeachers();
    });
}


// ==========================================
// 17. SORT TEACHERS
// ==========================================

if (teacherSort) {

    teacherSort.addEventListener("change", () => {

        let sortedTeachers = [...availableTeachers];

        if (teacherSort.value === "name") {

            sortedTeachers.sort((a, b) =>
                (a.fullName || "").localeCompare(b.fullName || "")
            );
        }

        displayTeachers(sortedTeachers);
    });
}


// ==========================================
// 18. TEACHER CARD BUTTONS
// ==========================================

if (teacherResults) {

    teacherResults.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const teacherId = Number(button.dataset.id);

        if (button.dataset.action === "fees") {

            // Fee details API will be connected in the next step.
            const teacher = availableTeachers.find(
                item => Number(item.id) === teacherId
            );

            if (teacher) {
                teacherFeeModalBody.innerHTML = `
                    <h3>${escapeHTML(teacher.fullName)}</h3>
                    <p>Fee details will be loaded from the database.</p>
                `;

                teacherFeeModal.classList.add("active");
            }
        }

        if (button.dataset.action === "admission") {

            alert("Admission request functionality will be connected next.");
        }
    });
}


// ==========================================
// 19. CLOSE FEE MODAL
// ==========================================

if (closeTeacherFeeModal) {

    closeTeacherFeeModal.addEventListener("click", () => {
        teacherFeeModal.classList.remove("active");
    });
}

if (teacherFeeModal) {

    teacherFeeModal.addEventListener("click", event => {

        if (event.target === teacherFeeModal) {
            teacherFeeModal.classList.remove("active");
        }
    });
}


// ==========================================
// 20. INITIAL TEACHER DIRECTORY LOAD
// ==========================================

loadTeachers();


    // ==========================================
    // 12. INITIAL LOAD
    // ==========================================

    loadStudentProfile();

});
