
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

    const API_BASE_URL = "http://localhost:8080";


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

    let currentStudentName = userName || "Student";

    // ==========================================
// NOTIFICATION ELEMENTS
// ==========================================

const notificationBell = document.getElementById("notificationBell");
const notificationCount = document.getElementById("notificationCount");
const notificationPanel = document.getElementById("notificationPanel");
const notificationList = document.getElementById("notificationList");

const markAllNotificationsRead = document.getElementById(
    "markAllNotificationsRead"
);
    // ==========================================
    // 3. HTML ESCAPE
    // ==========================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, function (char) {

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
    // 4. DISPLAY STUDENT INFORMATION
    // ==========================================

    function displayStudentInfo(student) {

        const fullName = student.fullName || userName || "Student";
        const email = student.email || userEmail || "";

        currentStudentName = fullName;

        document.getElementById("sidebarStudentName").textContent =
            fullName;

        document.getElementById("welcomeStudentName").textContent =
            fullName;

        document.getElementById("settingsStudentEmail").textContent =
            email;

        const studentNameInput =
            document.getElementById("admissionStudentName");

        if (studentNameInput) {
            studentNameInput.value = fullName;
        }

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
    // 5. LOAD STUDENT PROFILE
    // ==========================================

    async function loadStudentProfile() {

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/auth/profile`,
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
        
        if (sectionId === "admissions") {
    loadApprovedAdmissions();
}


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

            showSection(this.dataset.section);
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
                `${API_BASE_URL}/api/public/teachers?${params.toString()}`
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

            if (teacherEmptyState) {
                teacherEmptyState.style.display = "block";
            }

            return;
        }

        if (teacherEmptyState) {
            teacherEmptyState.style.display = "none";
        }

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
                ? `${API_BASE_URL}${teacher.profilePhotoUrl}`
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
                        ${Number(teacher.experience) || 0} years experience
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
    // 18. ADMISSION MODAL ELEMENTS
    // ==========================================

    const admissionModal = document.getElementById("admissionModal");
    const admissionForm = document.getElementById("admissionForm");

    const admissionTeacherId = document.getElementById("admissionTeacherId");
    const admissionTeacherName = document.getElementById("admissionTeacherName");

    const admissionStudentName = document.getElementById("admissionStudentName");

    const closeAdmissionModal = document.getElementById("closeAdmissionModal");
    const cancelAdmissionButton = document.getElementById("cancelAdmissionButton");
    const submitAdmissionButton = document.getElementById("submitAdmissionButton");


    // ==========================================
    // 19. OPEN ADMISSION MODAL
    // ==========================================

    function openAdmissionModal(teacher) {

        if (!admissionModal || !admissionForm) {
            alert("Admission form is unavailable. Please refresh the page.");
            return;
        }

        admissionForm.reset();

        admissionTeacherId.value = teacher.id;
        admissionTeacherName.textContent = teacher.fullName || "Selected Teacher";

        if (admissionStudentName) {
            admissionStudentName.value = currentStudentName;
        }

        admissionModal.style.display = "flex";
        admissionModal.classList.add("active");

        document.body.style.overflow = "hidden";
    }


    // ==========================================
    // 20. CLOSE ADMISSION MODAL
    // ==========================================

    function closeAdmissionForm() {

        if (!admissionModal) return;

        admissionModal.classList.remove("active");
        admissionModal.style.display = "none";

        document.body.style.overflow = "";
    }


    if (closeAdmissionModal) {
        closeAdmissionModal.addEventListener("click", closeAdmissionForm);
    }

    if (cancelAdmissionButton) {
        cancelAdmissionButton.addEventListener("click", closeAdmissionForm);
    }

    if (admissionModal) {

        admissionModal.addEventListener("click", event => {

            if (event.target === admissionModal) {
                closeAdmissionForm();
            }

        });
    }

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" &&
            admissionModal?.classList.contains("active")) {

            closeAdmissionForm();
        }
    });


    
// ==========================================
// 21. TEACHER CARD BUTTONS
// ==========================================

if (teacherResults) {

    teacherResults.addEventListener("click", async event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const teacherId = Number(button.dataset.id);

        const teacher = availableTeachers.find(
            item => Number(item.id) === teacherId
        );

        if (!teacher) return;

        // VIEW FEE DETAILS
        if (button.dataset.action === "fees") {

            teacherFeeModalBody.innerHTML = `
                <div class="teacher-fee-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Loading fee details...</p>
                </div>
            `;

            teacherFeeModal.classList.add("active");

            try {

                const response = await fetch(
                    `${API_BASE_URL}/api/public/teachers/${teacherId}/fees`,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${authToken}`
                        }
                    }
                );

                if (response.status === 401) {
                    logout();
                    return;
                }

                if (response.status === 404) {
                    teacherFeeModalBody.innerHTML = `
                        <div class="teacher-fee-empty">
                            <i class="fas fa-info-circle"></i>
                            <h3>Fee Details Not Available</h3>
                            <p>
                                ${escapeHTML(teacher.fullName)}
                                has not saved their fee details yet.
                            </p>
                        </div>
                    `;
                    return;
                }

                if (!response.ok) {
                    throw new Error("Unable to load fee details.");
                }

                const fee = await response.json();

                const formatMoney = amount => {
                    const value = Number(amount);

                    return Number.isFinite(value)
                        ? new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: "INR",
                            maximumFractionDigits: 2
                        }).format(value)
                        : "Not available";
                };

                const subjectHTML = Array.isArray(fee.subjects)
                    && fee.subjects.length > 0
                    ? fee.subjects.map(subject => `
                        <div class="teacher-fee-row">
                            <span>${escapeHTML(subject.subjectName)}</span>
                            <strong>${formatMoney(subject.fee)}</strong>
                        </div>
                    `).join("")
                    : `<p class="teacher-fee-muted">No subject-wise fees added.</p>`;

                const updatedDate = fee.updatedAt
                    ? new Date(fee.updatedAt).toLocaleDateString("en-IN")
                    : "Not available";

                teacherFeeModalBody.innerHTML = `
                    <div class="teacher-fee-details">

                        <div class="teacher-fee-profile">
                            <h3>${escapeHTML(teacher.fullName)}</h3>
                            <p>Verified Teacher Fee Structure</p>
                        </div>

                        <div class="teacher-fee-highlight">
                            <span>Monthly Tuition Fee</span>
                            <strong>${formatMoney(fee.monthlyFee)}</strong>
                        </div>

                        <div class="teacher-fee-section">
                            <h4>
                                <i class="fas fa-book"></i>
                                Subject-wise Fees
                            </h4>
                            ${subjectHTML}
                        </div>

                        <div class="teacher-fee-section">
                            <h4>
                                <i class="fas fa-chalkboard-teacher"></i>
                                Class Type Fees
                            </h4>

                            <div class="teacher-fee-row">
                                <span>One-to-One Class</span>
                                <strong>${formatMoney(fee.oneToOneFee)}</strong>
                            </div>

                            <div class="teacher-fee-row">
                                <span>Group Class</span>
                                <strong>${formatMoney(fee.groupFee)}</strong>
                            </div>
                        </div>

                        <div class="teacher-fee-section">
                            <h4>
                                <i class="fas fa-laptop"></i>
                                Teaching Mode Fees
                            </h4>

                            <div class="teacher-fee-row">
                                <span>Online Classes</span>
                                <strong>${formatMoney(fee.onlineFee)}</strong>
                            </div>

                            <div class="teacher-fee-row">
                                <span>Offline Classes</span>
                                <strong>${formatMoney(fee.offlineFee)}</strong>
                            </div>
                        </div>

                        <p class="teacher-fee-updated">
                            Last updated: ${escapeHTML(updatedDate)}
                        </p>

                    </div>
                `;

            } catch (error) {

                console.error("Teacher fee loading error:", error);

                teacherFeeModalBody.innerHTML = `
                    <div class="teacher-fee-empty">
                        <i class="fas fa-exclamation-circle"></i>
                        <h3>Unable to Load Fees</h3>
                        <p>Please try again later.</p>
                    </div>
                `;
            }
        }

        // APPLY FOR ADMISSION
        if (button.dataset.action === "admission") {
            openAdmissionModal(teacher);
        }

    });
}


    // ==========================================
    // 22. SUBMIT ADMISSION REQUEST
    // ==========================================

    if (admissionForm) {

        admissionForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            if (!admissionForm.reportValidity()) {
                return;
            }

            const teacherId = Number(admissionTeacherId.value);

            if (!teacherId) {
                alert("Please select a valid teacher.");
                return;
            }

            const admissionData = {

                teacherApplicationId: teacherId,

                studentClass:
                    document.getElementById("admissionStudentClass").value.trim(),

                schoolName:
                    document.getElementById("admissionSchoolName").value.trim(),

                studentAddress:
                    document.getElementById("admissionStudentAddress").value.trim(),

                studentPhone:
                    document.getElementById("admissionStudentPhone").value.trim(),

                guardianName:
                    document.getElementById("admissionGuardianName").value.trim(),

                guardianPhone:
                    document.getElementById("admissionGuardianPhone").value.trim(),

                subjects:
                    document.getElementById("admissionSubjects").value.trim(),

                teachingMode:
                    document.getElementById("admissionTeachingMode").value,

                additionalMessage:
                    document.getElementById("admissionAdditionalMessage").value.trim()
            };

            const originalButtonHTML = submitAdmissionButton.innerHTML;

            submitAdmissionButton.disabled = true;

            submitAdmissionButton.innerHTML = `
                <i class="fas fa-spinner fa-spin"></i>
                Submitting...
            `;

            try {

                const response = await fetch(
                    `${API_BASE_URL}/api/student/admissions`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${authToken}`
                        },

                        body: JSON.stringify(admissionData)
                    }
                );

                const result = await response.json().catch(() => ({}));

                if (response.status === 401 || response.status === 403) {

                    if (response.status === 401) {
                        logout();
                        return;
                    }

                    throw new Error(
                        result.message ||
                        "You are not authorized to submit this request."
                    );
                }

                if (!response.ok) {

                    throw new Error(
                        result.message ||
                        result.error ||
                        "Unable to submit admission request. Please try again."
                    );
                }

                alert(
                    result.message ||
                    "Admission request submitted successfully. Waiting for admin approval."
                );

                closeAdmissionForm();

                admissionForm.reset();

                showSection("admissions");

                const totalAdmissions =
                    document.getElementById("totalAdmissions");

                if (totalAdmissions) {

                    const currentCount =
                        Number(totalAdmissions.textContent) || 0;

                    totalAdmissions.textContent = currentCount + 1;
                }

            } catch (error) {

                console.error("Admission submission error:", error);

                alert(error.message);

            } finally {

                submitAdmissionButton.disabled = false;
                submitAdmissionButton.innerHTML = originalButtonHTML;
            }

        });
    }


    // ==========================================
    // 23. CLOSE FEE MODAL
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
// 24. MY ADMISSIONS - APPROVED TEACHERS
// ==========================================

const admissionsContent = document.getElementById("admissionsContent");

async function loadApprovedAdmissions() {

    if (!admissionsContent) return;

    admissionsContent.innerHTML = `
        <div class="teacher-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading your admissions...</p>
        </div>
    `;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/student/admissions/approved`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${authToken}`
                }
            }
        );

        if (response.status === 401) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load approved admissions.");
        }

        const admissions = await response.json();

       await displayApprovedAdmissions(admissions);

        const approvedCount = document.getElementById("approvedAdmissions");

        if (approvedCount) {
            approvedCount.textContent = admissions.length;
        }

    } catch (error) {

        console.error("Approved admissions error:", error);

        admissionsContent.innerHTML = `
            <div class="content-card">
                <h3>Unable to load admissions</h3>
                <p>Please refresh the page and try again.</p>
            </div>
        `;
    }
}



async function displayApprovedAdmissions(admissions) {

    if (!admissionsContent) return;

    if (!Array.isArray(admissions) || admissions.length === 0) {

        admissionsContent.innerHTML = `
            <div class="content-card">
                <i class="fas fa-graduation-cap"></i>
                <h2>No Approved Admissions Yet</h2>
                <p>
                    Once the administrator approves your admission request,
                    your teacher details will appear here.
                </p>
                <button class="primary-btn"
                        data-section-link="find-teacher">
                    Find a Teacher
                </button>
            </div>
        `;

        return;
    }

    const formatMoney = amount => {
        if (amount === null || amount === undefined || amount === "") {
            return "Not provided";
        }

        const value = Number(amount);

        return Number.isFinite(value)
            ? new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 2
            }).format(value)
            : "Not provided";
    };

    // Fetch saved fee details for each approved teacher.
    const admissionCards = await Promise.all(
        admissions.map(async admission => {

            let fee = null;

            try {

                const feeResponse = await fetch(
                    `${API_BASE_URL}/api/public/teachers/${admission.teacherId}/fees`,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${authToken}`
                        }
                    }
                );

                if (feeResponse.status === 401) {
                    logout();
                    return "";
                }

                if (feeResponse.ok) {
                    fee = await feeResponse.json();
                }

            } catch (error) {
                console.error(
                    `Fee loading error for teacher ${admission.teacherId}:`,
                    error
                );
            }

            const teacher = {
                name: admission.teacherName || "Teacher",
                email: admission.teacherEmail || "Not available",
                phone: admission.teacherPhone || "Not available",
                photo: admission.profilePhotoUrl
                    ? `${API_BASE_URL}${admission.profilePhotoUrl}`
                    : "assets/default-avatar.png",
                bio: admission.bio || "No biography provided.",
                qualification: admission.qualification || "Not provided",
                institution: admission.institution || "Not provided",
                specialization: admission.specialization || "Not provided",
                graduationYear: admission.graduationYear || "Not provided",
                experience: admission.experience ?? "Not provided",
                subjects: admission.subjects || [],
                classes: admission.classes || [],
                languages: admission.languages || [],
                teachingMode: admission.teachingMode || "Not provided",
                city: admission.city || "Not provided",
                address: admission.fullAddress || "Not provided"
            };

            const subjects = Array.isArray(teacher.subjects)
                ? teacher.subjects.join(", ")
                : teacher.subjects;

            const classes = Array.isArray(teacher.classes)
                ? teacher.classes.join(", ")
                : teacher.classes;

            const languages = Array.isArray(teacher.languages)
                ? teacher.languages.join(", ")
                : teacher.languages;

            const approvedDate = admission.approvedAt
                ? new Date(admission.approvedAt).toLocaleDateString("en-IN")
                : "Not available";

            // Subject-wise fee list.
            const subjectFeesHTML =
                fee && Array.isArray(fee.subjects) && fee.subjects.length > 0
                    ? fee.subjects.map(subject => `
                        <div class="admission-fee-row">
                            <span>${escapeHTML(subject.subjectName || "Subject")}</span>
                            <strong>${formatMoney(subject.fee)}</strong>
                        </div>
                    `).join("")
                    : `<p class="admission-fee-muted">No subject-wise fees available.</p>`;

            // Complete fee section.
            const feeHTML = fee
                ? `
                    <div class="admission-fee-section">

                        <h3>
                            <i class="fas fa-wallet"></i>
                            Teacher Fee Structure
                        </h3>

                        <div class="admission-fee-monthly">
                            <span>Monthly Tuition Fee</span>
                            <strong>${formatMoney(fee.monthlyFee)}</strong>
                        </div>

                        <div class="admission-fee-subsection">
                            <h4>Subject-wise Fees</h4>
                            ${subjectFeesHTML}
                        </div>

                        <div class="admission-fee-subsection">
                            <h4>Class Type Fees</h4>

                            <div class="admission-fee-row">
                                <span>One-to-One Class</span>
                                <strong>${formatMoney(fee.oneToOneFee)}</strong>
                            </div>

                            <div class="admission-fee-row">
                                <span>Group Class</span>
                                <strong>${formatMoney(fee.groupFee)}</strong>
                            </div>
                        </div>

                        <div class="admission-fee-subsection">
                            <h4>Teaching Mode Fees</h4>

                            <div class="admission-fee-row">
                                <span>Online Classes</span>
                                <strong>${formatMoney(fee.onlineFee)}</strong>
                            </div>

                            <div class="admission-fee-row">
                                <span>Offline Classes</span>
                                <strong>${formatMoney(fee.offlineFee)}</strong>
                            </div>
                        </div>

                        <p class="admission-fee-updated">
                            Last updated:
                            ${fee.updatedAt
                                ? escapeHTML(new Date(fee.updatedAt).toLocaleDateString("en-IN"))
                                : "Not available"}
                        </p>

                    </div>
                `
                : `
                    <div class="admission-fee-unavailable">
                        <i class="fas fa-info-circle"></i>
                        <div>
                            <strong>Fee details unavailable</strong>
                            <p>The teacher's saved fee details could not be retrieved.</p>
                        </div>
                    </div>
                `;

            return `
                <article class="content-card approved-admission-card">

                    <div class="approved-admission-header">

                        <img
                            src="${escapeHTML(teacher.photo)}"
                            alt="Teacher profile"
                            onerror="this.onerror=null;this.src='assets/default-avatar.png';"
                        >

                        <div>
                            <span class="admission-approved-label">
                                <i class="fas fa-check-circle"></i>
                                Admission Approved
                            </span>

                            <h2>${escapeHTML(teacher.name)}</h2>

                            <p>
                                <i class="fas fa-map-marker-alt"></i>
                                ${escapeHTML(teacher.city)}
                            </p>
                        </div>

                    </div>

                    <div class="approved-admission-details">

                        <h3>Admission Information</h3>

                        <p><strong>Class:</strong>
                            ${escapeHTML(admission.studentClass || "Not provided")}
                        </p>

                        <p><strong>School:</strong>
                            ${escapeHTML(admission.schoolName || "Not provided")}
                        </p>

                        <p><strong>Requested Subjects:</strong>
                            ${escapeHTML(admission.requestedSubjects || "Not provided")}
                        </p>

                        <p><strong>Requested Teaching Mode:</strong>
                            ${escapeHTML(admission.requestedTeachingMode || "Not provided")}
                        </p>

                        <p><strong>Approved Date:</strong>
                            ${escapeHTML(approvedDate)}
                        </p>

                        <h3>Teacher Contact Details</h3>

                        <p><strong>Email:</strong>
                            ${escapeHTML(teacher.email)}
                        </p>

                        <p><strong>Phone:</strong>
                            ${escapeHTML(teacher.phone)}
                        </p>

                        <h3>Professional Information</h3>

                        <p><strong>Qualification:</strong>
                            ${escapeHTML(teacher.qualification)}
                        </p>

                        <p><strong>Institution:</strong>
                            ${escapeHTML(teacher.institution)}
                        </p>

                        <p><strong>Specialization:</strong>
                            ${escapeHTML(teacher.specialization)}
                        </p>

                        <p><strong>Graduation Year:</strong>
                            ${escapeHTML(teacher.graduationYear)}
                        </p>

                        <p><strong>Experience:</strong>
                            ${escapeHTML(teacher.experience)} years
                        </p>

                        <p><strong>Subjects:</strong>
                            ${escapeHTML(subjects || "Not provided")}
                        </p>

                        <p><strong>Classes:</strong>
                            ${escapeHTML(classes || "Not provided")}
                        </p>

                        <p><strong>Languages:</strong>
                            ${escapeHTML(languages || "Not provided")}
                        </p>

                        <p><strong>Teaching Mode:</strong>
                            ${escapeHTML(teacher.teachingMode)}
                        </p>

                        <p><strong>Address:</strong>
                            ${escapeHTML(teacher.address)}
                        </p>

                        <p><strong>About Teacher:</strong>
                            ${escapeHTML(teacher.bio)}
                        </p>

                        ${feeHTML}

                    </div>

                </article>
            `;
        })
    );

    admissionsContent.innerHTML = admissionCards.join("");
}


