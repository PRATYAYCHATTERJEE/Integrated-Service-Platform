
const API_BASE_URL = "http://localhost:8080/api/rental";
const LOGIN_PAGE = "rental-login.html";

const registrationForm = document.getElementById("tenantRegistrationForm");

function showPopup(title, message, isSuccess = true) {
    // Remove an existing popup, if any
    document.querySelector(".popup-overlay")?.remove();

    const overlay = document.createElement("div");
    overlay.className = "popup-overlay";

    overlay.innerHTML = `
        <div class="popup-box">
            <div class="popup-icon ${isSuccess ? "" : "error"}">
                ${isSuccess ? "✓" : "!"}
            </div>

            <h2>${title}</h2>
            <p>${message}</p>

            <button class="popup-button">
                ${isSuccess ? "Go to Login →" : "Try Again"}
            </button>

            ${
                isSuccess
                    ? '<div class="popup-countdown">Redirecting in <span id="countdown">4</span> seconds...</div>'
                    : ""
            }
        </div>
    `;

    document.body.appendChild(overlay);

    let redirectTimer;
    let countdownTimer;

    const closeOrRedirect = () => {
        clearTimeout(redirectTimer);
        clearInterval(countdownTimer);

        if (isSuccess) {
            window.location.href = LOGIN_PAGE;
        } else {
            overlay.remove();
        }
    };

    overlay.querySelector(".popup-button")
        .addEventListener("click", closeOrRedirect);

    if (isSuccess) {
        let seconds = 4;

        countdownTimer = setInterval(() => {
            seconds--;

            const countdown = document.getElementById("countdown");

            if (countdown) {
                countdown.textContent = seconds;
            }
        }, 1000);

        redirectTimer = setTimeout(() => {
            window.location.href = LOGIN_PAGE;
        }, 4000);
    }
}

registrationForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = registrationForm.querySelector(".submit-btn");

    const profilePhoto = document.getElementById("profilePhoto").files[0];
    const identityDocument = document.getElementById("identityDocument").files[0];

    if (!profilePhoto || !identityDocument) {
        showPopup("Missing Documents", "Please upload your profile photo and identity document.", false);
        return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(profilePhoto.type) ||
        !allowedTypes.includes(identityDocument.type)) {
        showPopup("Invalid File", "Please upload JPG, PNG or WEBP images only.", false);
        return;
    }

    if (profilePhoto.size > 5 * 1024 * 1024 ||
        identityDocument.size > 5 * 1024 * 1024) {
        showPopup("File Too Large", "Each image must be smaller than 5 MB.", false);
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
            "Your tenant account has been created successfully. You can now login to ServiceHub."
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
