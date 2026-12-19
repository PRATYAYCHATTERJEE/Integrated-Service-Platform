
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

        if (sectionId === "students") {
    loadTeacherStudents();
}
    }

    
// ==========================================
// MANDATORY TEACHER FEE REMINDER
// ==========================================

function createFeeReminder() {

    if (document.getElementById("mandatoryFeeReminder")) {
        return;
    }

    // Add reminder styling
    const style = document.createElement("style");

    style.id = "mandatoryFeeReminderStyles";

    style.textContent = `
        #mandatoryFeeReminder {
            position: fixed;
            top: 20px;
            right: 25px;
            width: min(390px, calc(100vw - 35px));
            padding: 22px;
            background: #fff8e7;
            border: 1px solid #f4c66a;
            border-left: 5px solid #e99a16;
            border-radius: 14px;
            box-shadow: 0 10px 35px rgba(0,0,0,0.16);
            z-index: 99999;
            animation: feeReminderAppear 0.35s ease;
        }

        #mandatoryFeeReminder h3 {
            color: #92400e;
            font-size: 18px;
            margin: 0 0 10px;
        }

        #mandatoryFeeReminder p {
            color: #78350f;
            font-size: 14px;
            line-height: 1.6;
            margin-bottom: 15px;
        }

        #mandatoryFeeReminder button {
            width: 100%;
            padding: 12px;
            border: none;
            border-radius: 8px;
            background: #e99a16;
            color: white;
            font-weight: 700;
            cursor: pointer;
        }

        #mandatoryFeeReminder button:hover {
            background: #c77d08;
        }

        #mandatoryFeeReminder .fee-reminder-arrow {
            display: block;
            margin-top: 12px;
            color: #b45309;
            font-size: 14px;
            font-weight: 700;
        }

        @keyframes feeReminderAppear {
            from {
                opacity: 0;
                transform: translateY(-15px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @media(max-width: 600px) {
            #mandatoryFeeReminder {
                top: 10px;
                right: 10px;
            }
        }
    `;

    document.head.appendChild(style);

    // Create reminder
    const reminder = document.createElement("div");

    reminder.id = "mandatoryFeeReminder";

    reminder.innerHTML = `
        <h3>
            <i class="fas fa-exclamation-triangle"></i>
            Complete Your Fee Details
        </h3>

        <p>
            Your fee structure has not been saved yet.
            Students cannot send you admission requests
            until you complete your fee details.
        </p>

        <button type="button" id="goToFeeManagement">
            Fill Fee Details
            <i class="fas fa-arrow-right"></i>
        </button>

        <span class="fee-reminder-arrow">
            <i class="fas fa-arrow-left"></i>
            Go to Fee Management in the sidebar
        </span>
    `;

    document.body.appendChild(reminder);

    // Navigate to Fee Management
    document.getElementById("goToFeeManagement")
        .addEventListener("click", function () {

            showSection("appointments");

            reminder.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        });
}


// Remove reminder after successful fee completion
function hideFeeReminder() {

    const reminder = document.getElementById(
        "mandatoryFeeReminder"
    );

    if (reminder) {
        reminder.remove();
    }
}


