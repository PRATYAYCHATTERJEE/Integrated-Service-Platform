
document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // 1. CONFIGURATION
    // =====================================================

    const API_URL = "http://localhost:8080/api/admin/teacher-applications";

    const $ = (id) => document.getElementById(id);

    let applications = [];
    let adminSession = null;
    let isLoading = false;


    // =====================================================
    // 2. ADMIN SESSION VALIDATION
    // =====================================================

    function clearSession() {
        localStorage.removeItem("adminSession");
        sessionStorage.removeItem("adminSession");
    }

    const savedSession =
        localStorage.getItem("adminSession") ||
        sessionStorage.getItem("adminSession");

    if (!savedSession) {
        window.location.replace("admin-login.html");
        return;
    }

    try {
        adminSession = JSON.parse(savedSession);
    } catch (error) {
        clearSession();
        window.location.replace("admin-login.html");
        return;
    }

    if (
        !adminSession ||
        adminSession.role !== "ADMIN" ||
        adminSession.loggedIn !== true ||
        !adminSession.token
    ) {
        clearSession();
        window.location.replace("admin-login.html");
        return;
    }


    // =====================================================
    // 3. SAFE HTML OUTPUT
    // =====================================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }


    // =====================================================
    // 4. AUTHENTICATED API REQUEST
    // =====================================================

    async function apiRequest(url, options = {}) {

        const response = await fetch(url, {
            ...options,

            headers: {
                ...(options.body ? {
                    "Content-Type": "application/json"
                } : {}),

                "Authorization": `Bearer ${adminSession.token}`,

                ...(options.headers || {})
            }
        });

        const responseText = await response.text();

        let data = null;

        if (responseText) {
            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error("The server returned an invalid response.");
            }
        }

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                "Your admin session is invalid or you are not authorized."
            );
        }

        if (!response.ok) {
            throw new Error(
                data?.message || `Server error: ${response.status}`
            );
        }

        return data;
    }


    // =====================================================
    // 5. SIDEBAR NAVIGATION
    // =====================================================

    const navLinks = document.querySelectorAll(
        ".sidebar-nav .nav-link[data-section]"
    );

    const dashboardViews = document.querySelectorAll(
        ".dashboard-view"
    );

    function showSection(sectionId) {

        const targetSection = $(sectionId);

        if (!targetSection || !targetSection.classList.contains("dashboard-view")) {
            sectionId = "overview";
        }

        // Hide all views
        dashboardViews.forEach(view => {
            view.classList.remove("active");
            view.hidden = true;
        });

        // Show selected view
        const selectedView = $(sectionId);

        if (selectedView) {
            selectedView.hidden = false;
            selectedView.classList.add("active");
        }

        // Update active sidebar link
        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionId
            );
        });

        // Update URL hash
        if (window.location.hash !== `#${sectionId}`) {
            history.replaceState(null, "", `#${sectionId}`);
        }

        // Close mobile sidebar
        $("sidebar")?.classList.remove("open");
    }

    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const sectionId = link.dataset.section;

            showSection(sectionId);

        });

    });

    // Handle direct URL navigation and browser history
    window.addEventListener("hashchange", () => {
        const sectionId = window.location.hash.substring(1) || "overview";
        showSection(sectionId);
    });

    const initialSection =
        window.location.hash.substring(1) || "overview";

    showSection(initialSection);


    // =====================================================
    // 6. LOGOUT
    // =====================================================

    $("adminLogout")?.addEventListener("click", () => {

        clearSession();

        window.location.replace("admin-login.html");

    });


    // =====================================================
    // 7. MOBILE SIDEBAR
    // =====================================================

    $("menuToggle")?.addEventListener("click", () => {

        $("sidebar")?.classList.toggle("open");

    });


    // =====================================================
    // 8. CURRENT DATE
    // =====================================================

    const today = new Date();

    const formattedDate = today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    if ($("currentDate")) {
        $("currentDate").textContent = formattedDate;
    }

    if ($("applicationsDate")) {
        $("applicationsDate").textContent = formattedDate;
    }


    // =====================================================
    // 9. EXPERIENCE FORMATTER
    // =====================================================

    function formatExperience(value) {

        const years = Number(value);

        if (!Number.isFinite(years)) {
            return value || "Not specified";
        }

        if (years === 0) return "Fresher / Less than 1 year";
        if (years < 3) return "1–3 years";
        if (years < 5) return "3–5 years";
        if (years < 10) return "5–10 years";

        return "More than 10 years";
    }


    // =====================================================
    // 10. UPDATE DASHBOARD STATISTICS
    // =====================================================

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


        // Overview statistics
        if ($("totalApplications")) {
            $("totalApplications").textContent = total;
        }

        if ($("pendingApplications")) {
            $("pendingApplications").textContent = pending;
        }

        if ($("approvedTeachers")) {
            $("approvedTeachers").textContent = approved;
        }

        if ($("rejectedApplications")) {
            $("rejectedApplications").textContent = rejected;
        }


        // Application section statistics
        if ($("applicationsTotal")) {
            $("applicationsTotal").textContent = total;
        }

        if ($("applicationsPending")) {
            $("applicationsPending").textContent = pending;
        }

        if ($("applicationsApproved")) {
            $("applicationsApproved").textContent = approved;
        }

        if ($("applicationsRejected")) {
            $("applicationsRejected").textContent = rejected;
        }


        // Sidebar count
        if ($("pendingNavCount")) {
            $("pendingNavCount").textContent = pending;
        }

        if ($("overviewPendingCount")) {
            $("overviewPendingCount").textContent = pending;
        }
    }


    // =====================================================
    // 11. RENDER APPLICATION TABLE
    // =====================================================

    function renderApplications() {

        const tableBody = $("applicationsTableBody");

        if (!tableBody) return;

        const searchValue = $("applicationSearch")?.value
            .toLowerCase()
            .trim() || "";

        const selectedStatus =
            $("applicationStatusFilter")?.value || "ALL";


        const filteredApplications = applications.filter(app => {

            const fullName = (app.fullName || "").toLowerCase();
            const email = (app.email || "").toLowerCase();

            const matchesSearch =
                fullName.includes(searchValue) ||
                email.includes(searchValue);

            const matchesStatus =
                selectedStatus === "ALL" ||
                app.status === selectedStatus;

            return matchesSearch && matchesStatus;

        });


        if (filteredApplications.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-folder-open"></i>
                        <p>No teacher applications found.</p>
                    </td>
                </tr>
            `;

            updateStatistics();
            return;
        }


        tableBody.innerHTML = filteredApplications.map(app => {

            const appliedDate = app.appliedAt
                ? new Date(app.appliedAt).toLocaleDateString("en-IN")
                : "N/A";

            const statusClass = {
                PENDING: "pending",
                APPROVED: "approved",
                REJECTED: "rejected",
                SUSPENDED: "rejected"
            }[app.status] || "";

            return `
                <tr>

                    <td>
                        <strong>${escapeHTML(app.fullName)}</strong>
                    </td>

                    <td>${escapeHTML(app.email)}</td>

                    <td>${escapeHTML(app.qualification)}</td>

                    <td>${escapeHTML(formatExperience(app.experience))}</td>

                    <td>${escapeHTML(appliedDate)}</td>

                    <td>
                        <span class="status-badge ${statusClass}">
                            ${escapeHTML(app.status)}
                        </span>
                    </td>

                    <td class="action-cell">

                        <button
                            class="action-btn view-btn"
                            data-action="view"
                            data-id="${escapeHTML(app.id)}"
                            title="View application">

                            <i class="fa-solid fa-eye"></i>

                        </button>

                        ${app.status === "PENDING" ? `

                            <button
                                class="action-btn approve-btn"
                                data-action="approve"
                                data-id="${escapeHTML(app.id)}"
                                title="Approve application">

                                <i class="fa-solid fa-check"></i>

                            </button>

                            <button
                                class="action-btn reject-btn"
                                data-action="reject"
                                data-id="${escapeHTML(app.id)}"
                                title="Reject application">

                                <i class="fa-solid fa-xmark"></i>

                            </button>

                        ` : ""}

                    </td>

                </tr>
            `;

        }).join("");

        updateStatistics();
    }


    // =====================================================
    // 12. LOAD APPLICATIONS FROM BACKEND
    // =====================================================

    async function loadApplications() {

        if (isLoading) return;

        isLoading = true;

        const tableBody = $("applicationsTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <p>Loading applications...</p>
                    </td>
                </tr>
            `;
        }

        try {

            const data = await apiRequest(API_URL);

            if (!Array.isArray(data)) {
                throw new Error("Unexpected application data received.");
            }

            applications = data;

            renderApplications();

            console.log("Teacher applications loaded:", applications);

        } catch (error) {

            console.error("Application loading error:", error);

            if (tableBody) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="7" class="empty-state">
                            <i class="fa-solid fa-triangle-exclamation"></i>
                            <p>${escapeHTML(error.message)}</p>
                        </td>
                    </tr>
                `;
            }

            if (
                error.message.includes("session") ||
                error.message.includes("authorized")
            ) {
                clearSession();
                window.location.replace("admin-login.html");
            }

        } finally {

            isLoading = false;

        }
    }


    // =====================================================
    // 13. VIEW APPLICATION DETAILS
    // =====================================================

  
async function viewApplication(id) {

    const modal = $("applicationModal");
    const modalBody = $("applicationModalBody");

    if (!modal || !modalBody) return;

    // Open modal
    modal.hidden = false;
    document.body.classList.add("modal-open");

    modalBody.innerHTML = `
        <div class="modal-loading">
            <i class="fa-solid fa-spinner fa-spin"></i>
            <p>Loading teacher information...</p>
        </div>
    `;

    try {

        // Fetch complete application details
        const app = await apiRequest(`${API_URL}/${id}`);

        // Reusable information row
        const infoRow = (label, value) => `
            <div class="teacher-info-item">
                <span>${label}</span>
                <strong>${escapeHTML(value || "Not provided")}</strong>
            </div>
        `;

        // Document button
       
// Secure document viewing button
const documentItem = (label, path, documentType) => `
    <div class="teacher-document-item">

        <div class="document-info">
            <i class="fa-solid fa-file-pdf"></i>
            <span>${escapeHTML(label)}</span>
        </div>

        ${
            path
            ? `<button
                    type="button"
                    class="document-view-btn"
                    data-document-type="${documentType}"
                    data-application-id="${app.id}">

                    <i class="fa-solid fa-eye"></i>
                    View Document

               </button>`
            : `<span class="document-unavailable">
                    Not uploaded
               </span>`
        }

    </div>
`;


        modalBody.innerHTML = `

            <!-- Teacher Profile -->
            <div class="teacher-modal-profile">

                <div class="teacher-modal-avatar">
                    <i class="fa-solid fa-user-tie"></i>
                </div>

                <div>
                    <h3>${escapeHTML(app.fullName)}</h3>
                    <p>${escapeHTML(app.email)}</p>

                    <span class="status-badge ${
                        app.status === "APPROVED" ? "approved" :
                        app.status === "REJECTED" ? "rejected" :
                        "pending"
                    }">
                        ${escapeHTML(app.status)}
                    </span>
                </div>

            </div>

            <!-- Personal Information -->
            <div class="teacher-detail-section">

                <h3><i class="fa-solid fa-user"></i> Personal Information</h3>

                <div class="teacher-info-grid">

                    ${infoRow("Application ID", app.id)}
                    ${infoRow("Full Name", app.fullName)}
                    ${infoRow("Email Address", app.email)}
                    ${infoRow("Phone Number", app.phone)}
                    ${infoRow("Date of Birth", app.dateOfBirth)}
                    ${infoRow("Gender", app.gender)}
                    ${infoRow("Address", app.fullAddress)}
                    ${infoRow("Latitude", app.latitude)}
                    ${infoRow("Longitude", app.longitude)}

                </div>

                <div class="teacher-bio">
                    <span>About Teacher</span>
                    <p>${escapeHTML(app.bio || "No biography provided.")}</p>
                </div>

            </div>

            <!-- Education -->
            <div class="teacher-detail-section">

                <h3><i class="fa-solid fa-graduation-cap"></i> Educational Qualifications</h3>

                <div class="teacher-info-grid">

                    ${infoRow("Highest Qualification", app.qualification)}
                    ${infoRow("Institution", app.institution)}
                    ${infoRow("Specialization", app.specialization)}
                    ${infoRow("Graduation Year", app.graduationYear)}

                </div>

            </div>

            <!-- Teaching Details -->
            <div class="teacher-detail-section">

                <h3><i class="fa-solid fa-chalkboard-user"></i> Teaching Information</h3>

                <div class="teacher-info-grid">

                    ${infoRow("Experience", formatExperience(app.experience))}
                    ${infoRow("Teaching Mode", app.teachingMode)}
                    ${infoRow("Classes", app.classes)}
                    ${infoRow("Subjects", app.subjects)}
                    ${infoRow("Languages", app.languages)}

                </div>

            </div>

            <!-- Identity -->
            <div class="teacher-detail-section">

                <h3><i class="fa-solid fa-id-card"></i> Identity Information</h3>

                <div class="teacher-info-grid">

                    ${infoRow("ID Document Type", app.idType)}

                </div>

            </div>

            <!-- Documents -->
            <div class="teacher-detail-section">

                <h3><i class="fa-solid fa-folder-open"></i> Submitted Documents</h3>

                <div class="teacher-document-list">

                   
${documentItem("Profile Photo", app.profilePhotoPath, "profilePhoto")}

${documentItem("Education Certificate", app.educationCertificatePath, "educationCertificate")}

${documentItem("Experience Certificate", app.experienceCertificatePath, "experienceCertificate")}

${documentItem("Identity Document", app.identityDocumentPath, "identityDocument")}


                </div>

            </div>

            <!-- Application Review -->
            <div class="teacher-detail-section">

                <h3><i class="fa-solid fa-clipboard-check"></i> Application Review</h3>

                <div class="teacher-info-grid">

                    ${infoRow("Applied At", app.appliedAt)}
                    ${infoRow("Reviewed At", app.reviewedAt)}
                    ${infoRow("Admin Remarks", app.adminRemarks)}

                </div>

            </div>

        `;

    } catch (error) {

        console.error("Unable to load application:", error);

        modalBody.innerHTML = `
            <div class="modal-loading">
                <i class="fa-solid fa-triangle-exclamation"
                   style="color:#dc2626"></i>

                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}


