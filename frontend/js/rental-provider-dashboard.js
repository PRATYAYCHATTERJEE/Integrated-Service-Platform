
const API_URL = "http://localhost:8080/api/rental";

// ==========================================
// GET RENTAL SESSION
// ==========================================

function getRentalSession() {
    const localSession = localStorage.getItem("rentalSession");
    const sessionSession = sessionStorage.getItem("rentalSession");

    const savedSession = localSession || sessionSession;

    if (!savedSession) {
        return null;
    }

    try {
        return JSON.parse(savedSession);
    } catch (error) {
        return null;
    }
}

const rentalSession = getRentalSession();

// ==========================================
// AUTHENTICATION CHECK
// ==========================================

if (
    !rentalSession ||
    !rentalSession.loggedIn ||
    !rentalSession.token ||
    rentalSession.role !== "RENTAL_PROVIDER"
) {
    window.location.replace("rental-login.html");
}

// ==========================================
// ELEMENT REFERENCES
// ==========================================

const providerName = document.getElementById("providerName");
const welcomeName = document.getElementById("welcomeName");
const userAvatar = document.getElementById("userAvatar");

const profileAvatar = document.getElementById("profileAvatar");
const profileFullName = document.getElementById("profileFullName");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profilePhone = document.getElementById("profilePhone");
const profileStatus = document.getElementById("profileStatus");

const totalProperties = document.getElementById("totalProperties");
const pendingProperties = document.getElementById("pendingProperties");
const approvedProperties = document.getElementById("approvedProperties");
const rejectedProperties = document.getElementById("rejectedProperties");

const propertyList = document.getElementById("propertyList");

const approvalMessage = document.getElementById("approvalMessage");
const approvalStatus = document.getElementById("approvalStatus");
const approvalBanner = document.getElementById("approvalBanner");

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getInitial(name) {
    return name ? name.trim().charAt(0).toUpperCase() : "P";
}

function formatStatus(status) {
    if (!status) return "Unknown";

    return String(status)
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, character => character.toUpperCase());
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function formatDate(dateValue) {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// ==========================================
// DISPLAY CURRENT DATE
// ==========================================

const currentDateElement = document.getElementById("currentDate");

if (currentDateElement) {
    currentDateElement.textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        });
}

// ==========================================
// DISPLAY PROVIDER PROFILE
// ==========================================

function displayProfile(profile) {
    const name = profile.fullName || rentalSession.fullName || "Rental Provider";
    const email = profile.email || rentalSession.email || "Not available";
    const phone = profile.phone || rentalSession.phone || "Not available";
    const status = profile.status || rentalSession.status || "ACTIVE";

    providerName.textContent = name;
    welcomeName.textContent = name.split(" ")[0];

    userAvatar.textContent = getInitial(name);
    profileAvatar.textContent = getInitial(name);

    profileFullName.textContent = name;
    profileName.textContent = name;
    profileEmail.textContent = email;
    profilePhone.textContent = phone;
    profileStatus.textContent = formatStatus(status);
}

// ==========================================
// DISPLAY ACCOUNT APPROVAL STATUS
// ==========================================

function displayApprovalStatus(profile) {
    const status = String(
        profile.status || rentalSession.status || "ACTIVE"
    ).toUpperCase();

    approvalStatus.textContent = formatStatus(status);

    if (status === "ACTIVE") {
        approvalMessage.textContent =
            "Your Rental Provider account is active. You can manage your submitted properties.";

        approvalBanner.classList.remove("pending", "rejected");

    } else if (status === "PENDING") {
        approvalMessage.textContent =
            "Your account is waiting for administrator approval.";

        approvalBanner.classList.remove("rejected");
        approvalBanner.classList.add("pending");

    } else if (status === "REJECTED") {
        approvalMessage.textContent =
            "Your account has been rejected. Please contact support.";

        approvalBanner.classList.remove("pending");
        approvalBanner.classList.add("rejected");

    } else {
        approvalMessage.textContent =
            "Your current account status is " + formatStatus(status) + ".";

        approvalBanner.classList.remove("pending", "rejected");
    }
}

// ==========================================
// DISPLAY PROPERTY STATISTICS
// ==========================================

function displayStatistics(properties, total) {
    const pending = properties.filter(property =>
        String(property.status).toUpperCase() === "PENDING"
    ).length;

    const approved = properties.filter(property =>
        String(property.status).toUpperCase() === "APPROVED"
    ).length;

    const rejected = properties.filter(property =>
        String(property.status).toUpperCase() === "REJECTED"
    ).length;

    totalProperties.textContent = total ?? properties.length;
    pendingProperties.textContent = pending;
    approvedProperties.textContent = approved;
    rejectedProperties.textContent = rejected;
}

// ==========================================
// DISPLAY PROPERTIES
// ==========================================

