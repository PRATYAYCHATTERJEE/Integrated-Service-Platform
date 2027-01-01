// ==========================================
// SERVICEHUB - DOMESTIC WORKER DASHBOARD
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    const SESSION_KEY = "domesticWorkerSession";

    function getSession() {
        const raw = sessionStorage.getItem(SESSION_KEY) ||
                    localStorage.getItem(SESSION_KEY);

        if (!raw) return null;

        try {
            return JSON.parse(raw);
        } catch (error) {
            console.error("Invalid Domestic Worker session.", error);
            return null;
        }
    }

    const session = getSession();

    if (!session || !session.loggedIn || !session.token || !session.worker) {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
        window.location.replace("domestic-login.html");
        return;
    }

    const worker = session.worker;

    if (worker.role !== "DOMESTIC_WORKER" || worker.status !== "ACTIVE") {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
        window.location.replace("domestic-login.html");
        return;
    }

    const $ = id => document.getElementById(id);

    function safeText(value, fallback = "Not provided") {
        return value === null || value === undefined || String(value).trim() === ""
            ? fallback
            : String(value);
    }

    function initials(name) {
        return safeText(name, "DW")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join("") || "DW";
    }

    function formatLabel(value) {
        return safeText(value)
            .toLowerCase()
            .split("_")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    }

    function formatDate(value) {
        if (!value) return "Not provided";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return safeText(value);
        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    function setText(id, value, fallback) {
        const element = $(id);
        if (element) element.textContent = safeText(value, fallback);
    }

    const name = safeText(worker.fullName, "Domestic Worker");
    const avatarText = initials(name);

    setText("sidebarWorkerName", name);
    setText("welcomeName", name.split(" ")[0]);
    setText("profileName", name);
    setText("profileEmail", worker.email);
    setText("profilePhone", worker.phone);
    setText("profileDob", formatDate(worker.dateOfBirth));
    setText("profileGender", formatLabel(worker.gender));
    setText(
        "profileExperience",
        Number(worker.experienceYears) === 0
            ? "Fresher"
            : `${safeText(worker.experienceYears)} years`
    );
    setText("profileAvailability", formatLabel(worker.availability));
    setText("profileService", formatLabel(worker.primaryService));
    setText("profileSkills", worker.additionalSkills);
    setText(
        "profileAddress",
        [worker.address, worker.city, worker.state, worker.pincode]
            .filter(value => value && String(value).trim())
            .join(", "),
        "Address not provided"
    );

    setText("accountStatus", "Approved");
    setText("primaryService", formatLabel(worker.primaryService));
    setText("availability", formatLabel(worker.availability));

    ["sidebarAvatar", "topAvatar", "profileAvatar"].forEach(id => {
        const element = $(id);
        if (element) element.textContent = avatarText;
    });

    // Sign out from both possible storage locations.
    $("workerLogout")?.addEventListener("click", () => {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
        window.location.replace("domestic-login.html");
    });

    // Mobile sidebar
    $("mobileMenu")?.addEventListener("click", () => {
        $("workerSidebar")?.classList.toggle("open");
    });

    // Close mobile sidebar after choosing a section.
    document.querySelectorAll(".worker-nav a").forEach(link => {
        link.addEventListener("click", () => {
            document.querySelectorAll(".worker-nav a").forEach(item => {
                item.classList.remove("active");
            });
            link.classList.add("active");
            $("workerSidebar")?.classList.remove("open");
        });
    });
});