// Check fee completion from backend
async function checkTeacherFeeStatus() {

    try {

        const response = await fetch(
            "http://localhost:8080/api/teacher/fees/status",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${teacherSession.token}`,
                    "Accept": "application/json"
                }
            }
        );

        if (response.status === 401 || response.status === 403) {
            throw new Error("SESSION_EXPIRED");
        }

        if (!response.ok) {
            throw new Error("Unable to check fee completion.");
        }

        const result = await response.json();

        if (result.feeDetailsCompleted === true) {
            hideFeeReminder();
        } else {
            createFeeReminder();
        }

    } catch (error) {

        console.error("Fee completion check failed:", error);

        if (error.message === "SESSION_EXPIRED") {
            logout();
        }

    }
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


    
// ==========================================
// TEACHER FEE MANAGEMENT
// ==========================================

const teacherFeeForm = document.getElementById("teacherFeeForm");

const subjectFeeRows = document.getElementById("subjectFeeRows");
const addSubjectButton = document.getElementById("addSubjectFee");
const subjectLimitMessage = document.getElementById("subjectLimitMessage");

const feeSaveStatus = document.getElementById("feeSaveStatus");
const saveTeacherFeesButton = document.getElementById("saveTeacherFees");

const MAX_SUBJECTS = 3;


// ==========================================
// 1. UPDATE SUBJECT ROWS
// ==========================================

function updateSubjectRows() {

    if (!subjectFeeRows) return;

    const rows = subjectFeeRows.querySelectorAll(".fee-dynamic-row");

    const currentCount = rows.length;

    if (addSubjectButton) {
        addSubjectButton.disabled = currentCount >= MAX_SUBJECTS;
    }

    if (subjectLimitMessage) {
        subjectLimitMessage.textContent =
            `${currentCount} of ${MAX_SUBJECTS} subjects added.`;

        if (currentCount >= MAX_SUBJECTS) {
            subjectLimitMessage.textContent =
                "Maximum 3 subjects allowed.";
        }
    }

    rows.forEach((row, index) => {

        const removeButton = row.querySelector(".fee-remove-btn");

        if (removeButton) {
            removeButton.style.display =
                currentCount > 1 ? "inline-flex" : "none";
        }

        const subjectInput = row.querySelector(
            'input[name="subjectName"]'
        );

        if (subjectInput) {
            subjectInput.placeholder = `Subject ${index + 1}`;
        }
    });
}


// ==========================================
// 2. ADD SUBJECT ROW
// ==========================================

if (addSubjectButton && subjectFeeRows) {

    addSubjectButton.addEventListener("click", function () {

        const currentCount =
            subjectFeeRows.querySelectorAll(".fee-dynamic-row").length;

        if (currentCount >= MAX_SUBJECTS) {
            updateSubjectRows();
            return;
        }

        const newRow = document.createElement("div");

        newRow.className = "fee-dynamic-row";

        newRow.innerHTML = `
            <div class="fee-input-group">
                <label>Subject Name</label>
                <input
                    type="text"
                    name="subjectName"
                    placeholder="Enter subject name"
                    maxlength="100"
                    required
                >
            </div>

            <div class="fee-input-group">
                <label>Subject Fee (₹)</label>
                <input
                    type="number"
                    name="subjectFee"
                    placeholder="Enter fee"
                    min="0"
                    step="0.01"
                    required
                >
            </div>

            <button
                type="button"
                class="fee-remove-btn"
                aria-label="Remove subject"
            >
                Remove
            </button>
        `;

        subjectFeeRows.appendChild(newRow);

        updateSubjectRows();
    });


    // ==========================================
    // 3. REMOVE SUBJECT ROW
    // ==========================================

    subjectFeeRows.addEventListener("click", function (event) {

        const removeButton = event.target.closest(".fee-remove-btn");

        if (!removeButton) return;

        const rows =
            subjectFeeRows.querySelectorAll(".fee-dynamic-row");

        if (rows.length <= 1) return;

        removeButton.closest(".fee-dynamic-row").remove();

        updateSubjectRows();
    });

    updateSubjectRows();
}


// ==========================================
// 4. COLLECT ALL FEE INFORMATION
// ==========================================

function collectTeacherFees() {

    const subjectRows = subjectFeeRows
        ? subjectFeeRows.querySelectorAll(".fee-dynamic-row")
        : [];

    const subjects = [];

    subjectRows.forEach(row => {

        const subjectName = row
            .querySelector('input[name="subjectName"]')
            .value.trim();

        const subjectFee = Number(
            row.querySelector('input[name="subjectFee"]').value
        );

        subjects.push({
            subjectName: subjectName,
            fee: subjectFee
        });
    });

    return {

        monthlyFee: Number(
            document.getElementById("monthlyFee").value
        ),

        subjects: subjects,

        oneToOneFee: Number(
            document.getElementById("oneToOneFee").value
        ),

        groupFee: Number(
            document.getElementById("groupFee").value
        ),

        onlineFee: Number(
            document.getElementById("onlineFee").value
        ),

        offlineFee: Number(
            document.getElementById("offlineFee").value
        )
    };
}


// ==========================================
// 5. VALIDATE FEE INFORMATION
// ==========================================

function validateTeacherFees(fees) {

    const feeValues = [
        fees.monthlyFee,
        fees.oneToOneFee,
        fees.groupFee,
        fees.onlineFee,
        fees.offlineFee
    ];

    if (feeValues.some(fee =>
        !Number.isFinite(fee) || fee < 0
    )) {
        alert("Please enter valid fee amounts.");
        return false;
    }

    if (fees.subjects.length < 1 ||
        fees.subjects.length > MAX_SUBJECTS) {

        alert("Please add between 1 and 3 subjects.");
        return false;
    }

    const subjectNames = fees.subjects.map(subject =>
        subject.subjectName.toLowerCase()
    );

    if (fees.subjects.some(subject =>
        !subject.subjectName ||
        !Number.isFinite(subject.fee) ||
        subject.fee < 0
    )) {
        alert("Please enter a valid subject name and fee.");
        return false;
    }

    if (new Set(subjectNames).size !== subjectNames.length) {
        alert("Please do not enter the same subject more than once.");
        return false;
    }

    return true;
}



// ==========================================
// 6. SAVE FEE INFORMATION TO DATABASE
// ==========================================

if (teacherFeeForm) {

    teacherFeeForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const fees = collectTeacherFees();

        if (!validateTeacherFees(fees)) {
            return;
        }

        // Get logged-in teacher session
        const teacherSession = JSON.parse(
            localStorage.getItem("teacherSession") ||
            sessionStorage.getItem("teacherSession") ||
            "null"
        );

        if (!teacherSession || !teacherSession.token) {
            alert("Your session has expired. Please log in again.");
            window.location.href = "login.html?role=TEACHER";
            return;
        }

        try {

            saveTeacherFeesButton.disabled = true;
            saveTeacherFeesButton.textContent = "Saving...";

            if (feeSaveStatus) {
                feeSaveStatus.textContent = "Saving fee structure...";
                feeSaveStatus.classList.remove("fee-ready");
            }

            const response = await fetch(
                "http://localhost:8080/api/teacher/fees",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${teacherSession.token}`
                    },

                    body: JSON.stringify(fees)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to save fee structure."
                );
            }

            // Verify fee completion with backend