function displayProperties(properties) {
    propertyList.innerHTML = "";

    if (!properties || properties.length === 0) {
        propertyList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-house-circle-xmark"></i>
                <p>You haven't submitted any properties yet.</p>
            </div>
        `;
        return;
    }

    properties.forEach(property => {
        const status = String(
            property.status || "UNKNOWN"
        ).toUpperCase();

        let statusClass = "unknown";

        if (status === "APPROVED") {
            statusClass = "approved";
        } else if (status === "PENDING") {
            statusClass = "pending";
        } else if (status === "REJECTED") {
            statusClass = "rejected";
        }

        const address = [
            property.address,
            property.city,
            property.state,
            property.pincode
        ].filter(Boolean).join(", ");

        const amenities = Array.isArray(property.amenities)
            ? property.amenities
            : [];

        const propertyCard = document.createElement("article");

        propertyCard.className = "property-card";

        propertyCard.innerHTML = `
            <div class="property-card-header">
                <div>
                    <span class="section-eyebrow">
                        ${escapeHTML(formatStatus(property.propertyType))}
                    </span>

                    <h3>${escapeHTML(property.propertyName || "Unnamed Property")}</h3>
                </div>

                <span class="property-status ${statusClass}">
                    ${escapeHTML(formatStatus(status))}
                </span>
            </div>

            <div class="property-info-grid">

                <div>
                    <i class="fa-solid fa-bed"></i>
                    <span>${escapeHTML(property.bedrooms ?? 0)} Bedrooms</span>
                </div>

                <div>
                    <i class="fa-solid fa-bath"></i>
                    <span>${escapeHTML(property.bathrooms ?? 0)} Bathrooms</span>
                </div>

                <div>
                    <i class="fa-solid fa-calendar-check"></i>
                    <span>${escapeHTML(formatStatus(property.availability))}</span>
                </div>

                <div>
                    <i class="fa-solid fa-location-dot"></i>
                    <span>${escapeHTML(address || "Address not available")}</span>
                </div>

            </div>

            <div class="property-description">
                <h4>Property Description</h4>
                <p>${escapeHTML(property.description || "No description available.")}</p>
            </div>

            ${
                amenities.length
                    ? `
                        <div class="property-amenities">
                            <h4>Amenities</h4>
                            <div class="amenity-tags">
                                ${amenities.map(amenity => `
                                    <span>${escapeHTML(amenity)}</span>
                                `).join("")}
                            </div>
                        </div>
                    `
                    : ""
            }

            <div class="property-review">
                <h4>
                    <i class="fa-solid fa-comment-dots"></i>
                    Admin Remarks
                </h4>

                <p>
                    ${escapeHTML(property.adminRemarks || "No admin remarks available yet.")}
                </p>
            </div>

            <div class="property-footer">
                <span>
                    <i class="fa-regular fa-calendar"></i>
                    Submitted: ${escapeHTML(formatDate(property.createdAt))}
                </span>

                <span>
                    Reviewed: ${escapeHTML(formatDate(property.reviewedAt))}
                </span>
            </div>
        `;

        propertyList.appendChild(propertyCard);
    });
}

// ==========================================
// LOAD DASHBOARD FROM BACKEND
// ==========================================

async function loadProviderDashboard() {
    try {
        const response = await fetch(
            `${API_URL}/provider/dashboard`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${rentalSession.token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const result = await response.json();

        if (response.status === 401) {
            throw new Error("SESSION_EXPIRED");
        }

        if (response.status === 403) {
            throw new Error(
                result.message || "You are not authorized to access this dashboard."
            );
        }

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to load your dashboard."
            );
        }

        const dashboardData = result.data;

        const profile = dashboardData.profile || {};
        const properties = dashboardData.properties || [];

        displayProfile(profile);
        displayApprovalStatus(profile);

        displayStatistics(
            properties,
            dashboardData.totalProperties
        );

        displayProperties(properties);

    } catch (error) {
        console.error("Dashboard error:", error);

        if (error.message === "SESSION_EXPIRED") {
            alert("Your session has expired. Please log in again.");

            localStorage.removeItem("rentalSession");
            sessionStorage.removeItem("rentalSession");

            window.location.replace("rental-login.html");
            return;
        }

        propertyList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>${escapeHTML(error.message || "Unable to load dashboard.")}</p>
                <button id="retryDashboard">Try Again</button>
            </div>
        `;

        document.getElementById("retryDashboard")
            ?.addEventListener("click", loadProviderDashboard);
    }
}

// ==========================================
// PROVIDER - ROOM APPLICATIONS
// ==========================================

const providerRoomApplicationsBody =
    document.getElementById("providerRoomApplicationsBody");

const pendingRoomCount =
    document.getElementById("pendingRoomCount");