// ==========================================
// 25. STUDENT NOTIFICATIONS
// ==========================================

async function loadNotifications() {

    if (!notificationList) return;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/student/notifications`,
            {
                headers: {
                    "Authorization": `Bearer ${authToken}`
                }
            }
        );

        if (response.status === 401) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load notifications.");
        }

        const notifications = await response.json();

        displayNotifications(notifications);

        await loadUnreadNotificationCount();

    } catch (error) {

        console.error("Notification loading error:", error);

        notificationList.innerHTML = `
            <p class="notification-empty">
                Unable to load notifications.
            </p>
        `;
    }
}


function displayNotifications(notifications) {

    if (!notificationList) return;

    if (!notifications || notifications.length === 0) {

        notificationList.innerHTML = `
            <p class="notification-empty">
                No notifications yet.
            </p>
        `;

        return;
    }

    notificationList.innerHTML = notifications.map(notification => {

        const date = notification.createdAt
            ? new Date(notification.createdAt).toLocaleString("en-IN")
            : "";

        return `
            <div class="notification-item ${notification.isRead ? "read" : "unread"}">

                <div class="notification-item-icon">
                    <i class="fas fa-bell"></i>
                </div>

                <div class="notification-item-content">

                    <h4>${escapeHTML(notification.title)}</h4>

                    <p>${escapeHTML(notification.message)}</p>

                    <small>${escapeHTML(date)}</small>

                    ${
                        !notification.isRead
                        ? `
                            <button
                                type="button"
                                class="mark-notification-read"
                                data-notification-id="${Number(notification.id)}">
                                Mark as read
                            </button>
                        `
                        : `<span class="notification-read-label">Read</span>`
                    }

                </div>

            </div>
        `;

    }).join("");
}


async function loadUnreadNotificationCount() {

    if (!notificationCount) return;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/student/notifications/unread-count`,
            {
                headers: {
                    "Authorization": `Bearer ${authToken}`
                }
            }
        );

        if (!response.ok) return;

        const result = await response.json();

        const count = Number(result.unreadCount) || 0;

        notificationCount.textContent = count > 99 ? "99+" : count;

        notificationCount.style.display =
            count > 0 ? "flex" : "none";

    } catch (error) {

        console.error("Unread notification count error:", error);
    }
}