/* ==========================================
   SECURE DOCUMENT VIEWER
========================================== */

$("applicationModalBody")?.addEventListener("click", async event => {

    const button = event.target.closest(
        ".document-view-btn[data-document-type]"
    );

    if (!button) return;

    const applicationId = button.dataset.applicationId;
    const documentType = button.dataset.documentType;

    const originalContent = button.innerHTML;

    button.disabled = true;
    button.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';

    try {

        const response = await fetch(
            `${API_URL}/${applicationId}/documents/${documentType}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminSession.token}`
                }
            }
        );

        if (response.status === 401 || response.status === 403) {
            throw new Error("You are not authorized to view this document.");
        }

        if (!response.ok) {
            throw new Error("Document could not be loaded.");
        }

        const blob = await response.blob();

        const contentType = response.headers.get("Content-Type") || "";

        if (
            !contentType.startsWith("image/") &&
            contentType !== "application/pdf"
        ) {
            throw new Error("This document format cannot be previewed.");
        }

        const documentUrl = URL.createObjectURL(blob);

        const previewWindow = window.open("about:blank", "_blank");

        if (!previewWindow) {
            URL.revokeObjectURL(documentUrl);
            throw new Error("Please allow pop-ups to view documents.");
        }

        previewWindow.location.href = documentUrl;

        // Release the temporary browser URL after a reasonable period.
        setTimeout(() => URL.revokeObjectURL(documentUrl), 60000);

    } catch (error) {

        console.error("Document viewing error:", error);

        alert(error.message);

    } finally {

        button.disabled = false;
        button.innerHTML = originalContent;

    }

});






    // =====================================================
    // 14. APPROVE / REJECT APPLICATION
    // =====================================================

    
