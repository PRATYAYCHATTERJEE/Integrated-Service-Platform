document.addEventListener("DOMContentLoaded", () => {
  const SESSION_KEY = "domesticOwnerSession";
  const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
  let session;
  try { session = raw ? JSON.parse(raw) : null; } catch (_) { session = null; }
  const account = session && (session.account || session.owner);
  if (!session || !session.loggedIn || !session.token || !account ||
      account.role !== "DOMESTIC_OWNER" || account.status !== "ACTIVE") {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    window.location.replace("domestic-login.html");
    return;
  }
  const $ = id => document.getElementById(id);
  const text = (id, value, fallback = "Not provided") => {
    const node = $(id);
    if (node) node.textContent = value === null || value === undefined || String(value).trim() === "" ? fallback : String(value);
  };
  const label = value => value ? String(value).toLowerCase().split("_").map(w => w.charAt(0).toUpperCase()+w.slice(1)).join(" ") : "Not provided";
  const initials = name => String(name || "Household Owner").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
  const name = account.fullName || "Household Owner";
  const avatar = initials(name);
  text("sidebarOwnerName", name);
  text("topbarOwnerName", name);
  text("welcomeName", name.trim().split(/\s+/)[0]);
  text("profileName", name);
  text("profileEmail", account.email);
  text("profilePhone", account.phone);
  text("profileDob", account.dateOfBirth);
  text("profileGender", label(account.gender));
  text("profileHousehold", label(account.householdType));
  text("profilePreferred", label(account.preferredWorker));
  text("profileWorkerTypes", account.workerTypes);
  text("profileRequirements", account.additionalRequirements);
  text("profileAddress", [account.address, account.city, account.state, account.pincode].filter(Boolean).join(", "));
  ["sidebarAvatar","topAvatar","profileAvatar"].forEach(id => text(id, avatar, "HO"));
  text("todayDate", new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"}));

  function showSection(section) {
    const target = section === "profile" ? "profile" : section;
    document.querySelectorAll(".dashboard-view").forEach(view => {
      const active = view.dataset.view === target;
      view.hidden = !active;
      view.classList.toggle("active", active);
    });
    document.querySelectorAll(".owner-nav .nav-link").forEach(link => {
      link.classList.toggle("active", link.dataset.section === target);
    });
    $("ownerSidebar")?.classList.remove("open");
    $("notificationPanel").hidden = true;
    $("notificationButton").setAttribute("aria-expanded","false");
    window.location.hash = target;
  }
  document.querySelectorAll("[data-section]").forEach(link => link.addEventListener("click", event => {
    event.preventDefault(); showSection(link.dataset.section);
  }));
  document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => showSection(button.dataset.go)));
  $("profileShortcut")?.addEventListener("click", () => showSection("profile"));
  const initial = window.location.hash.replace("#","");
  showSection(["overview","find-servant","my-servants","profile"].includes(initial) ? initial : "overview");

  $("mobileMenu")?.addEventListener("click", () => $("ownerSidebar").classList.toggle("open"));
  $("notificationButton")?.addEventListener("click", () => {
    const panel = $("notificationPanel");
    panel.hidden = !panel.hidden;
    $("notificationButton").setAttribute("aria-expanded", String(!panel.hidden));
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".notification-wrap")) {
      $("notificationPanel").hidden = true;
      $("notificationButton").setAttribute("aria-expanded","false");
    }
  });
  $("ownerLogout")?.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    window.location.replace("domestic-login.html");
  });
});