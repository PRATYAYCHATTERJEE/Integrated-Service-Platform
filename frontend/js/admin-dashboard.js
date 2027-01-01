
document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // 1. CONFIGURATION
    // =====================================================

    const API_URL = "http://localhost:8080/api/admin/teacher-applications";
    const ADMISSIONS_API_URL = "http://localhost:8080/api/admin/admissions";
    const RENTAL_API_URL = "http://localhost:8080/api/admin/rental-applications";
    const ROOM_APPLICATIONS_API_URL = `${RENTAL_API_URL}/rooms`;
    const SERVANT_APPLICATIONS_API_URL =
        "http://localhost:8080/api/domestic-help/admin/workers";

    const $ = (id) => document.getElementById(id);

    let applications = [];
    let admissions = [];
    let rentalApplications = [];
    let roomApplications = [];
    let servantApplications = [];
    let isLoadingServantApplications = false;
let isLoadingRoomApplications = false;
let isLoadingRentals = false;
    let adminSession = null;
    let isLoading = false;
    let isLoadingAdmissions = false;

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

    const dashboardViews = document.querySelectorAll(".dashboard-view");

    function showSection(sectionId) {
        const targetSection = $(sectionId);

        if (!targetSection ||
            !targetSection.classList.contains("dashboard-view")) {
            sectionId = "overview";
        }

        dashboardViews.forEach(view => {
            view.classList.remove("active");
            view.hidden = true;
        });

        const selectedView = $(sectionId);

        if (selectedView) {
            selectedView.hidden = false;
            selectedView.classList.add("active");
        }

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

        if ($("pendingNavCount")) {
            $("pendingNavCount").textContent = pending;
        }

        if ($("overviewPendingCount")) {
            $("overviewPendingCount").textContent = pending;
        }
    }

    // =====================================================
    // 11. RENDER TEACHER APPLICATION TABLE
    // =====================================================

    function renderApplications() {
        const tableBody = $("applicationsTableBody");
        if (!tableBody) return;

        const searchValue = $("applicationSearch")?.value
            .toLowerCase().trim() || "";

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
                    <td><strong>${escapeHTML(app.fullName)}</strong></td>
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
                        <button class="action-btn view-btn"
                                data-action="view"
                                data-id="${escapeHTML(app.id)}"
                                title="View application">
                            <i class="fa-solid fa-eye"></i>
                        </button>

                        ${app.status === "PENDING" ? `
                            <button class="action-btn approve-btn"
                                    data-action="approve"
                                    data-id="${escapeHTML(app.id)}"
                                    title="Approve application">
                                <i class="fa-solid fa-check"></i>
                            </button>

                            <button class="action-btn reject-btn"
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
    // 12. LOAD TEACHER APPLICATIONS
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
    // 13. VIEW TEACHER APPLICATION DETAILS
    // =====================================================

    async function viewApplication(id) {
        const modal = $("applicationModal");
        const modalBody = $("applicationModalBody");

        if (!modal || !modalBody) return;

        modal.hidden = false;
        document.body.classList.add("modal-open");

        modalBody.innerHTML = `
            <div class="modal-loading">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Loading teacher information...</p>
            </div>
        `;

        try {
            const app = await apiRequest(`${API_URL}/${id}`);

            const infoRow = (label, value) => `
                <div class="teacher-info-item">
                    <span>${label}</span>
                    <strong>${escapeHTML(value || "Not provided")}</strong>
                </div>
            `;

            const documentItem = (label, path, documentType) => `
                <div class="teacher-document-item">
                    <div class="document-info">
                        <i class="fa-solid fa-file-pdf"></i>
                        <span>${escapeHTML(label)}</span>
                    </div>

                    ${
                        path
                            ? `<button type="button"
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

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-graduation-cap"></i> Educational Qualifications</h3>
                    <div class="teacher-info-grid">
                        ${infoRow("Highest Qualification", app.qualification)}
                        ${infoRow("Institution", app.institution)}
                        ${infoRow("Specialization", app.specialization)}
                        ${infoRow("Graduation Year", app.graduationYear)}
                    </div>
                </div>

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

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-id-card"></i> Identity Information</h3>
                    <div class="teacher-info-grid">
                        ${infoRow("ID Document Type", app.idType)}
                    </div>
                </div>

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-folder-open"></i> Submitted Documents</h3>
                    <div class="teacher-document-list">
                        ${documentItem("Profile Photo", app.profilePhotoPath, "profilePhoto")}
                        ${documentItem("Education Certificate", app.educationCertificatePath, "educationCertificate")}
                        ${documentItem("Experience Certificate", app.experienceCertificatePath, "experienceCertificate")}
                        ${documentItem("Identity Document", app.identityDocumentPath, "identityDocument")}
                    </div>
                </div>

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

    // =====================================================
    // 14. SECURE TEACHER DOCUMENT VIEWER
    // =====================================================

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
    // 15. TEACHER APPLICATION REVIEW MODAL
    // =====================================================

    let reviewTarget = null;
    let reviewSubmitting = false;

    const reviewModal = $("reviewModal");
    const reviewModalTitle = $("reviewModalTitle");
    const reviewModalDescription = $("reviewModalDescription");
    const reviewReasonGroup = $("reviewReasonGroup");
    const reviewAdminRemarks = $("reviewAdminRemarks");
    const confirmReviewBtn = $("confirmReviewBtn");

    function openReviewModal(id, status, type = "TEACHER") {
        if (!reviewModal) {
            alert("Review modal not found. Check the HTML.");
            return;
        }

        reviewTarget = { id, status, type };

        const isApproval = status === "APPROVED";
        const isAdmission = type === "ADMISSION";

        reviewModalTitle.textContent = isApproval
            ? (isAdmission ? "Approve Admission Request" : "Approve Teacher Application")
            : (isAdmission ? "Reject Admission Request" : "Reject Teacher Application");

        reviewModalDescription.textContent = isApproval
            ? (isAdmission
                ? "Are you sure you want to approve this student admission request?"
                : "Are you sure you want to approve this teacher? Their account will be activated.")
            : (isAdmission
                ? "Please provide a reason for rejecting this admission request."
                : "Please provide a reason for rejecting this teacher application.");

        reviewReasonGroup.hidden = isApproval;
        reviewAdminRemarks.value = "";

        confirmReviewBtn.textContent = isApproval
            ? (isAdmission ? "Approve Admission" : "Approve Application")
            : (isAdmission ? "Reject Admission" : "Reject Application");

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

    function reviewApplication(id, status, type = "TEACHER") {
        openReviewModal(id, status, type);
    }

    confirmReviewBtn?.addEventListener("click", async () => {
        if (!reviewTarget || reviewSubmitting) return;

        const { id, status, type } = reviewTarget;
        const adminRemarks = reviewAdminRemarks.value.trim();

        if (status === "REJECTED" && !adminRemarks) {
            alert("Please provide a reason for rejection.");
            reviewAdminRemarks.focus();
            return;
        }

        reviewSubmitting = true;
        confirmReviewBtn.disabled = true;
        confirmReviewBtn.textContent = "Processing...";

        const endpoint = type === "ADMISSION"
            ? `${ADMISSIONS_API_URL}/${id}/review`
            : `${API_URL}/${id}/review`;

        try {
            await apiRequest(endpoint, {
                method: "PATCH",
                body: JSON.stringify({
                    status,
                    adminRemarks
                })
            });

            alert(
                type === "ADMISSION"
                    ? (status === "APPROVED"
                        ? "Admission request approved successfully!"
                        : "Admission request rejected successfully!")
                    : (status === "APPROVED"
                        ? "Teacher application approved successfully!"
                        : "Teacher application rejected successfully!")
            );

            reviewModal.hidden = true;
            document.body.classList.remove("modal-open");
            reviewTarget = null;

            if (type === "ADMISSION") {
                await loadAdmissions();
            } else {
                await loadApplications();
            }

        } catch (error) {
            console.error("Review error:", error);
            alert(error.message || "Unable to process the request.");

        } finally {
            reviewSubmitting = false;
            confirmReviewBtn.disabled = false;

            if (reviewTarget) {
                const isAdmission = reviewTarget.type === "ADMISSION";
                const isApproval = reviewTarget.status === "APPROVED";

                confirmReviewBtn.textContent = isApproval
                    ? (isAdmission ? "Approve Admission" : "Approve Application")
                    : (isAdmission ? "Reject Admission" : "Reject Application");
            }
        }
    });

    $("closeReviewModal")?.addEventListener("click", closeReviewModal);
    $("cancelReviewBtn")?.addEventListener("click", closeReviewModal);
    $("reviewModalOverlay")?.addEventListener("click", closeReviewModal);

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && reviewModal && !reviewModal.hidden) {
            closeReviewModal();
        }
    });

    // =====================================================
    // 16. TEACHER APPLICATION TABLE ACTIONS
    // =====================================================

    $("applicationsTableBody")?.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "view") {
            viewApplication(id);
        }

        if (action === "approve") {
            reviewApplication(id, "APPROVED", "TEACHER");
        }

        if (action === "reject") {
            reviewApplication(id, "REJECTED", "TEACHER");
        }
    });

    // =====================================================
    // 17. TEACHER APPLICATION SEARCH AND FILTER
    // =====================================================

    $("applicationSearch")?.addEventListener("input", renderApplications);

    $("applicationStatusFilter")?.addEventListener(
        "change",
        renderApplications
    );

    $("refreshApplications")?.addEventListener("click", loadApplications);

    // =====================================================
    // 18. TEACHER APPLICATION MODAL CLOSE CONTROLS
    // =====================================================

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
        if (
            event.key === "Escape" &&
            $("applicationModal") &&
            !$("applicationModal").hidden
        ) {
            closeApplicationModal();
        }
    });

    // =====================================================
    // 19. ADMISSION APPROVAL
    // =====================================================

    function formatAdmissionDate(value) {
        if (!value) return "N/A";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "N/A"
            : date.toLocaleDateString("en-IN");
    }

    function showAdmissionDetails(admission) {
        const details = [
            `Admission ID: ${admission.id ?? "N/A"}`,
            `Student: ${admission.studentName ?? "N/A"}`,
            `Student Email: ${admission.studentEmail ?? "N/A"}`,
            `Student Phone: ${admission.studentPhone ?? "N/A"}`,
            `Class: ${admission.studentClass ?? "N/A"}`,
            `School: ${admission.schoolName ?? "Not provided"}`,
            `Address: ${admission.studentAddress ?? "N/A"}`,
            `Guardian: ${admission.guardianName ?? "N/A"}`,
            `Guardian Phone: ${admission.guardianPhone ?? "N/A"}`,
            `Teacher: ${admission.teacherName ?? "N/A"}`,
            `Subjects: ${admission.subjects ?? "N/A"}`,
            `Teaching Mode: ${admission.teachingMode ?? "N/A"}`,
            `Additional Message: ${admission.additionalMessage ?? "None"}`,
            `Requested: ${formatAdmissionDate(admission.requestedAt)}`,
            `Status: ${admission.status ?? "N/A"}`,
            `Admin Remarks: ${admission.adminRemarks ?? "None"}`
        ];

        alert(details.join("\n"));
    }

    // =====================================================
    // 20. RENDER ADMISSION REQUEST TABLE
    // =====================================================

    function renderAdmissions() {
        const tableBody = $("admissionsTableBody");
        if (!tableBody) return;

        const searchValue = $("admissionSearch")?.value
            .toLowerCase().trim() || "";

        const selectedStatus =
            $("admissionStatusFilter")?.value || "ALL";

        const filteredAdmissions = admissions.filter(admission => {
            const studentName = (admission.studentName || "").toLowerCase();
            const studentEmail = (admission.studentEmail || "").toLowerCase();
            const teacherName = (admission.teacherName || "").toLowerCase();

            const matchesSearch =
                studentName.includes(searchValue) ||
                studentEmail.includes(searchValue) ||
                teacherName.includes(searchValue);

            const matchesStatus =
                selectedStatus === "ALL" ||
                admission.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filteredAdmissions.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        <i class="fa-solid fa-inbox"></i>
                        <p>No admission requests found.</p>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filteredAdmissions.map(admission => {
            const statusClass = {
                PENDING: "pending",
                APPROVED: "approved",
                REJECTED: "rejected"
            }[admission.status] || "";

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(admission.studentName || "N/A")}</strong>
                        <br>
                        <small>${escapeHTML(admission.studentEmail || "")}</small>
                    </td>

                    <td>${escapeHTML(admission.teacherName || "N/A")}</td>

                    <td>${escapeHTML(admission.studentClass || "N/A")}</td>

                    <td>${escapeHTML(admission.subjects || "N/A")}</td>

                    <td>${escapeHTML(admission.teachingMode || "N/A")}</td>

                    <td>${escapeHTML(formatAdmissionDate(admission.requestedAt))}</td>

                    <td>
                        <span class="status-badge ${statusClass}">
                            ${escapeHTML(admission.status || "UNKNOWN")}
                        </span>
                    </td>

                    <td class="action-cell">
                        <button class="action-btn view-btn"
                                data-admission-action="view"
                                data-id="${escapeHTML(admission.id)}"
                                title="View admission details">
                            <i class="fa-solid fa-eye"></i>
                        </button>

                        ${admission.status === "PENDING" ? `
                            <button class="action-btn approve-btn"
                                    data-admission-action="approve"
                                    data-id="${escapeHTML(admission.id)}"
                                    title="Approve admission">
                                <i class="fa-solid fa-check"></i>
                            </button>

                            <button class="action-btn reject-btn"
                                    data-admission-action="reject"
                                    data-id="${escapeHTML(admission.id)}"
                                    title="Reject admission">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        ` : ""}
                    </td>
                </tr>
            `;
        }).join("");
    }

    // =====================================================
    // 21. LOAD ADMISSION REQUESTS FROM BACKEND
    // =====================================================

    async function loadAdmissions() {
        if (isLoadingAdmissions) return;

        isLoadingAdmissions = true;

        const tableBody = $("admissionsTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <p>Loading admission requests...</p>
                    </td>
                </tr>
            `;
        }

        try {
            const data = await apiRequest(ADMISSIONS_API_URL);

            if (!Array.isArray(data)) {
                throw new Error("Unexpected admission data received.");
            }

            admissions = data;
            renderAdmissions();

            console.log("Admission requests loaded:", admissions);

        } catch (error) {
            console.error("Admission loading error:", error);

            if (tableBody) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="8" class="empty-state">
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
            isLoadingAdmissions = false;
        }
    }

    // =====================================================
    // 22. ADMISSION TABLE ACTIONS
    // =====================================================

    $("admissionsTableBody")?.addEventListener("click", event => {
        const button = event.target.closest(
            "button[data-admission-action]"
        );

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.admissionAction;

        const admission = admissions.find(
            item => String(item.id) === String(id)
        );

        if (!admission) {
            alert("Admission request could not be found. Please refresh.");
            return;
        }

        if (action === "view") {
            showAdmissionDetails(admission);

        } else if (action === "approve") {
            reviewApplication(id, "APPROVED", "ADMISSION");

        } else if (action === "reject") {
            reviewApplication(id, "REJECTED", "ADMISSION");
        }
    });

    // =====================================================
    // 23. ADMISSION SEARCH, FILTER AND REFRESH
    // =====================================================

    $("admissionSearch")?.addEventListener("input", renderAdmissions);

    $("admissionStatusFilter")?.addEventListener(
        "change",
        renderAdmissions
    );

    $("refreshAdmissions")?.addEventListener("click", loadAdmissions);

    
    // =====================================================
    // 20. RENTAL APPLICATION APPROVAL
    // =====================================================

    
    // =====================================================
    // RENTAL APPLICATION APPROVAL
    // =====================================================

    let rentalPreviewObjectUrls = [];

    function formatRentalDate(value) {
        if (!value) return "N/A";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "N/A"
            : date.toLocaleString("en-IN");
    }

    function renderRentalApplications() {

        const tableBody = $("rentalApplicationsTableBody");
        if (!tableBody) return;

        const searchValue =
            $("rentalApplicationSearch")?.value
                .toLowerCase().trim() || "";

        const selectedStatus =
            $("rentalApplicationStatusFilter")?.value || "ALL";

        const filtered = rentalApplications.filter(application => {

            const name =
                (application.providerName || "").toLowerCase();

            const email =
                (application.providerEmail || "").toLowerCase();

            const property =
                (application.propertyName || "").toLowerCase();

            const matchesSearch =
                name.includes(searchValue) ||
                email.includes(searchValue) ||
                property.includes(searchValue);

            const matchesStatus =
                selectedStatus === "ALL" ||
                application.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-house"></i>
                        <p>No rental applications found.</p>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filtered.map(application => {

            const statusClass = {
                PENDING: "pending",
                APPROVED: "approved",
                REJECTED: "rejected"
            }[application.status] || "";

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(application.providerName)}</strong>
                    </td>

                    <td>${escapeHTML(application.providerEmail)}</td>

                    <td>${escapeHTML(application.providerPhone)}</td>

                    <td>${escapeHTML(application.propertyName)}</td>

                    <td>${escapeHTML(formatRentalDate(application.createdAt))}</td>

                    <td>
                        <span class="status-badge ${statusClass}">
                            ${escapeHTML(application.status)}
                        </span>
                    </td>

                    <td class="action-cell">
                        <button
    type="button"
    class="action-btn view-btn"
    data-rental-action="view"
    data-id="${escapeHTML(application.id)}"
    title="View Application">
    <i class="fa-solid fa-eye"></i>
</button>

                        ${application.status === "PENDING" ? `
                            <button
                                class="action-btn approve-btn"
                                data-rental-action="approve"
                                data-id="${escapeHTML(application.id)}"
                                title="Accept application">
                                <i class="fa-solid fa-check"></i>
                            </button>

                            <button
                                class="action-btn reject-btn"
                                data-rental-action="reject"
                                data-id="${escapeHTML(application.id)}"
                                title="Reject application">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        ` : ""}
                    </td>
                </tr>
            `;

        }).join("");
    }


    async function loadRentalApplications() {

        if (isLoadingRentals) return;

        isLoadingRentals = true;

        const tableBody = $("rentalApplicationsTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <p>Loading rental applications...</p>
                    </td>
                </tr>
            `;
        }

        try {
            const data = await apiRequest(RENTAL_API_URL);

            if (!Array.isArray(data)) {
                throw new Error("Unexpected rental application data.");
            }

            rentalApplications = data;
            renderRentalApplications();

            console.log("Rental applications loaded:", data);

        } catch (error) {

            console.error("Rental loading error:", error);

            if (tableBody) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="7" class="empty-state">
                            <p>${escapeHTML(error.message)}</p>
                        </td>
                    </tr>
                `;
            }

            if (error.message.includes("authorized")) {
                clearSession();
                window.location.replace("admin-login.html");
            }

        } finally {
            isLoadingRentals = false;
        }
    }


    // =====================================================
    // RENTAL PREVIEW MODAL
    // =====================================================

    function createRentalModal() {

        if ($("rentalPreviewModal")) return;

        const modal = document.createElement("div");

        modal.id = "rentalPreviewModal";
        modal.className = "application-modal";
        modal.hidden = true;

        modal.innerHTML = `
            <div class="application-modal-overlay"
                 id="rentalPreviewOverlay"></div>

            <div class="application-modal-content">

                <div class="application-modal-header">
                    <div>
                        <h2>Rental Application Details</h2>
                        <p>Review provider documents and property information.</p>
                    </div>

                    <button type="button"
                            class="modal-close-btn"
                            id="closeRentalPreview">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div class="application-modal-body"
                     id="rentalPreviewBody">
                </div>

                <div class="application-modal-footer"
                     id="rentalPreviewFooter">
                    <button type="button"
                            class="modal-close-footer"
                            id="closeRentalPreviewFooter">
                        Close
                    </button>
                </div>

            </div>
        `;

        document.body.appendChild(modal);

        $("closeRentalPreview").addEventListener(
            "click", closeRentalPreview
        );

        $("closeRentalPreviewFooter").addEventListener(
            "click", closeRentalPreview
        );

        $("rentalPreviewOverlay").addEventListener(
            "click", closeRentalPreview
        );
    }


    function closeRentalPreview() {

        const modal = $("rentalPreviewModal");
        if (!modal) return;

        modal.hidden = true;
        document.body.classList.remove("modal-open");

        rentalPreviewObjectUrls.forEach(url => {
            URL.revokeObjectURL(url);
        });

        rentalPreviewObjectUrls = [];
    }


    function rentalInfo(label, value) {
        return `
            <div class="teacher-info-item">
                <span>${escapeHTML(label)}</span>
                <strong>${escapeHTML(value ?? "Not provided")}</strong>
            </div>
        `;
    }


   
