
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

    const searchButton =
        document.getElementById("searchPropertiesButton");

    if (searchButton) {

        searchButton.addEventListener("click", function () {

            alert(
                "Property browsing will be available once the backend API is connected."
            );
        });
    }


    console.log("Tenant dashboard initialized successfully.");

});