await checkTeacherFeeStatus();

            if (feeSaveStatus) {
                feeSaveStatus.textContent =
                    "Fee structure saved successfully!";

                feeSaveStatus.classList.add("fee-ready");
            }

            saveTeacherFeesButton.textContent = "Saved Successfully";

           showFeePopup(
    "Fees Saved Successfully!",
    "Your teaching fee structure has been saved securely. Students will be able to view your fees when searching for teachers."
);
            console.log("Saved fee information:", result);

        } catch (error) {

           showFeePopup(
    "Unable to Save!",
    error.message || "Something went wrong while saving your fees."
);

            if (feeSaveStatus) {
                feeSaveStatus.textContent = "Failed to save fees.";
                feeSaveStatus.classList.remove("fee-ready");
            }

            alert(error.message || "Something went wrong while saving fees.");

        } finally {

            saveTeacherFeesButton.disabled = false;

            setTimeout(() => {
                saveTeacherFeesButton.textContent = "Save Fee Structure";
            }, 2000);
        }

    });
}



// ==========================================
// 7. LOAD SAVED TEACHER FEES
// ==========================================

async function loadTeacherFees() {

    try {

        const teacherSession = JSON.parse(
            localStorage.getItem("teacherSession") ||
            sessionStorage.getItem("teacherSession") ||
            "null"
        );

        if (!teacherSession || !teacherSession.token) {
            return;
        }

        const response = await fetch(
            "http://localhost:8080/api/teacher/fees",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${teacherSession.token}`
                }
            }
        );

        // No saved fees yet
        if (response.status === 404) {
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load saved fee information.");
        }

        const fees = await response.json();

        // Fill fixed fee fields
        document.getElementById("monthlyFee").value =
            fees.monthlyFee ?? "";

        document.getElementById("oneToOneFee").value =
            fees.oneToOneFee ?? "";

        document.getElementById("groupFee").value =
            fees.groupFee ?? "";

        document.getElementById("onlineFee").value =
            fees.onlineFee ?? "";

        document.getElementById("offlineFee").value =
            fees.offlineFee ?? "";

        // Restore subject rows
        if (subjectFeeRows && Array.isArray(fees.subjects)) {

            // Keep the first row and remove the others
            const existingRows =
                subjectFeeRows.querySelectorAll(".fee-dynamic-row");

            existingRows.forEach((row, index) => {
                if (index > 0) {
                    row.remove();
                }
            });

            const subjects = fees.subjects.slice(0, MAX_SUBJECTS);

            subjects.forEach((subject, index) => {

                if (index > 0 && addSubjectButton) {
                    addSubjectButton.click();
                }

                const rows =
                    subjectFeeRows.querySelectorAll(".fee-dynamic-row");

                const currentRow = rows[index];

                if (currentRow) {

                    currentRow.querySelector(
                        'input[name="subjectName"]'
                    ).value = subject.subjectName ?? "";

                    currentRow.querySelector(
                        'input[name="subjectFee"]'
                    ).value = subject.fee ?? "";
                }
            });

            updateSubjectRows();
        }

        if (feeSaveStatus) {
            feeSaveStatus.textContent = "Saved fee structure loaded.";
            feeSaveStatus.classList.add("fee-ready");
        }

        console.log("Teacher fees loaded:", fees);

    } catch (error) {

        console.error("Loading teacher fees failed:", error);

        if (feeSaveStatus) {
            feeSaveStatus.textContent = "Could not load saved fees.";
        }
    }
}


// ==========================================
// CUSTOM FEE POPUP
// ==========================================

function showFeePopup(title, message) {

    const popup = document.getElementById("feePopup");

    document.getElementById("feePopupTitle").textContent = title;
    document.getElementById("feePopupMessage").textContent = message;

    popup.classList.add("active");
}

document.getElementById("feePopupButton").addEventListener("click", () => {
    document.getElementById("feePopup").classList.remove("active");
});

// Close when clicking outside the popup
document.getElementById("feePopup").addEventListener("click", (event) => {

    if (event.target.id === "feePopup") {
        event.currentTarget.classList.remove("active");
    }

});



    // ==========================================
    // TEACHER STUDENT MANAGEMENT
    // ==========================================

    let pendingStudents = [];
    let activeStudents = [];

    const studentsContent = $("studentsContent");

    // Safely display student information
    function escapeStudentHTML(value) {
        return String(value ?? "Not provided").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // Authenticated request for teacher admission APIs
    async function teacherAdmissionRequest(url, method = "GET") {

        const response = await fetch(url, {
            method: method,
            headers: {
                "Authorization": `Bearer ${teacherSession.token}`,
                "Accept": "application/json"
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error("Your session has expired. Please log in again.");
        }

        let result = null;

        try {
            result = await response.json();
        } catch {
            result = null;
        }

        if (!response.ok) {
            throw new Error(
                result?.message || "Unable to complete the request."
            );
        }

        return result;
    }

    // Load teacher's pending and active students
    async function loadTeacherStudents() {

        if (!studentsContent) return;

        studentsContent.innerHTML = "<p>Loading student information...</p>";

        try {

            const [pending, active] = await Promise.all([
                teacherAdmissionRequest(
                    "http://localhost:8080/api/teacher/admissions/pending"
                ),
                teacherAdmissionRequest(
                    "http://localhost:8080/api/teacher/admissions/active"
                )
            ]);

            pendingStudents = Array.isArray(pending) ? pending : [];
            activeStudents = Array.isArray(active) ? active : [];

            displayTeacherStudents();

            // Update dashboard total students
            if ($("totalStudents")) {
                $("totalStudents").textContent = activeStudents.length;
            }

        } catch (error) {

            console.error("Student loading error:", error);

            studentsContent.innerHTML = `
                <p class="student-error">
                    ${escapeStudentHTML(error.message)}
                </p>
            `;

            if (error.message.includes("session has expired")) {
                alert(error.message);
                logout();
            }
        }
    }

    // Display pending and active student sections
    function displayTeacherStudents() {

        if (!studentsContent) return;

        studentsContent.innerHTML = `
            <div class="teacher-student-tabs">
                <button type="button" class="student-tab active"
                    data-student-tab="pending">
                    Pending Approval (${pendingStudents.length})
                </button>

                <button type="button" class="student-tab"
                    data-student-tab="active">
                    Active Students (${activeStudents.length})
                </button>
            </div>

            <div id="teacherStudentList"></div>
        `;

        studentsContent.querySelectorAll("[data-student-tab]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    studentsContent.querySelectorAll("[data-student-tab]")
                        .forEach(tab => tab.classList.remove("active"));

                    button.classList.add("active");

                    displayStudentList(button.dataset.studentTab);
                });
            });

        displayStudentList("pending");
    }

    // Display a particular student list
    function displayStudentList(type) {

        const container = $("teacherStudentList");

        if (!container) return;

        const students = type === "pending"
            ? pendingStudents
            : activeStudents;

        if (students.length === 0) {

            container.innerHTML = `
                <div class="student-empty-state">
                    <i class="fa-solid fa-user-graduate"></i>
                    <h3>
                        ${type === "pending"
                            ? "No pending admission requests"
                            : "No active students yet"}
                    </h3>
                    <p>
                        ${type === "pending"
                            ? "New admin-approved admissions will appear here."
                            : "Students you approve will appear here."}
                    </p>
                </div>
            `;

            return;
        }

        container.innerHTML = students.map(student => `

            <div class="teacher-student-card">

                <div class="teacher-student-card-header">

                    <div class="student-avatar">
                        <i class="fa-solid fa-user-graduate"></i>
                    </div>

                    <div class="student-heading-info">
                        <h3>${escapeStudentHTML(student.studentName)}</h3>

                        <span>
                            Class: ${escapeStudentHTML(student.studentClass)}
                        </span>
                    </div>

                    <span class="student-status ${
                        type === "pending" ? "pending" : "approved"
                    }">
                        ${type === "pending"
                            ? "Waiting for your approval"
                            : "Active Student"}
                    </span>

                </div>

                <div class="teacher-student-details">

                    <div>
                        <strong>Student Phone</strong>
                        <span>${escapeStudentHTML(student.studentPhone)}</span>
                    </div>

                    <div>
                        <strong>Guardian Name</strong>
                        <span>${escapeStudentHTML(student.guardianName)}</span>
                    </div>

                    <div>
                        <strong>Guardian Phone</strong>
                        <span>${escapeStudentHTML(student.guardianPhone)}</span>
                    </div>

                    <div>
                        <strong>School</strong>
                        <span>${escapeStudentHTML(student.schoolName)}</span>
                    </div>

                    <div>
                        <strong>Subjects</strong>
                        <span>${escapeStudentHTML(student.subjects)}</span>
                    </div>

                    <div>
                        <strong>Teaching Mode</strong>
                        <span>${escapeStudentHTML(student.teachingMode)}</span>
                    </div>

                    <div class="student-full-width">
                        <strong>Address</strong>
                        <span>${escapeStudentHTML(student.studentAddress)}</span>
                    </div>

                    <div class="student-full-width">
                        <strong>Additional Message</strong>
                        <span>${escapeStudentHTML(student.additionalMessage)}</span>
                    </div>

                </div>

                ${type === "pending" ? `
                    <div class="student-card-actions">

                        <button
                            type="button"
                            class="approve-student-btn"
                            data-admission-id="${student.id}">

                            <i class="fa-solid fa-check-circle"></i>
                            Approve Student

                        </button>

                    </div>
                ` : ""}

            </div>

        `).join("");

        // Attach approval button events
        container.querySelectorAll(".approve-student-btn")
            .forEach(button => {

                button.addEventListener("click", () => {

                    const admissionId = button.dataset.admissionId;

                    showStudentApprovalWarning(admissionId);
                });
            });
    }

    // Warning popup before teacher approval
    function showStudentApprovalWarning(admissionId) {

        let popup = $("studentApprovalWarning");

        if (!popup) {

            popup = document.createElement("div");

            popup.id = "studentApprovalWarning";

            popup.style.cssText = `
                position: fixed;
                inset: 0;
                background: rgba(0,0,0,0.65);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                z-index: 100000;
            `;

            popup.innerHTML = `
                <div style="
                    background: white;
                    width: 100%;
                    max-width: 440px;
                    padding: 30px;
                    border-radius: 16px;
                    text-align: center;
                    color: #222;
                ">

                    <div style="
                        font-size: 38px;
                        color: #e99a16;
                        margin-bottom: 15px;
                    ">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                    </div>

                    <h2 style="margin-bottom:12px;">
                        Confirm Student Approval
                    </h2>

                    <p style="
                        color:#555;
                        line-height:1.7;
                        margin-bottom:22px;
                    ">
                        Before approving this student, please contact them
                        or their guardian and verify the submitted details.

                        Once approved, the student will become your active
                        student and receive a confirmation notification.
                    </p>

                    <div style="
                        display:flex;
                        gap:12px;
                        justify-content:center;
                        flex-wrap:wrap;
                    ">

                        <button type="button" id="cancelStudentApproval"
                            style="
                                padding:12px 20px;
                                border:1px solid #ccc;
                                background:white;
                                border-radius:8px;
                                cursor:pointer;
                            ">
                            Cancel
                        </button>

                        <button type="button" id="confirmStudentApproval"
                            style="
                                padding:12px 20px;
                                border:none;
                                background:#16a34a;
                                color:white;
                                border-radius:8px;
                                cursor:pointer;
                                font-weight:600;
                            ">
                            Yes, Approve Student
                        </button>

                    </div>

                </div>
            `;

            document.body.appendChild(popup);
        }

        popup.style.display = "flex";

        $("cancelStudentApproval").onclick = () => {
            popup.style.display = "none";
        };

        $("confirmStudentApproval").onclick = async () => {

            const confirmButton = $("confirmStudentApproval");

            confirmButton.disabled = true;
            confirmButton.textContent = "Approving...";

            try {

                await teacherAdmissionRequest(
                    `http://localhost:8080/api/teacher/admissions/${admissionId}/approve`,
                    "PATCH"
                );

                popup.style.display = "none";

                alert(
                    "Student approved successfully! They have been notified."
                );

                await loadTeacherStudents();

            } catch (error) {

                alert(error.message);

                if (error.message.includes("session has expired")) {
                    logout();
                }

            } finally {

                confirmButton.disabled = false;
                confirmButton.textContent = "Yes, Approve Student";
            }
        };
    }


    // ========================================
    // 10. INITIAL LOAD
    // ========================================
    loadTeacherFees();
    loadTeacherProfile();
    checkTeacherFeeStatus();
});
