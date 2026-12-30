
"use strict";

/* =========================================
   SERVICEHUB - TENANT DASHBOARD
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // -------------------------------------
    // 1. GET TENANT SESSION
    // -------------------------------------

    function getRentalSession() {

        const localSession = localStorage.getItem("rentalSession");
        const temporarySession = sessionStorage.getItem("rentalSession");

        const storedSession = localSession || temporarySession;

        if (!storedSession) {
            return null;
        }

        try {
            return JSON.parse(storedSession);
        } catch (error) {
            console.error("Invalid rental session:", error);
            return null;
        }
    }

    const tenantSession = getRentalSession();


    // -------------------------------------
    // 2. AUTHENTICATION CHECK
    // -------------------------------------

    if (
        !tenantSession ||
        !tenantSession.token ||
        tenantSession.loggedIn !== true ||
        tenantSession.role !== "TENANT"
    ) {

        localStorage.removeItem("rentalSession");
        sessionStorage.removeItem("rentalSession");

        window.location.replace("rental-login.html");
        return;
    }


    // -------------------------------------
    // 3. DISPLAY TENANT INFORMATION
    // -------------------------------------

    const tenantName = tenantSession.fullName || "Tenant";
    const tenantEmail = tenantSession.email || "Not available";
    const tenantPhone = tenantSession.phone || "Not available";

    function setText(elementId, value) {

        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value;
        }
    }

    setText("tenantName", tenantName);
    setText("welcomeName", tenantName.split(" ")[0]);
    setText("profileFullName", tenantName);
    setText("profileName", tenantName);
    setText("profileEmail", tenantEmail);
    setText("profilePhone", tenantPhone);


    // -------------------------------------
    // 4. PROFILE AVATAR
    // -------------------------------------

    const firstLetter =
        tenantName.trim().charAt(0).toUpperCase() || "T";

    setText("userAvatar", firstLetter);
    setText("profileAvatar", firstLetter);


    // -------------------------------------
    // 5. CURRENT DATE
    // -------------------------------------

    const dateElement = document.getElementById("currentDate");

    if (dateElement) {

        dateElement.textContent =
            new Intl.DateTimeFormat("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }).format(new Date());
    }


    // -------------------------------------
    // 6. SECTION NAVIGATION
    // -------------------------------------

    const navItems = document.querySelectorAll(".nav-item");

    const dashboardSections =
        document.querySelectorAll(".dashboard-section");

    const validSections = [
        "overview",
        "browse-properties",
        "my-requests",
        "profile"
    ];


    function showSection(sectionId) {

        // Validate section
        if (!validSections.includes(sectionId)) {
            sectionId = "overview";
        }

        // Hide all sections and show selected section
        dashboardSections.forEach(function (section) {

            const isActive = section.id === sectionId;

            section.hidden = !isActive;

            section.classList.toggle(
                "active-section",
                isActive
            );
        });


        // Update active sidebar item
        navItems.forEach(function (item) {

            const isActive =
                item.dataset.section === sectionId;

            item.classList.toggle("active", isActive);
        });


        // Close mobile sidebar
        const sidebar = document.getElementById("sidebar");

        if (sidebar) {
            sidebar.classList.remove("open");
        }

        // Start selected section from the top
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }


    // -------------------------------------
    // 7. SIDEBAR CLICK EVENTS
    // -------------------------------------

    navItems.forEach(function (item) {

        item.addEventListener("click", function (event) {

            event.preventDefault();

            const sectionId = item.dataset.section;

            if (!sectionId) {
                return;
            }

            // Update browser URL
            if (window.location.hash !== "#" + sectionId) {
                history.pushState(
                    { section: sectionId },
                    "",
                    "#" + sectionId
                );
            }

            showSection(sectionId);
        });
    });


    // -------------------------------------
    // 8. EXPLORE PROPERTIES BUTTON
    // -------------------------------------

    const sectionLinks =
        document.querySelectorAll("[data-section-link]");

    sectionLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            event.preventDefault();

            const sectionId = link.dataset.sectionLink;

            if (!sectionId) {
                return;
            }

            if (window.location.hash !== "#" + sectionId) {

                history.pushState(
                    { section: sectionId },
                    "",
                    "#" + sectionId
                );
            }

            showSection(sectionId);
        });
    });


    // -------------------------------------
    // 9. BROWSER BACK / FORWARD SUPPORT
    // -------------------------------------

    function handleHashChange() {

        const sectionId =
            window.location.hash.replace("#", "") || "overview";

        showSection(sectionId);
    }

    window.addEventListener("popstate", handleHashChange);
    window.addEventListener("hashchange", handleHashChange);


    // -------------------------------------
    // 10. INITIAL SECTION
    // -------------------------------------

    const initialSection =
        window.location.hash.replace("#", "") || "overview";

    if (!validSections.includes(initialSection)) {

        history.replaceState(
            { section: "overview" },
            "",
            "#overview"
        );

        showSection("overview");

    } else {

        showSection(initialSection);
    }


    // -------------------------------------
    // 11. MOBILE SIDEBAR
    // -------------------------------------

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });
    }


    // -------------------------------------
    // 12. LOGOUT
    // -------------------------------------

    const logoutButton =
        document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", function () {

            const confirmLogout = window.confirm(
                "Are you sure you want to log out?"
            );

            if (!confirmLogout) {
                return;
            }

            localStorage.removeItem("rentalSession");
            sessionStorage.removeItem("rentalSession");

            window.location.replace("rental-login.html");
        });
    }


    // -------------------------------------
    // 13. PROPERTY SEARCH PLACEHOLDER
    // -------------------------------------

    // -------------------------------------
// 13. FETCH AND DISPLAY APPROVED PROPERTIES
// -------------------------------------

const API_URL = "http://localhost:8080/api/rental";

const propertyGrid = document.getElementById("propertyGrid");
const propertySearch = document.getElementById("propertySearch");
const propertyTypeFilter = document.getElementById("propertyTypeFilter");
const searchButton = document.getElementById("searchPropertiesButton");

let approvedProperties = [];
let propertiesLoaded = false;


// Submit rental application
// =========================================
// RENTAL APPLICATION CUSTOM MODAL
// =========================================

const applicationModal =
    document.getElementById("applicationModal");

const modalPropertyName =
    document.getElementById("modalPropertyName");

const closeApplicationModal =
    document.getElementById("closeApplicationModal");

const cancelApplication =
    document.getElementById("cancelApplication");

const confirmApplication =
    document.getElementById("confirmApplication");

let selectedPropertyId = null;
let selectedApplyButton = null;


// Open custom application modal
function submitRentalApplication(propertyId, applyButton, propertyName) {

    selectedPropertyId = propertyId;
    selectedApplyButton = applyButton;

    modalPropertyName.textContent =
        propertyName || "Rental Property";

    applicationModal.classList.add("active");

    document.body.style.overflow = "hidden";
}


// Close custom application modal
function closeRentalApplicationModal() {

    applicationModal.classList.remove("active");

    document.body.style.overflow = "";

    selectedPropertyId = null;
    selectedApplyButton = null;

    confirmApplication.disabled = false;

    confirmApplication.innerHTML =
        'Confirm Application <i class="fa-solid fa-arrow-right"></i>';
}


// Close button
closeApplicationModal.addEventListener(
    "click",
    closeRentalApplicationModal
);


// Cancel button
cancelApplication.addEventListener(
    "click",
    closeRentalApplicationModal
);


// Close when clicking outside the modal
applicationModal.addEventListener("click", function (event) {

    if (event.target === applicationModal) {
        closeRentalApplicationModal();
    }
});


// Close with Escape key
document.addEventListener("keydown", function (event) {

    if (
        event.key === "Escape" &&
        applicationModal.classList.contains("active")
    ) {
        closeRentalApplicationModal();
    }
});


// Confirm and submit application
confirmApplication.addEventListener("click", async function () {

    if (!selectedPropertyId || !selectedApplyButton) {
        return;
    }

    const propertyId = selectedPropertyId;
    const applyButton = selectedApplyButton;

    confirmApplication.disabled = true;

    confirmApplication.textContent = "Submitting...";

    try {

        const response = await fetch(
            `${API_URL}/tenant/apply/${propertyId}`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${tenantSession.token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Unable to submit your application."
            );
        }

        closeRentalApplicationModal();

        applyButton.disabled = true;
        applyButton.textContent = "Application Submitted";

        alert(
            "Your application has been submitted successfully!\n\nStatus: PENDING\n\nYour application is awaiting admin approval."
        );

    } catch (error) {

        console.error("Rental application error:", error);

        confirmApplication.disabled = false;

        confirmApplication.innerHTML =
            'Try Again <i class="fa-solid fa-rotate-right"></i>';

        alert(error.message);
    }
});

// Display loading message
function showPropertyMessage(title, message) {

    if (!propertyGrid) return;

    propertyGrid.innerHTML = `
        <div class="empty-state">
            <i class="fa-solid fa-house"></i>
            <h3>${title}</h3>
            <p>${message}</p>
        </div>
    `;
}


// Fetch approved properties from backend
async function fetchApprovedProperties() {

    if (!propertyGrid) return;

    showPropertyMessage(
        "Loading properties...",
        "Please wait while we find available properties."
    );

    try {

        const response = await fetch(
            `${API_URL}/tenant/properties`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${tenantSession.token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to fetch properties."
            );
        }

        approvedProperties = data.properties || [];
        propertiesLoaded = true;

        // Update overview property count
        setText(
            "availableProperties",
            approvedProperties.length
        );

        displayProperties(approvedProperties);

    } catch (error) {

        console.error("Property loading error:", error);

        showPropertyMessage(
            "Unable to load properties",
            error.message
        );
    }
}


// Safely create property cards

// Safely create property cards
function displayProperties(properties) {

    if (!propertyGrid) return;

    if (!properties.length) {
        showPropertyMessage(
            "No properties found",
            "No approved properties match your search."
        );
        return;
    }

    propertyGrid.innerHTML = "";

    properties.forEach(property => {

        const card = document.createElement("div");
        card.className = "property-card";

        const details = document.createElement("div");
        details.className = "property-card-content";

        // Property name
        const heading = document.createElement("h3");
        heading.textContent =
            property.propertyName || "Rental Property";

        // Property type
        const type = document.createElement("span");
        type.className = "property-type";
        type.textContent =
            property.propertyType || "Property";

        // Show city and state only.
        // Never display the actual street address.
        const location = document.createElement("p");
        location.className = "property-location";
        location.textContent =
            [property.city, property.state]
                .filter(Boolean)
                .join(", ") || "Location unavailable";

        // Description
        const description = document.createElement("p");
        description.textContent =
            property.description || "No description available.";

        // Bedrooms only — bathrooms are hidden
        const bedrooms = document.createElement("p");
        bedrooms.className = "property-bedrooms";
        bedrooms.textContent =
            `${property.bedrooms ?? 0} Bedrooms`;

        // Apply button
        const applyButton = document.createElement("button");
        applyButton.type = "button";
        applyButton.className = "apply-rent-button";
        applyButton.textContent = "Apply for Room Rent";

       applyButton.addEventListener("click", function () {

    submitRentalApplication(
        property.id,
        applyButton,
        property.propertyName
    );

});

        details.append(
            heading,
            type,
            location,
            description,
            bedrooms,
            applyButton
        );

        card.appendChild(details);
        propertyGrid.appendChild(card);
    });
}



// Search and filter properties
function filterProperties() {

    const searchValue =
        propertySearch?.value.trim().toLowerCase() || "";

    const selectedType =
        propertyTypeFilter?.value.toLowerCase() || "";

    const filteredProperties = approvedProperties.filter(property => {

        const searchableText = [
            property.propertyName,
            property.propertyType,
            property.city,
            property.state,
            property.address,
            property.description
        ].filter(Boolean).join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(searchValue);

        const matchesType =
            !selectedType ||
            (property.propertyType || "").toLowerCase() === selectedType;

        return matchesSearch && matchesType;
    });

    displayProperties(filteredProperties);
}


// Search button
if (searchButton) {

    searchButton.addEventListener("click", filterProperties);
}


// Search when Enter is pressed
if (propertySearch) {

    propertySearch.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            filterProperties();
        }
    });
}


// Filter when property type changes
if (propertyTypeFilter) {

    propertyTypeFilter.addEventListener(
        "change",
        filterProperties
    );
}


// Load properties when Browse Properties is opened
navItems.forEach(item => {

    if (item.dataset.section === "browse-properties") {

        item.addEventListener("click", () => {

            if (!propertiesLoaded) {
                fetchApprovedProperties();
            }
        });
    }
});


// Load properties from Explore Properties button
sectionLinks.forEach(link => {

    if (link.dataset.sectionLink === "browse-properties") {

        link.addEventListener("click", () => {

            if (!propertiesLoaded) {
                fetchApprovedProperties();
            }
        });
    }
});


    console.log("Tenant dashboard initialized successfully.");

});


// ==========================================
// TENANT NOTIFICATION BELL
// ==========================================

const tenantNotificationBell =
    document.getElementById("tenantNotificationBell");

tenantNotificationBell?.addEventListener("click", () => {

    const myRequestsLink = document.querySelector(
        '.sidebar-nav [data-section="my-requests"]'
    );

    if (myRequestsLink) {
        myRequestsLink.click();
    }

});