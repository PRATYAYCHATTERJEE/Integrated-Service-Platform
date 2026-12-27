
const API_BASE_URL = "http://localhost:8080/api/rental";
const LOGIN_PAGE = new URL("./rental-login.html", window.location.href).href;

const registrationForm = document.getElementById("tenantRegistrationForm");

function showPopup(title, message, isSuccess = true) {
    document.querySelector(".popup-overlay")?.remove();

    const overlay = document.createElement("div");
    overlay.className = "popup-overlay";

    const popup = document.createElement("div");
    popup.className = "popup-box";

    const icon = document.createElement("div");
    icon.className = `popup-icon ${isSuccess ? "" : "error"}`;
    icon.textContent = isSuccess ? "✓" : "!";

    const heading = document.createElement("h2");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = message;

    const button = document.createElement("button");
    button.className = "popup-button";
    button.textContent = isSuccess ? "Go to Login →" : "Try Again";

    popup.append(icon, heading, description, button);
    overlay.appendChild(popup);
    document.body.appendChild(overlay);

    button.addEventListener("click", () => {
        if (isSuccess) {
            button.disabled = true;
            button.textContent = "Redirecting...";
            window.location.assign(LOGIN_PAGE);
        } else {
            overlay.remove();
        }
    });
}

registrationForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = registrationForm.querySelector(".submit-btn");

    const profilePhoto = document.getElementById("profilePhoto").files[0];
    const identityDocument = document.getElementById("identityDocument").files[0];

    if (!profilePhoto || !identityDocument) {
        showPopup(
            "Missing Documents",
            "Please upload your profile photo and identity document.",
            false
        );
        return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (
        !allowedTypes.includes(profilePhoto.type) ||
        !allowedTypes.includes(identityDocument.type)
    ) {
        showPopup(
            "Invalid File",
            "Please upload JPG, PNG or WEBP images only.",
            false
        );
        return;
    }

    if (
        profilePhoto.size > 5 * 1024 * 1024 ||
        identityDocument.size > 5 * 1024 * 1024
    ) {
        showPopup(
            "File Too Large",
            "Each image must be smaller than 5 MB.",
            false
        );
        return;
    }

    const formData = new FormData();

    formData.append("fullName", document.getElementById("fullName").value.trim());
    formData.append("email", document.getElementById("email").value.trim());
    formData.append("phone", document.getElementById("phone").value.trim());
    formData.append("password", document.getElementById("password").value);
    formData.append("tenantType", document.getElementById("tenantType").value);
    formData.append("address", document.getElementById("address").value.trim());
    formData.append("profilePhoto", profilePhoto);
    formData.append("identityDocument", identityDocument);

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Creating Account...";

        const response = await fetch(`${API_BASE_URL}/tenant/register`, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Tenant registration failed.");
        }

        registrationForm.reset();

        showPopup(
            "Registration Successful!",
            "Your tenant account has been created successfully. Click below to login to ServiceHub."
        );

    } catch (error) {
        console.error("Tenant Registration Error:", error);

        showPopup(
            "Registration Failed",
            error.message || "Unable to connect to the server. Please try again.",
            false
        );

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Create Tenant Account →";
    }
});
