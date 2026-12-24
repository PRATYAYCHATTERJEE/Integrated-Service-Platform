
const registrationForm = document.getElementById("providerRegistrationForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

let propertyMap = null;
let propertyMarker = null;
let geocoder = null;
let selectedLocation = false;

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

// ------------------------------------
// IMAGE UPLOAD AND PREVIEW
// ------------------------------------

function setupImageUpload(inputId) {
    const input = document.getElementById(inputId);
    const uploadBox = input.closest(".upload-box");
    const preview = uploadBox.querySelector(".image-preview");

    input.addEventListener("change", () => {
        const file = input.files[0];

        if (!file) return;

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WEBP image.");
            input.value = "";
            uploadBox.classList.remove("has-image");
            preview.src = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            alert("Image size must not exceed 5 MB.");
            input.value = "";
            uploadBox.classList.remove("has-image");
            preview.src = "";
            return;
        }

        preview.src = URL.createObjectURL(file);
        uploadBox.classList.add("has-image");
    });
}

[
    "ownerPhoto",
    "frontPhoto",
    "interiorPhoto1",
    "interiorPhoto2"
].forEach(setupImageUpload);

// Remove selected image
document.querySelectorAll(".remove-image").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.input);
        const uploadBox = input.closest(".upload-box");
        const preview = uploadBox.querySelector(".image-preview");

        input.value = "";
        preview.src = "";
        uploadBox.classList.remove("has-image");
    });
});

// ------------------------------------
// PASSWORD SHOW / HIDE
// ------------------------------------

document.querySelectorAll(".toggle-password").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);
        const isHidden = input.type === "password";

        input.type = isHidden ? "text" : "password";

        button.innerHTML = isHidden
            ? '<i class="fa-regular fa-eye-slash"></i>'
            : '<i class="fa-regular fa-eye"></i>';
    });
});

// ------------------------------------
// GOOGLE MAPS LOCATION PICKER
// ------------------------------------

// Google Maps JavaScript API calls this function.
window.initPropertyMap = function () {
    const mapElement = document.getElementById("propertyMap");

    const defaultPosition = {
        lat: 22.5726,
        lng: 88.3639
    };

    propertyMap = new google.maps.Map(mapElement, {
        center: defaultPosition,
        zoom: 11,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        clickableIcons: false
    });

    geocoder = new google.maps.Geocoder();

    propertyMarker = new google.maps.Marker({
        map: propertyMap,
        position: defaultPosition,
        draggable: true,
        visible: false,
        title: "Rental Property Location"
    });

    // Search suggestions
    const searchInput = document.getElementById("mapSearch");

    const autocomplete = new google.maps.places.Autocomplete(
        searchInput,
        {
            fields: ["formatted_address", "geometry", "address_components", "name"],
            types: ["geocode"]
        }
    );

    autocomplete.bindTo("bounds", propertyMap);

    autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();

        if (!place.geometry || !place.geometry.location) {
            setLocationStatus("Please select a valid location from the suggestions.");
            return;
        }

        const position = place.geometry.location;

        propertyMap.setCenter(position);
        propertyMap.setZoom(17);

        propertyMarker.setPosition(position);
        propertyMarker.setVisible(true);

        updateLocationFields(position, place.address_components, place.formatted_address);
    });

    // Select location by clicking on the map
    propertyMap.addListener("click", event => {
        propertyMarker.setPosition(event.latLng);
        propertyMarker.setVisible(true);

        reverseGeocode(event.latLng);
    });

    // Allow marker dragging
    propertyMarker.addListener("dragend", event => {
        reverseGeocode(event.latLng);
    });

    setLocationStatus("Search for your property or click on the map to select its exact location.");
};

// Reverse geocoding: coordinates -> address
function reverseGeocode(position) {
    if (!geocoder) return;

    geocoder.geocode(
        { location: position },
        (results, status) => {
            if (status === "OK" && results && results.length > 0) {
                const result = results[0];

                updateLocationFields(
                    position,
                    result.address_components,
                    result.formatted_address
                );

                document.getElementById("mapSearch").value =
                    result.formatted_address;
            } else {
                selectedLocation = false;
                setLocationStatus("Address could not be retrieved. Please select another location.");
            }
        }
    );
}

