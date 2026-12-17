
// ========================================
// TEACHER REGISTRATION MAP
// ========================================

const mapElement = document.getElementById("teacherMap");

let teacherMap;
let locationMarker = null;

const latitudeInput = document.getElementById("latitude");
const longitudeInput = document.getElementById("longitude");
const mapStatus = document.getElementById("mapStatus");


// ========================================
// INITIALIZE MAP
// ========================================

if (mapElement) {

    teacherMap = L.map("teacherMap").setView([22.5726, 88.3639], 11);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(teacherMap);

    teacherMap.on("click", function (event) {
        setTeacherLocation(event.latlng.lat, event.latlng.lng);
    });
}


// ========================================
// SET SELECTED LOCATION
// ========================================

function setTeacherLocation(lat, lng) {

    latitudeInput.value = Number(lat).toFixed(7);
    longitudeInput.value = Number(lng).toFixed(7);

    if (locationMarker) {

        locationMarker.setLatLng([lat, lng]);

    } else {

        locationMarker = L.marker([lat, lng], {
            draggable: true
        }).addTo(teacherMap);

        locationMarker.on("dragend", function (event) {

            const position = event.target.getLatLng();

            setTeacherLocation(position.lat, position.lng);
        });
    }

    teacherMap.setView([lat, lng], 16);

    mapStatus.textContent =
        `Location selected: ${Number(lat).toFixed(6)}, ${Number(lng).toFixed(6)}`;
}


// ========================================
// SEARCH LOCATION
// ========================================

const searchButton = document.getElementById("searchLocation");
const mapSearchInput = document.getElementById("mapSearch");