// =========================================
// REVIEW MODAL LOGIC
// =========================================

let reviewTarget = null;
let reviewSubmitting = false;

const reviewModal = $("reviewModal");
const reviewModalTitle = $("reviewModalTitle");
const reviewModalDescription = $("reviewModalDescription");
const reviewReasonGroup = $("reviewReasonGroup");
const reviewAdminRemarks = $("reviewAdminRemarks");
const confirmReviewBtn = $("confirmReviewBtn");

function openReviewModal(id, status) {

    if (!reviewModal) {
        alert("Review modal not found. Check the HTML.");
        return;
    }

    reviewTarget = { id, status };

    const isApproval = status === "APPROVED";

    reviewModalTitle.textContent = isApproval
        ? "Approve Teacher Application"
        : "Reject Teacher Application";

    reviewModalDescription.textContent = isApproval
        ? "Are you sure you want to approve this teacher? Their account will be activated."
        : "Please provide a reason for rejecting this teacher application.";

    reviewReasonGroup.hidden = isApproval;
    reviewAdminRemarks.value = "";

    confirmReviewBtn.textContent = isApproval
        ? "Approve Application"
        : "Reject Application";

    confirmReviewBtn.classList.toggle("reject-mode", !isApproval);

    reviewModal.hidden = false;
    document.body.classList.add("modal-open");

    if (!isApproval) {
        reviewAdminRemarks.focus();
    }
}

