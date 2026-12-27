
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

    const firstLetter = tenantName.trim().charAt(0).toUpperCase() || "T";

    setText("userAvatar", firstLetter);
    setText("profileAvatar", firstLetter);

    // -------------------------------------
    // 5. CURRENT DATE
    // -------------------------------------

    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        dateElement.textContent = new Intl.DateTimeFormat("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(new Date());
    }

    // -------------------------------------
    // 6. MOBILE SIDEBAR
    // -------------------------------------

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });
    }

    // Close sidebar after selecting navigation item
    document.querySelectorAll(".nav-item").forEach(function (item) {
        item.addEventListener("click", function () {

            document.querySelectorAll(".nav-item").forEach(function (nav) {
                nav.classList.remove("active");
            });

            item.classList.add("active");

            if (sidebar) {
                sidebar.classList.remove("open");
            }
        });
    });

    // -------------------------------------
    // 7. LOGOUT
    // -------------------------------------

    const logoutButton = document.getElementById("logoutButton");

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
    // 8. PROPERTY SEARCH PLACEHOLDER
    // -------------------------------------

    const searchButton = document.getElementById(
        "searchPropertiesButton"
    );

    if (searchButton) {
        searchButton.addEventListener("click", function () {
            alert(
                "Property browsing will be available once the backend API is connected."
            );
        });
    }

    console.log("Tenant dashboard initialized successfully.");

});