async function loadProviderRoomApplications() {

    providerRoomApplicationsBody.innerHTML = `
        <tr>
            <td colspan="8">Loading room applications...</td>
        </tr>
    `;

    try {

        const response = await fetch(
            `${API_URL}/provider/room-applications`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${rentalSession.token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to load room applications."
            );
        }

        const applications = result.applications || [];

        pendingRoomCount.textContent = applications.length;

        if (applications.length === 0) {

            providerRoomApplicationsBody.innerHTML = `
                <tr>
                    <td colspan="8">
                        No pending room applications at the moment.
                    </td>
                </tr>
            `;

            return;
        }

        providerRoomApplicationsBody.innerHTML =
            applications.map(application => {

                return `
                    <tr>
                        <td>
                            <strong>
                                ${escapeHTML(application.tenantName)}
                            </strong>
                        </td>

                        <td>
                            ${escapeHTML(application.tenantEmail)}
                        </td>

                        <td>
                            ${escapeHTML(application.tenantPhone)}
                        </td>

                        <td>
                            ${escapeHTML(application.tenantType)}
                        </td>

                        <td>
                            ${escapeHTML(application.propertyName)}
                        </td>

                        <td>
                            ${escapeHTML(formatDate(application.submittedAt))}
                        </td>

                        <td>
                            <span class="property-status pending">
                                ${escapeHTML(formatStatus(application.status))}
                            </span>
                        </td>

                        <td>
                            <button
                                type="button"
                                class="approve-room-button"
                                data-action="approve"
                                data-id="${application.applicationId}">
                                Approve Room
                            </button>

                            <button
                                type="button"
                                class="reject-room-button"
                                data-action="reject"
                                data-id="${application.applicationId}">
                                Reject
                            </button>
                        </td>
                    </tr>
                `;

            }).join("");

    } catch (error) {

        console.error("Room applications error:", error);

        providerRoomApplicationsBody.innerHTML = `
            <tr>
                <td colspan="8">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
    }
}


// ==========================================
// PROVIDER - APPROVE / REJECT APPLICATION
// ==========================================

async function reviewProviderRoomApplication(
    applicationId,
    decision
) {

    let remarks = "";

    if (decision === "APPROVE") {

        const confirmed = confirm(
            "Please verify the tenant before approving."
        );

        if (!confirmed) return;

    } else {

        remarks = prompt(
            "Please provide a reason for rejecting this tenant:"
        );

        if (remarks === null) return;

        if (!remarks.trim()) {
            alert("Please enter a rejection reason.");
            return;
        }
    }

    try {

        const response = await fetch(
            `${API_URL}/provider/room-applications/${applicationId}/review`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${rentalSession.token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    decision: decision,
                    remarks: remarks
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to update application."
            );
        }

        alert(result.message);

        await loadProviderRoomApplications();

    } catch (error) {

        console.error("Application review error:", error);

        alert(error.message || "Something went wrong.");
    }
}


// Handle Approve and Reject button clicks
providerRoomApplicationsBody.addEventListener(
    "click",
    event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const applicationId = button.dataset.id;
        const action = button.dataset.action;

        if (action === "approve") {
            reviewProviderRoomApplication(
                applicationId,
                "APPROVE"
            );
        }

        if (action === "reject") {
            reviewProviderRoomApplication(
                applicationId,
                "REJECT"
            );
        }
    }
);


// Refresh button
document.getElementById("refreshRoomApplications")
    ?.addEventListener("click", loadProviderRoomApplications);



// ==========================================
// DASHBOARD SECTION NAVIGATION
// ==========================================

const navItems = document.querySelectorAll(
    ".sidebar-nav .nav-item[data-section]"
);

const dashboardSections = document.querySelectorAll(
    ".dashboard-section[data-view]"
);

function showDashboardSection(sectionId) {

    const selectedSection = document.getElementById(sectionId);

    // Check whether the requested section exists
    if (
        !selectedSection ||
        !selectedSection.classList.contains("dashboard-section")
    ) {
        sectionId = "overview";
    }

    // Hide all dashboard sections
    dashboardSections.forEach(section => {
        section.classList.remove("active-section");
    });

    // Display selected section
    const activeSection = document.getElementById(sectionId);

    if (activeSection) {
        activeSection.classList.add("active-section");
    }

    // Update sidebar active state
    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.section === sectionId
        );
    });

    // Close sidebar on mobile
    sidebar.classList.remove("open");
}

// Sidebar click events
navItems.forEach(item => {

    item.addEventListener("click", event => {

        event.preventDefault();

        const targetSection = item.dataset.section;

        showDashboardSection(targetSection);

        // Update URL without reloading page
        if (window.location.hash !== `#${targetSection}`) {
            history.replaceState(null, "", `#${targetSection}`);
        }

    });

});

// Support browser back/forward and direct hash navigation
window.addEventListener("hashchange", () => {

    const sectionId = window.location.hash.replace("#", "");

    showDashboardSection(sectionId || "overview");

});

// ==========================================
// LOGOUT
// ==========================================

document.getElementById("logoutButton").addEventListener("click", () => {

    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    localStorage.removeItem("rentalSession");
    sessionStorage.removeItem("rentalSession");

    window.location.replace("rental-login.html");

});

// ==========================================
// MOBILE SIDEBAR
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");

menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

// Open the section specified in URL.
// Default section is Overview.

const initialSection = window.location.hash.replace("#", "");

showDashboardSection(initialSection || "overview");

// Load provider dashboard information
if (rentalSession?.token) {
    loadProviderDashboard();
    loadProviderRoomApplications();
}