function closeReviewModal() {

    if (reviewSubmitting) return;

    reviewModal.hidden = true;
    document.body.classList.remove("modal-open");
    reviewTarget = null;
}

// Open modal when admin clicks Approve or Reject
function reviewApplication(id, status) {
    openReviewModal(id, status);
}

// Confirm review and send request to backend
confirmReviewBtn?.addEventListener("click", async () => {

    if (!reviewTarget || reviewSubmitting) return;

    const { id, status } = reviewTarget;

    const adminRemarks = reviewAdminRemarks.value.trim();

    if (status === "REJECTED" && !adminRemarks) {
        alert("Please provide a reason for rejection.");
        reviewAdminRemarks.focus();
        return;
    }

    reviewSubmitting = true;
    confirmReviewBtn.disabled = true;
    confirmReviewBtn.textContent = "Processing...";

    try {

        await apiRequest(`${API_URL}/${id}/review`, {
            method: "PATCH",
            body: JSON.stringify({
                status,
                adminRemarks
            })
        });

        alert(
            status === "APPROVED"
                ? "Teacher application approved successfully!"
                : "Teacher application rejected successfully!"
        );

        reviewModal.hidden = true;
        document.body.classList.remove("modal-open");
        reviewTarget = null;

        await loadApplications();

    } catch (error) {

        console.error("Review error:", error);
        alert(error.message || "Unable to process the application.");

    } finally {

        reviewSubmitting = false;
        confirmReviewBtn.disabled = false;

        if (reviewTarget) {
            confirmReviewBtn.textContent =
                reviewTarget.status === "APPROVED"
                    ? "Approve Application"
                    : "Reject Application";
        }

    }
});