async function searchTeacherLocation() {

    const query = mapSearchInput.value.trim();

    if (!query) {
        mapStatus.textContent = "Please enter a location to search.";
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    try {

        const url =
            `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location search failed.");
        }

        const results = await response.json();

        if (results.length === 0) {
            mapStatus.textContent = "Location not found. Try another search.";
            return;
        }

        const result = results[0];

        setTeacherLocation(
            parseFloat(result.lat),
            parseFloat(result.lon)
        );

        mapStatus.textContent = "Location found: " + result.display_name;

    } catch (error) {

        mapStatus.textContent =
            "Unable to search location. Please try again.";

        console.error(error);

    } finally {

        searchButton.disabled = false;

        searchButton.innerHTML =
            '<i class="fa-solid fa-magnifying-glass"></i> Search';
    }
}

if (searchButton && mapSearchInput) {

    searchButton.addEventListener("click", searchTeacherLocation);

    mapSearchInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            event.preventDefault();
            searchTeacherLocation();
        }
    });
}


// ========================================
// USE CURRENT LOCATION
// ========================================

const currentLocationButton =
    document.getElementById("useCurrentLocation");

if (currentLocationButton) {

    currentLocationButton.addEventListener("click", function () {

        if (!navigator.geolocation) {

            mapStatus.textContent =
                "Your browser does not support location detection.";

            return;
        }

        currentLocationButton.disabled = true;
        currentLocationButton.textContent = "Detecting location...";

        navigator.geolocation.getCurrentPosition(

            function (position) {

                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                setTeacherLocation(lat, lng);

                mapStatus.textContent =
                    "Your current location has been selected.";

                currentLocationButton.disabled = false;

                currentLocationButton.innerHTML =
                    '<i class="fa-solid fa-location-crosshairs"></i> Use My Current Location';

            },

            function (error) {

                let message = "Unable to detect your location.";

                if (error.code === 1) {
                    message = "Location permission denied. Please allow location access.";
                } else if (error.code === 2) {
                    message = "Your current location is unavailable.";
                } else if (error.code === 3) {
                    message = "Location request timed out. Please try again.";
                }

                mapStatus.textContent = message;

                currentLocationButton.disabled = false;

                currentLocationButton.innerHTML =
                    '<i class="fa-solid fa-location-crosshairs"></i> Use My Current Location';

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );

    });
}


// ========================================
// MAP SIZE FIX
// ========================================

window.addEventListener("load", function () {

    if (teacherMap) {
        setTimeout(() => teacherMap.invalidateSize(), 200);
    }

});


// ========================================
// TEACHER APPLICATION SUBMISSION
// ========================================

const teacherForm = document.getElementById("teacherApplicationForm");
const submitButton = document.getElementById("submitApplication");
const applicationMessage = document.getElementById("applicationMessage");

if (teacherForm) {

    teacherForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        // Password validation
        if (password !== confirmPassword) {
            applicationMessage.textContent = "Passwords do not match.";
            applicationMessage.style.color = "#dc2626";
            return;
        }

        if (password.length < 8) {
            applicationMessage.textContent =
                "Password must contain at least 8 characters.";
            applicationMessage.style.color = "#dc2626";
            return;
        }

        // City validation
        const city = document.getElementById("city").value.trim();

        if (!city) {
            applicationMessage.textContent =
                "Please enter your city.";
            applicationMessage.style.color = "#dc2626";
            document.getElementById("city").focus();
            return;
        }

        // Location validation
        if (!latitudeInput.value || !longitudeInput.value) {
            applicationMessage.textContent =
                "Please select your location on the map.";
            applicationMessage.style.color = "#dc2626";
            return;
        }

        // Declaration validation
        const declaration = document.getElementById("declaration");

        if (!declaration.checked) {
            applicationMessage.textContent =
                "Please accept the declaration before submitting.";
            applicationMessage.style.color = "#dc2626";
            return;
        }

        const getValue = (id) => {
            const element = document.getElementById(id);
            return element ? element.value.trim() : "";
        };

        // Convert experience selection to backend Integer
        const experienceMap = {
            "FRESHER": 0,
            "LESS_THAN_1": 0,
            "1_TO_3": 2,
            "3_TO_5": 4,
            "5_TO_10": 7,
            "MORE_THAN_10": 11
        };

        const experienceValue = experienceMap[getValue("experience")];

        if (experienceValue === undefined) {
            applicationMessage.textContent =
                "Please select your teaching experience.";
            applicationMessage.style.color = "#dc2626";
            return;
        }

        // ========================================
        // CREATE MULTIPART FORM DATA
        // ========================================

        const formData = new FormData();

        const applicationData = {

            // Personal Information
            fullName: getValue("fullName"),
            email: getValue("email"),
            phone: getValue("phone"),
            dateOfBirth: getValue("dateOfBirth"),
            gender: getValue("gender"),
            bio: getValue("bio"),

            // Education Information
            qualification: getValue("qualification"),
            institution: getValue("institution"),
            specialization: getValue("specialization"),
            graduationYear: getValue("graduationYear"),

            // Teaching Information
            experience: experienceValue,
            teachingMode: getValue("teachingMode"),
            classes: getValue("classes"),
            languages: getValue("languages"),
            subjects: getValue("subjects"),

            // Address and Location
            city: city,
            fullAddress: getValue("fullAddress"),
            latitude: latitudeInput.value,
            longitude: longitudeInput.value,

            // Identity Information
            idType: getValue("idType"),

            // Account Security
            password: password,
            confirmPassword: confirmPassword
        };

        // Append all application fields
        Object.entries(applicationData).forEach(([key, value]) => {

            if (value !== null && value !== undefined) {
                formData.append(key, String(value));
            }

        });

        // ========================================
        // APPEND DOCUMENT FILES
        // ========================================

        const fileFields = [
            {
                id: "profilePhoto",
                name: "profilePhoto"
            },
            {
                id: "educationCertificate",
                name: "educationCertificate"
            },
            {
                id: "experienceCertificate",
                name: "experienceCertificate"
            },
            {
                id: "identityDocument",
                name: "identityDocument"
            }
        ];

        for (const field of fileFields) {

            const fileInput = document.getElementById(field.id);

            if (fileInput && fileInput.files.length > 0) {
                formData.append(field.name, fileInput.files[0]);
            }
        }

        // ========================================
        // SUBMIT APPLICATION
        // ========================================

        submitButton.disabled = true;
        submitButton.textContent = "Uploading Documents...";

        applicationMessage.style.color = "#2864e8";
        applicationMessage.textContent =
            "Please wait. Uploading your application and documents...";

        try {

            const response = await fetch(
                "http://localhost:8080/api/teacher-applications/apply",
                {
                    method: "POST",
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    result.error ||
                    "Unable to submit your application."
                );
            }

            applicationMessage.style.color = "#059669";

            applicationMessage.textContent =
                `${result.message} Application ID: ${result.applicationId}. Status: ${result.status}.`;

            submitButton.textContent = "Application Submitted";

            console.log("Teacher application response:", result);

        } catch (error) {

            console.error("Application submission error:", error);

            applicationMessage.style.color = "#dc2626";
            applicationMessage.textContent =
                error.message || "Something went wrong. Please try again.";

            submitButton.disabled = false;
            submitButton.textContent = "Submit Teacher Application";
        }

    });

}
