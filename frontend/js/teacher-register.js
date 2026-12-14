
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

    // Select location by clicking the map
    teacherMap.on("click", function (event) {

        const lat = event.latlng.lat;
        const lng = event.latlng.lng;

        setTeacherLocation(lat, lng);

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

searchButton.addEventListener("click", searchTeacherLocation);

mapSearchInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        event.preventDefault();

        searchTeacherLocation();

    }

});


// ========================================
// USE CURRENT LOCATION
// ========================================

const currentLocationButton =
    document.getElementById("useCurrentLocation");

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


// ========================================
// MAP SIZE FIX
// ========================================

window.addEventListener("load", function () {

    if (teacherMap) {
        setTimeout(() => teacherMap.invalidateSize(), 200);
    }

});


// ========================================
// PASSWORD MATCH VALIDATION
// ========================================

const teacherForm =
    document.getElementById("teacherApplicationForm");

teacherForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const message =
        document.getElementById("applicationMessage");

    if (password !== confirmPassword) {

        message.textContent = "Passwords do not match.";
        message.style.color = "#dc2626";

        return;

    }

    if (!latitudeInput.value || !longitudeInput.value) {

        message.textContent =
            "Please select your exact location on the map.";

        message.style.color = "#dc2626";

        return;

    }

    message.textContent =
        "Form validation successful. Backend application submission will be connected next.";

    message.style.color = "#059669";

});