// Close modal controls
$("closeReviewModal")?.addEventListener("click", closeReviewModal);
$("cancelReviewBtn")?.addEventListener("click", closeReviewModal);
$("reviewModalOverlay")?.addEventListener("click", closeReviewModal);

// Escape key closes the review modal
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && reviewModal && !reviewModal.hidden) {
        closeReviewModal();
    }
});


    // =====================================================
    // 15. APPLICATION TABLE ACTIONS
    // =====================================================

    $("applicationsTableBody")?.addEventListener(
        "click",
        event => {

            const button = event.target.closest(
                "button[data-action]"
            );

            if (!button) return;

            const id = button.dataset.id;
            const action = button.dataset.action;

            if (action === "view") {
                viewApplication(id);
            }

            if (action === "approve") {
                reviewApplication(id, "APPROVED");
            }

            if (action === "reject") {
                reviewApplication(id, "REJECTED");
            }

        }
    );


    // =====================================================
    // 16. SEARCH APPLICATIONS
    // =====================================================

    $("applicationSearch")?.addEventListener(
        "input",
        renderApplications
    );


    // =====================================================
    // 17. FILTER APPLICATIONS
    // =====================================================

    $("applicationStatusFilter")?.addEventListener(
        "change",
        renderApplications
    );


    // =====================================================
    // 18. REFRESH APPLICATIONS
    // =====================================================

    $("refreshApplications")?.addEventListener(
        "click",
        loadApplications
    );

    
/* ==========================================
   APPLICATION MODAL CLOSE CONTROLS
========================================== */

function closeApplicationModal() {

    const modal = $("applicationModal");

    if (!modal) return;

    modal.hidden = true;
    document.body.classList.remove("modal-open");
}

$("closeApplicationModal")?.addEventListener(
    "click",
    closeApplicationModal
);

$("closeApplicationModalFooter")?.addEventListener(
    "click",
    closeApplicationModal
);

$("modalOverlay")?.addEventListener(
    "click",
    closeApplicationModal
);

document.addEventListener("keydown", event => {

    if (event.key === "Escape" && $("applicationModal") &&
        !$("applicationModal").hidden) {

        closeApplicationModal();
    }

});



    // =====================================================
    // 19. INITIAL DASHBOARD LOAD
    // =====================================================

    updateStatistics();

    loadApplications();

});