// Fill address, city, state and PIN code
function updateLocationFields(position, components, formattedAddress) {
    const latitude = typeof position.lat === "function"
        ? position.lat()
        : position.lat;

    const longitude = typeof position.lng === "function"
        ? position.lng()
        : position.lng;

    document.getElementById("latitude").value = latitude.toFixed(7);
    document.getElementById("longitude").value = longitude.toFixed(7);

    if (formattedAddress) {
        document.getElementById("propertyAddress").value = formattedAddress;
    }

    let city = "";
    let state = "";
    let postalCode = "";

    (components || []).forEach(component => {
        const types = component.types;

        if (
            types.includes("locality") ||
            types.includes("postal_town") ||
            (!city && types.includes("administrative_area_level_3"))
        ) {
            city = component.long_name;
        }

        if (types.includes("administrative_area_level_1")) {
            state = component.long_name;
        }

        if (types.includes("postal_code")) {
            postalCode = component.long_name;
        }
    });

    document.getElementById("propertyCity").value = city;
    document.getElementById("propertyState").value = state;
    document.getElementById("propertyPincode").value = postalCode;

    selectedLocation = true;

    setLocationStatus(
        "Property location selected successfully. Coordinates have been captured."
    );

    updateProgress();
}

function setLocationStatus(message) {
    document.getElementById("locationStatus").innerHTML =
        `<i class="fa-solid fa-location-dot"></i> ${message}`;
}

// ------------------------------------
// FORM PROGRESS
// ------------------------------------

function updateProgress() {
    const requiredFields = [
        "ownerName",
        "ownerEmail",
        "ownerPhone",
        "ownerAddress",
        "password",
        "confirmPassword",
        "propertyName",
        "propertyType",
        "propertyDescription",
        "monthlyRent",
        "availability",
        "ownerPhoto",
        "frontPhoto",
        "interiorPhoto1",
        "interiorPhoto2",
        "propertyAddress",
        "propertyCity",
        "propertyState",
        "propertyPincode"
    ];

    let completed = 0;

    requiredFields.forEach(id => {
        const field = document.getElementById(id);

        if (field.type === "file") {
            if (field.files.length > 0) completed++;
        } else if (field.value.trim()) {
            completed++;
        }
    });

    if (selectedLocation) completed++;

    const percentage = Math.round(
        completed / (requiredFields.length + 1) * 100
    );

    document.getElementById("progressFill").style.width =
        percentage + "%";
}

registrationForm.addEventListener("input", updateProgress);
registrationForm.addEventListener("change", updateProgress);

// ------------------------------------
// FORM SUBMISSION - FRONTEND VALIDATION
// ------------------------------------

registrationForm.addEventListener("submit", event => {
    event.preventDefault();

    formMessage.textContent = "";
    formMessage.className = "form-message";

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password.length < 8) {
        showFormMessage("Password must contain at least 8 characters.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showFormMessage("Passwords do not match. Please check again.", "error");
        return;
    }

    if (!selectedLocation) {
        showFormMessage("Please select the exact property location on Google Maps.", "error");
        document.getElementById("mapSearch").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
        return;
    }

    const phone = document.getElementById("ownerPhone").value;

    if (!/^[0-9]{10}$/.test(phone)) {
        showFormMessage("Please enter a valid 10-digit phone number.", "error");
        return;
    }

    const termsAccepted = document.getElementById("termsAccepted").checked;

    if (!termsAccepted) {
        showFormMessage("Please accept the declaration before continuing.", "error");
        return;
    }

    showFormMessage(
        "All frontend validations passed! Backend registration has not been connected yet.",
        "success"
    );

    // Do not store passwords or uploaded files in localStorage.
    // Next step: send the form and files to Spring Boot using FormData.
});

function showFormMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
    formMessage.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

updateProgress();