async function loadRentalFile(url) {

    // Send file requests to the Spring Boot backend
    const fileUrl = new URL(
        url,
        "http://localhost:8080"
    ).toString();

    const response = await fetch(fileUrl, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${adminSession.token}`
        }
    });

    if (!response.ok) {
        console.error(
            "File loading failed:",
            fileUrl,
            response.status
        );

        throw new Error(
            `Unable to load document. Status: ${response.status}`
        );
    }

    const blob = await response.blob();

    const objectUrl = URL.createObjectURL(blob);

    rentalPreviewObjectUrls.push(objectUrl);

    return objectUrl;
}


    async function showRentalPreview(id) {

        createRentalModal();

        const modal = $("rentalPreviewModal");
        const body = $("rentalPreviewBody");
        const footer = $("rentalPreviewFooter");

        closeRentalPreview();

        modal.hidden = false;
        document.body.classList.add("modal-open");

        body.innerHTML = `
            <div class="modal-loading">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Loading rental application...</p>
            </div>
        `;

        try {

            const app = await apiRequest(`${RENTAL_API_URL}/${id}`);

            const fileItems = [
                ["Identity Document", app.identityDocumentUrl],
                ["Owner Photograph", app.ownerPhotoUrl],
                ["Property Front Photograph", app.frontPhotoUrl],
                ["Interior Photograph 1", app.interiorPhoto1Url],
                ["Interior Photograph 2", app.interiorPhoto2Url]
            ];

            const fileResults = await Promise.all(
                fileItems.map(async ([label, url]) => {
                    if (!url) return { label, image: null };

                    try {
                        const image = await loadRentalFile(url);
                        return { label, image };
                    } catch (error) {
                        console.error(label, error);
                        return { label, image: null };
                    }
                })
            );

            const documentsHTML = fileResults.map(file => `
                <div class="teacher-document-item">
                    <div class="document-info">
                        <i class="fa-solid fa-file-image"></i>
                        <span>${escapeHTML(file.label)}</span>
                    </div>

                    ${file.image ? `
                        <a href="${file.image}"
                           target="_blank"
                           rel="noopener"
                           class="document-view-btn">
                            <i class="fa-solid fa-eye"></i>
                            Preview
                        </a>
                    ` : `
                        <span class="document-unavailable">
                            Not available
                        </span>
                    `}
                </div>
            `).join("");

            const galleryHTML = fileResults
                .filter(file =>
                    file.image &&
                    file.label !== "Identity Document"
                )
                .map(file => `
                    <div class="rental-gallery-item">
                        <img src="${file.image}"
                             alt="${escapeHTML(file.label)}">
                        <p>${escapeHTML(file.label)}</p>
                    </div>
                `).join("");

            body.innerHTML = `

                <div class="teacher-modal-profile">
                    <div class="teacher-modal-avatar">
                        <i class="fa-solid fa-house"></i>
                    </div>

                    <div>
                        <h3>${escapeHTML(app.providerName)}</h3>
                        <p>${escapeHTML(app.providerEmail)}</p>

                        <span class="status-badge ${
                            app.status === "APPROVED" ? "approved" :
                            app.status === "REJECTED" ? "rejected" :
                            "pending"
                        }">
                            ${escapeHTML(app.status)}
                        </span>
                    </div>
                </div>

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-user"></i> Provider Information</h3>

                    <div class="teacher-info-grid">
                        ${rentalInfo("Application ID", app.id)}
                        ${rentalInfo("Provider Name", app.providerName)}
                        ${rentalInfo("Email", app.providerEmail)}
                        ${rentalInfo("Phone", app.providerPhone)}
                        ${rentalInfo("Provider Status", app.providerStatus)}
                        ${rentalInfo("Identity Type", app.ownerIdentity)}
                        ${rentalInfo("Alternate Phone", app.alternatePhone)}
                        ${rentalInfo("Owner Address", app.ownerAddress)}
                    </div>
                </div>

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-house"></i> Property Information</h3>

                    <div class="teacher-info-grid">
                        ${rentalInfo("Property Name", app.propertyName)}
                        ${rentalInfo("Property Type", app.propertyType)}
                        ${rentalInfo("Bedrooms", app.bedrooms)}
                        ${rentalInfo("Bathrooms", app.bathrooms)}
                        ${rentalInfo("Availability", app.availability)}
                        ${rentalInfo("Preferred Tenant", app.preferredTenant)}
                        ${rentalInfo("Amenities", app.amenities)}
                    </div>

                    <div class="teacher-bio">
                        <span>Property Description</span>
                        <p>${escapeHTML(app.propertyDescription)}</p>
                    </div>
                </div>

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-location-dot"></i> Property Address</h3>

                    <div class="teacher-info-grid">
                        ${rentalInfo("Address", app.propertyAddress)}
                        ${rentalInfo("City", app.propertyCity)}
                        ${rentalInfo("State", app.propertyState)}
                        ${rentalInfo("Pincode", app.propertyPincode)}
                    </div>
                </div>

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-images"></i> Property Gallery</h3>

                    <div class="rental-gallery">
                        ${galleryHTML || "<p>No photographs available.</p>"}
                    </div>
                </div>

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-folder-open"></i> Identity Documents</h3>

                    <div class="teacher-document-list">
                        ${documentsHTML}
                    </div>
                </div>

                <div class="teacher-detail-section">
                    <h3><i class="fa-solid fa-clipboard-check"></i> Review Information</h3>

                    <div class="teacher-info-grid">
                        ${rentalInfo("Submitted", formatRentalDate(app.createdAt))}
                        ${rentalInfo("Reviewed", formatRentalDate(app.reviewedAt))}
                        ${rentalInfo("Admin Remarks", app.adminRemarks)}
                    </div>
                </div>
            `;

            footer.innerHTML = `
                <button type="button"
                        class="modal-close-footer"
                        id="closeRentalPreviewFooter">
                    Close
                </button>

                ${app.status === "PENDING" ? `
                    <button type="button"
                            class="approve-btn"
                            id="rentalPreviewAccept">
                        <i class="fa-solid fa-check"></i>
                        Accept Application
                    </button>

                    <button type="button"
                            class="reject-btn"
                            id="rentalPreviewReject">
                        <i class="fa-solid fa-xmark"></i>
                        Reject Application
                    </button>
                ` : ""}
            `;

            $("closeRentalPreviewFooter").addEventListener(
                "click", closeRentalPreview
            );

            $("rentalPreviewAccept")?.addEventListener(
                "click",
                () => reviewRentalApplication(id, "APPROVE")
            );

            $("rentalPreviewReject")?.addEventListener(
                "click",
                () => reviewRentalApplication(id, "REJECT")
            );

        } catch (error) {

            console.error("Rental preview error:", error);

            body.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <p>${escapeHTML(error.message)}</p>
                </div>
            `;
        }
    }


    // =====================================================
    // ACCEPT / REJECT APPLICATION
    // =====================================================

    async function reviewRentalApplication(id, decision) {

        let remarks = "";

        if (decision === "REJECT") {

            remarks = prompt(
                "Please enter the reason for rejecting this application:"
            );

            if (remarks === null) return;

            if (!remarks.trim()) {
                alert("A rejection reason is required.");
                return;
            }

        } else {

            if (!confirm(
                "Are you sure you want to accept this Rental Provider application?"
            )) return;

            remarks = "Application approved by admin.";
        }

        try {

            const result = await apiRequest(
                `${RENTAL_API_URL}/${id}/review`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        decision,
                        remarks
                    })
                }
            );

            alert(result.message || "Application reviewed successfully.");

            closeRentalPreview();

            await loadRentalApplications();

        } catch (error) {

            console.error("Rental review error:", error);

            alert(error.message || "Unable to review application.");
        }
    }


    // =====================================================
    // SEARCH, FILTER AND REFRESH
    // =====================================================

    $("rentalApplicationSearch")?.addEventListener(
        "input",
        renderRentalApplications
    );

    $("rentalApplicationStatusFilter")?.addEventListener(
        "change",
        renderRentalApplications
    );

    $("refreshRentalApplications")?.addEventListener(
        "click",
        loadRentalApplications
    );


    // =====================================================
    // RENTAL TABLE ACTIONS
    // =====================================================

   