// OPEN / CLOSE NOTIFICATION PANEL

if (notificationBell && notificationPanel) {

    notificationBell.addEventListener("click", () => {

        notificationPanel.classList.toggle("active");

        if (notificationPanel.classList.contains("active")) {
            loadNotifications();
        }

    });

}


// MARK ONE NOTIFICATION AS READ

if (notificationList) {

    notificationList.addEventListener("click", async event => {

        const button = event.target.closest(".mark-notification-read");

        if (!button) return;

        const notificationId = Number(button.dataset.notificationId);

        if (!notificationId) return;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/student/notifications/${notificationId}/read`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${authToken}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to mark notification as read.");
            }

            await loadNotifications();

        } catch (error) {

            console.error(error);
            alert(error.message);
        }

    });

}


// MARK ALL NOTIFICATIONS AS READ

if (markAllNotificationsRead) {

    markAllNotificationsRead.addEventListener("click", async () => {

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/student/notifications/read-all`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${authToken}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to mark notifications as read.");
            }

            await loadNotifications();

        } catch (error) {

            console.error(error);
            alert(error.message);
        }

    });

}


// CLOSE PANEL WHEN CLICKING OUTSIDE

document.addEventListener("click", event => {

    if (
        notificationPanel &&
        notificationBell &&
        !notificationPanel.contains(event.target) &&
        !notificationBell.contains(event.target)
    ) {
        notificationPanel.classList.remove("active");
    }

});

    // ==========================================
    // 24. INITIAL LOAD
    // ==========================================

    loadTeachers();

    loadStudentProfile();
     
    loadApprovedAdmissions();

loadUnreadNotificationCount();



});