$("rentalApplicationsTableBody")?.addEventListener(
    "click",
    async (event) => {

        const button = event.target.closest(
            "button[data-rental-action]"
        );

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.rentalAction;

        if (!id) {
            alert("Application ID is missing.");
            return;
        }

        if (action === "view") {
            await showRentalPreview(id);
        }

        if (action === "approve") {
            await reviewRentalApplication(id, "APPROVE");
        }

        if (action === "reject") {
            await reviewRentalApplication(id, "REJECT");
        }
    }
);




    // =====================================================
    // ROOM APPROVAL - TENANT APPLICATIONS
    // =====================================================

    function formatRoomApplicationDate(value) {
        if (!value) return "N/A";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "N/A";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function renderRoomApplications() {

        const tableBody = $("roomApplicationsTableBody");

        if (!tableBody) return;

        const searchValue =
            $("roomApplicationSearch")?.value
                .toLowerCase()
                .trim() || "";

        const selectedStatus =
            $("roomApplicationStatusFilter")?.value || "ALL";

        const filtered = roomApplications.filter(application => {

            const name =
                (application.tenantName || "").toLowerCase();

            const email =
                (application.tenantEmail || "").toLowerCase();

            const phone =
                (application.tenantPhone || "").toLowerCase();

            const property =
                (application.propertyName || "").toLowerCase();

            const matchesSearch =
                name.includes(searchValue) ||
                email.includes(searchValue) ||
                phone.includes(searchValue) ||
                property.includes(searchValue);

            const matchesStatus =
                selectedStatus === "ALL" ||
                application.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filtered.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-folder-open"></i>
                        <p>No room applications found.</p>
                    </td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = filtered.map(application => {

            const statusClass = {
                PENDING: "pending",
                APPROVED: "approved",
                REJECTED: "rejected"
            }[application.status] || "";

            return `
                <tr>
                    <td>
                        <strong>
                            ${escapeHTML(application.tenantName)}
                        </strong>
                    </td>

                    <td>${escapeHTML(application.tenantEmail)}</td>

                    <td>${escapeHTML(application.tenantPhone)}</td>

                    <td>${escapeHTML(application.propertyName)}</td>

                    <td>
                        ${escapeHTML(
                            formatRoomApplicationDate(
                                application.submittedAt
                            )
                        )}
                    </td>

                    <td>
                        <span class="status-badge ${statusClass}">
                            ${escapeHTML(application.status)}
                        </span>
                    </td>

                   
<td class="action-cell">

    <button
        type="button"
        class="action-btn view-btn"
        data-room-action="view"
        data-id="${escapeHTML(application.id)}"
        title="View Tenant Details">

        <i class="fa-solid fa-eye"></i>

    </button>

    ${application.status === "PENDING" ? `
        <button
            type="button"
            class="action-btn approve-btn"
            data-room-action="approve"
            data-id="${escapeHTML(application.id)}"
            title="Approve application">

            <i class="fa-solid fa-check"></i>

        </button>

        <button
            type="button"
            class="action-btn reject-btn"
            data-room-action="reject"
            data-id="${escapeHTML(application.id)}"
            title="Reject application">

            <i class="fa-solid fa-xmark"></i>

        </button>
    ` : `
        <span class="document-unavailable">
            Reviewed
        </span>
    `}

</td>

                </tr>
            `;

        }).join("");
    }


// =====================================================
// ROOM APPLICATION - TENANT DETAILS MODAL
// =====================================================

function createRoomDetailsModal() {

    if ($("roomDetailsModal")) return;

    const modal = document.createElement("div");

    modal.id = "roomDetailsModal";
    modal.className = "application-modal";
    modal.hidden = true;

    modal.innerHTML = `
        <div class="application-modal-overlay"
             id="roomDetailsOverlay"></div>

        <div class="application-modal-content">

            <div class="application-modal-header">
                <div>
                    <h2>Tenant Application Details</h2>
                    <p>Review registered tenant information.</p>
                </div>

                <button type="button"
                        class="modal-close-btn"
                        id="closeRoomDetails">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <div class="application-modal-body"
                 id="roomDetailsBody">

                <div class="modal-loading">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    <p>Loading tenant details...</p>
                </div>

            </div>

            <div class="application-modal-footer">
                <button type="button"
                        class="modal-close-footer"
                        id="closeRoomDetailsFooter">
                    Close
                </button>
            </div>

        </div>
    `;

    document.body.appendChild(modal);

    $("closeRoomDetails").addEventListener(
        "click", closeRoomDetailsModal
    );

    $("closeRoomDetailsFooter").addEventListener(
        "click", closeRoomDetailsModal
    );

    $("roomDetailsOverlay").addEventListener(
        "click", closeRoomDetailsModal
    );
}


function closeRoomDetailsModal() {

    const modal = $("roomDetailsModal");
["profileUrl", "identityUrl"].forEach(key => {
    const url = modal.dataset[key];

    if (url) URL.revokeObjectURL(url);
});
    if (modal) {
        modal.hidden = true;
    }

    document.body.style.overflow = "";
}


// Fetch protected documents using the admin JWT
async function fetchRoomDocument(url) {

    const response = await fetch(url, {
        headers: {
            "Authorization": `Bearer ${adminSession.token}`
        }
    });

    if (!response.ok) {
        throw new Error("Unable to load tenant document.");
    }

    const blob = await response.blob();

    return URL.createObjectURL(blob);
}


// Open complete tenant details
async function viewRoomApplicationDetails(id) {

    createRoomDetailsModal();

    const modal = $("roomDetailsModal");
    const body = $("roomDetailsBody");

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    body.innerHTML = `
        <div class="modal-loading">
            <i class="fa-solid fa-spinner fa-spin"></i>
            <p>Loading tenant details...</p>
        </div>
    `;

    try {

        const details = await apiRequest(
            `${ROOM_APPLICATIONS_API_URL}/${id}`
        );

        const profileUrl = await fetchRoomDocument(
            `http://localhost:8080${details.profilePhotoUrl}`
        ).catch(() => null);

        const identityUrl = await fetchRoomDocument(
            `http://localhost:8080${details.identityDocumentUrl}`
        ).catch(() => null);

        const statusClass = {
            PENDING: "pending",
            APPROVED: "approved",
            REJECTED: "rejected"
        }[details.status] || "";

        body.innerHTML = `

            <div class="room-detail-profile">

                <div class="room-detail-photo">
                    ${
                        profileUrl
                        ? `<img src="${profileUrl}"
                                alt="Tenant profile photograph">`
                        : `<i class="fa-solid fa-user"></i>`
                    }
                </div>

                <div>
                    <h3>${escapeHTML(details.tenantName)}</h3>

                    <span class="status-badge ${statusClass}">
                        ${escapeHTML(details.status)}
                    </span>
                </div>

            </div>

            <div class="room-detail-section">

                <h3>
                    <i class="fa-solid fa-user"></i>
                    Registered Tenant Details
                </h3>

                <div class="room-detail-grid">

                    <div>
                        <span>Full Name</span>
                        <strong>${escapeHTML(details.tenantName)}</strong>
                    </div>

                    <div>
                        <span>Email Address</span>
                        <strong>${escapeHTML(details.tenantEmail)}</strong>
                    </div>

                    <div>
                        <span>Phone Number</span>
                        <strong>${escapeHTML(details.tenantPhone)}</strong>
                    </div>

                    <div>
                        <span>Tenant Type</span>
                        <strong>${escapeHTML(details.tenantType)}</strong>
                    </div>

                    <div class="full-width">
                        <span>Residential Address</span>
                        <strong>${escapeHTML(details.tenantAddress)}</strong>
                    </div>

                </div>

            </div>

            <div class="room-detail-section">

                <h3>
                    <i class="fa-solid fa-house"></i>
                    Property Details
                </h3>

                <div class="room-detail-grid">

                    <div>
                        <span>Property Name</span>
                        <strong>${escapeHTML(details.propertyName)}</strong>
                    </div>

                    <div>
                        <span>Property Type</span>
                        <strong>${escapeHTML(details.propertyType)}</strong>
                    </div>

                    <div>
                        <span>City</span>
                        <strong>${escapeHTML(details.propertyCity)}</strong>
                    </div>

                    <div>
                        <span>State</span>
                        <strong>${escapeHTML(details.propertyState)}</strong>
                    </div>

                    <div>
                        <span>Bedrooms</span>
                        <strong>${escapeHTML(details.bedrooms)}</strong>
                    </div>

                    <div>
                        <span>Application Date</span>
                        <strong>
                            ${escapeHTML(
                                formatRoomApplicationDate(
                                    details.submittedAt
                                )
                            )}
                        </strong>
                    </div>

                </div>

            </div>

            <div class="room-detail-section">

                <h3>
                    <i class="fa-solid fa-file-shield"></i>
                    Identity Document
                </h3>

                ${
                    identityUrl
                    ? `
                        <a class="room-document-link"
                           href="${identityUrl}"
                           target="_blank"
                           rel="noopener noreferrer">

                            <i class="fa-solid fa-file-image"></i>
                            View Identity Document
                        </a>
                    `
                    : `
                        <p class="document-unavailable">
                            Identity document is unavailable.
                        </p>
                    `
                }

            </div>

            ${
                details.adminRemarks
                ? `
                    <div class="room-detail-section">
                        <h3>Admin Remarks</h3>
                        <p>${escapeHTML(details.adminRemarks)}</p>
                    </div>
                `
                : ""
            }

        `;

        // Keep object URLs available while the modal is open.
        modal.dataset.profileUrl = profileUrl || "";
        modal.dataset.identityUrl = identityUrl || "";

    } catch (error) {

        console.error("Tenant details error:", error);

        body.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}


    // =====================================================
    // LOAD ROOM APPLICATIONS
    // =====================================================

    async function loadRoomApplications() {

        if (isLoadingRoomApplications) return;

        isLoadingRoomApplications = true;

        const tableBody = $("roomApplicationsTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <p>Loading room applications...</p>
                    </td>
                </tr>
            `;
        }

        try {

            const data = await apiRequest(
                ROOM_APPLICATIONS_API_URL
            );

            if (!Array.isArray(data)) {
                throw new Error(
                    "Unexpected room application data received."
                );
            }

            roomApplications = data;

            const pendingCount = roomApplications.filter(
                application => application.status === "PENDING"
            ).length;

            if ($("pendingRoomCount")) {
                $("pendingRoomCount").textContent = pendingCount;
            }

            renderRoomApplications();

            console.log(
                "Room applications loaded:",
                roomApplications
            );

        } catch (error) {

            console.error(
                "Room application loading error:",
                error
            );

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

            isLoadingRoomApplications = false;
        }
    }


    // =====================================================
    // APPROVE / REJECT ROOM APPLICATION
    // =====================================================

    async function reviewRoomApplication(id, decision) {

        let remarks = "";

        if (decision === "REJECT") {

            remarks = prompt(
                "Please enter the reason for rejecting this tenant application:"
            );

            if (remarks === null) return;

            if (!remarks.trim()) {
                alert("A rejection reason is required.");
                return;
            }

        } else {

            if (!confirm(
                "Are you sure you want to approve this room application?"
            )) {
                return;
            }

            remarks = "Room application approved by admin.";
        }

        try {

            const result = await apiRequest(
                `${RENTAL_API_URL}/rooms/${id}/review`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        decision,
                        remarks
                    })
                }
            );

            alert(
                result.message ||
                "Room application reviewed successfully."
            );

            await loadRoomApplications();

        } catch (error) {

            console.error(
                "Room application review error:",
                error
            );

            alert(
                error.message ||
                "Unable to review room application."
            );
        }
    }


    // =====================================================
    // ROOM APPROVAL SEARCH, FILTER AND REFRESH
    // =====================================================

    $("roomApplicationSearch")?.addEventListener(
        "input",
        renderRoomApplications
    );

    $("roomApplicationStatusFilter")?.addEventListener(
        "change",
        renderRoomApplications
    );

    $("refreshRoomApplications")?.addEventListener(
        "click",
        loadRoomApplications
    );


    // =====================================================
    // ROOM APPROVAL TABLE ACTIONS
    // =====================================================

    $("roomApplicationsTableBody")?.addEventListener(
        "click",
        async (event) => {

            const button = event.target.closest(
                "button[data-room-action]"
            );

            if (!button) return;

            const id = button.dataset.id;
            const action = button.dataset.roomAction;

            if (!id) {
                alert("Room application ID is missing.");
                return;
            }
            if (action === "view") {
    await viewRoomApplicationDetails(id);
    return;
}
            if (action === "approve") {
                await reviewRoomApplication(id, "APPROVE");
            }

            if (action === "reject") {
                await reviewRoomApplication(id, "REJECT");
            }
        }
    );

    // =====================================================
    // DOMESTIC WORKER / SERVANT APPROVAL
    // =====================================================

    function formatServantApplicationDate(value) {
        if (!value) return "N/A";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "N/A";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function renderServantApplications() {
        const tableBody = $("servantApplicationsTableBody");
        if (!tableBody) return;

        const searchValue =
            $("servantApplicationSearch")?.value.toLowerCase().trim() || "";

        const selectedStatus =
            $("servantApplicationStatusFilter")?.value || "ALL";

        const filtered = servantApplications.filter(worker => {
            const name = (worker.fullName || "").toLowerCase();
            const email = (worker.email || "").toLowerCase();
            const phone = (worker.phone || "").toLowerCase();
            const service = (worker.primaryService || "").toLowerCase();
            const location = [worker.city, worker.state]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                name.includes(searchValue) ||
                email.includes(searchValue) ||
                phone.includes(searchValue) ||
                service.includes(searchValue) ||
                location.includes(searchValue);

            const matchesStatus =
                selectedStatus === "ALL" ||
                worker.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <i class="fa-solid fa-folder-open"></i>
                        <p>No Domestic Worker applications found.</p>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filtered.map(worker => {
            const statusClass = {
                PENDING: "pending",
                ACTIVE: "active",
                REJECTED: "rejected"
            }[worker.status] || "";

            const experience = Number(worker.experienceYears) === 0
                ? "Fresher"
                : `${escapeHTML(worker.experienceYears ?? "N/A")} years`;

            return `
                <tr>
                    <td>
                        <strong class="worker-name">
                            ${escapeHTML(worker.fullName)}
                        </strong>
                    </td>
                    <td>${escapeHTML(worker.email)}</td>
                    <td>${escapeHTML(worker.phone)}</td>
                    <td>${escapeHTML(worker.primaryService || "N/A")}</td>
                    <td>${experience}</td>
                    <td class="worker-location">
                        ${escapeHTML([worker.city, worker.state].filter(Boolean).join(", ") || "N/A")}
                    </td>
                    <td>${escapeHTML(formatServantApplicationDate(worker.createdAt))}</td>
                    <td>
                        <span class="status-badge ${statusClass}">
                            ${escapeHTML(worker.status)}
                        </span>
                    </td>
                    <td class="action-cell">
                        ${worker.status === "PENDING" ? `
                            <button type="button"
                                    class="action-btn approve-btn"
                                    data-servant-action="approve"
                                    data-id="${escapeHTML(worker.id)}"
                                    title="Approve worker">
                                <i class="fa-solid fa-check"></i>
                            </button>
                            <button type="button"
                                    class="action-btn reject-btn"
                                    data-servant-action="reject"
                                    data-id="${escapeHTML(worker.id)}"
                                    title="Reject worker">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        ` : `
                            <span class="document-unavailable">Reviewed</span>
                        `}
                    </td>
                </tr>
            `;
        }).join("");
    }

    async function loadServantApplications() {
        if (isLoadingServantApplications) return;

        isLoadingServantApplications = true;
        const tableBody = $("servantApplicationsTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <p>Loading Domestic Worker applications...</p>
                    </td>
                </tr>
            `;
        }

        try {
            const data = await apiRequest(SERVANT_APPLICATIONS_API_URL);

            if (!Array.isArray(data)) {
                throw new Error("Unexpected Domestic Worker application data received.");
            }

            servantApplications = data;

            const pendingCount = servantApplications.filter(
                worker => worker.status === "PENDING"
            ).length;

            if ($("pendingServantCount")) {
                $("pendingServantCount").textContent = pendingCount;
            }

            renderServantApplications();
        } catch (error) {
            console.error("Domestic Worker application loading error:", error);

            if (tableBody) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="9" class="empty-state">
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
            isLoadingServantApplications = false;
        }
    }

    async function reviewServantApplication(id, decision) {
        let remarks = "";

        if (decision === "REJECT") {
            remarks = prompt(
                "Please enter the reason for rejecting this Domestic Worker application:"
            );

            if (remarks === null) return;

            if (!remarks.trim()) {
                alert("A rejection reason is required.");
                return;
            }
        } else {
            if (!confirm("Are you sure you want to approve this Domestic Worker?")) {
                return;
            }

            remarks = "Domestic Worker application approved by admin.";
        }

        try {
            const result = await apiRequest(
                `${SERVANT_APPLICATIONS_API_URL}/${id}/review`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ decision, remarks })
                }
            );

            alert(result.message || "Domestic Worker application reviewed successfully.");
            await loadServantApplications();
        } catch (error) {
            console.error("Domestic Worker review error:", error);
            alert(error.message || "Unable to review Domestic Worker application.");
        }
    }

    $("servantApplicationSearch")?.addEventListener(
        "input",
        renderServantApplications
    );

    $("servantApplicationStatusFilter")?.addEventListener(
        "change",
        renderServantApplications
    );

    $("refreshServantApplications")?.addEventListener(
        "click",
        loadServantApplications
    );

    $("servantApplicationsTableBody")?.addEventListener(
        "click",
        async event => {
            const button = event.target.closest("button[data-servant-action]");
            if (!button) return;

            const id = button.dataset.id;
            const action = button.dataset.servantAction;

            if (!id) {
                alert("Domestic Worker application ID is missing.");
                return;
            }

            if (action === "approve") {
                await reviewServantApplication(id, "APPROVE");
            } else if (action === "reject") {
                await reviewServantApplication(id, "REJECT");
            }
        }
    );

    // =====================================================
    // 24. INITIAL DASHBOARD LOAD
    // =====================================================

    updateStatistics();

    loadApplications();
    loadAdmissions();
    loadRentalApplications();
    loadRoomApplications();
    loadServantApplications();
});
