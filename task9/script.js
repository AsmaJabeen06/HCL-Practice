
const API_URL = "https://randomuser.me/api/?results=20&nat=IN";

// HTML elements
const userContainer = document.getElementById("userContainer");
const searchInput = document.getElementById("searchInput");
const cityFilter = document.getElementById("cityFilter");
const sortOrder = document.getElementById("sortOrder");

const totalUsers = document.getElementById("totalUsers");
const shownUsers = document.getElementById("shownUsers");
const totalCities = document.getElementById("totalCities");

const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const errorText = document.getElementById("errorText");
const dataMessage = document.getElementById("dataMessage");

const detailsModal = document.getElementById("detailsModal");
const userDetails = document.getElementById("userDetails");

let users = [];

// Convert API response into our User Directory format
function formatIndianUser(person, index) {

    const city = person.location.city;
    const state = person.location.state;

    return {
        id: index + 1,
        name: `${person.name.first} ${person.name.last}`,
        username: person.login.username,
        email: person.email,
        phone: person.phone,
        website: "Not provided",
        company: {
            name: "Not provided by API"
        },
        address: {
            street: person.location.street.name,
            suite: person.location.street.number,
            city: city,
            state: state,
            country: "India",
            zipcode: person.location.postcode,
            geo: {
                lat: person.location.coordinates.latitude,
                lng: person.location.coordinates.longitude
            }
        },
        picture: person.picture.large
    };
}

// Fetch Indian users from API
async function fetchUsers() {

    loadingMessage.hidden = false;
    errorMessage.hidden = true;
    dataMessage.hidden = true;

    userContainer.replaceChildren();

    const refreshButton = document.getElementById("refreshButton");
    refreshButton.disabled = true;
    refreshButton.textContent = "Loading...";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch Indian user data.");
        }

        const data = await response.json();

        // Convert API response into our directory format
        users = data.results.map(formatIndianUser);

        // Demonstrate JSON.stringify() and JSON.parse()
        const jsonText = JSON.stringify(users);
        users = JSON.parse(jsonText);

        // Save users in localStorage
        localStorage.setItem("task9IndianUsers", JSON.stringify(users));

        loadCities();
        displayUsers(users);

        dataMessage.hidden = false;
        dataMessage.textContent =
            "✓ Indian user profiles loaded successfully!";

    } catch (error) {

        console.error("API Error:", error);

        const savedData = localStorage.getItem("task9IndianUsers");

        if (savedData) {

            try {

                users = JSON.parse(savedData);

                loadCities();
                displayUsers(users);

                errorText.textContent =
                    "Unable to connect to the API. Showing previously saved Indian users.";

                errorMessage.hidden = false;

            } catch {

                showError("Saved user information could not be loaded.");

            }

        } else {

            showError(
                "Unable to load Indian users. Check your internet connection and try again."
            );

        }

    } finally {

        loadingMessage.hidden = true;
        refreshButton.disabled = false;
        refreshButton.textContent = "↻ Refresh Users";

    }
}

// Display an error
function showError(message) {

    errorText.textContent = message;
    errorMessage.hidden = false;
    userContainer.replaceChildren();

}

// Load Indian states into city dropdown
function loadCities() {

    cityFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Indian Cities";

    cityFilter.appendChild(allOption);

    const cities = [
        ...new Set(users.map(user => user.address.city))
    ].sort();

    cities.forEach(city => {

        const option = document.createElement("option");

        option.value = city;
        option.textContent = city;

        cityFilter.appendChild(option);

    });

    totalUsers.textContent = users.length;
    totalCities.textContent = cities.length;

}

// Create Google Maps link
function createMapLink(user) {

    const location =
        `${user.address.city}, ${user.address.state}, India`;

    const url =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(location);

    const link = document.createElement("a");

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "📍 View on Google Maps";

    link.className = "map-link";

    return link;

}

// Create user cards
function createUserCard(user) {

    const card = document.createElement("article");
    card.className = "user-card";

    const heading = document.createElement("h3");
    heading.textContent = user.name;

    const username = document.createElement("p");
    username.textContent = `👤 ${user.username}`;

    const email = document.createElement("p");
    email.textContent = `✉️ ${user.email}`;

    const city = document.createElement("p");
    city.textContent =
        `🏙️ ${user.address.city}, ${user.address.state}`;

    const country = document.createElement("p");
    country.textContent = "🇮🇳 India";

    const mapLink = createMapLink(user);

    const button = document.createElement("button");
    button.className = "view-btn";
    button.textContent = "View Full Details";
    button.dataset.userId = user.id;

    card.append(
        heading,
        username,
        email,
        city,
        country,
        mapLink,
        button
    );

    return card;

}

// Display users
function displayUsers(userData) {

    userContainer.replaceChildren();

    shownUsers.textContent = userData.length;

    document.getElementById("resultText").textContent =
        `Showing ${userData.length} of ${users.length} users`;

    if (userData.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-message";
        empty.textContent =
            "No users found. Try another name, city or state.";

        userContainer.appendChild(empty);

        return;

    }

    const cards = userData.map(createUserCard);

    cards.forEach(card => userContainer.appendChild(card));

}

// Search, filter and sort
function filterUsers() {

    const searchValue =
        searchInput.value.trim().toLowerCase();

    const selectedCity = cityFilter.value;
    const selectedSort = sortOrder.value;

    let filteredUsers = users.filter(user => {

        const matchesSearch =
            user.name.toLowerCase().includes(searchValue) ||
            user.username.toLowerCase().includes(searchValue) ||
            user.email.toLowerCase().includes(searchValue) ||
            user.address.city.toLowerCase().includes(searchValue) ||
            user.address.state.toLowerCase().includes(searchValue);

        const matchesCity =
            selectedCity === "all" ||
            user.address.city === selectedCity;

        return matchesSearch && matchesCity;

    });

    if (selectedSort === "az") {

        filteredUsers.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    } else if (selectedSort === "za") {

        filteredUsers.sort((a, b) =>
            b.name.localeCompare(a.name)
        );

    }

    displayUsers(filteredUsers);

}

// Show complete user details
function showUserDetails(userId) {

    const user = users.find(
        item => item.id === Number(userId)
    );

    if (!user) return;

    document.getElementById("detailName").textContent =
        user.name;

    document.getElementById("detailUsername").textContent =
        `@${user.username}`;

    userDetails.replaceChildren();

    const details = [
        ["Email", user.email],
        ["Phone", user.phone],
        ["City", user.address.city],
        ["State", user.address.state],
        ["Country", "India"],
        ["Street", user.address.street],
        ["Postcode", user.address.zipcode]
    ];

    details.forEach(([label, value]) => {

        const row = document.createElement("div");
        row.className = "detail-row";

        const heading = document.createElement("strong");
        heading.textContent = `${label}: `;

        const content = document.createElement("span");
        content.textContent = value;

        row.append(heading, content);

        userDetails.appendChild(row);

    });

    // Add clickable Google Maps link in details
    const mapRow = document.createElement("div");
    mapRow.className = "detail-row";

    mapRow.appendChild(createMapLink(user));

    userDetails.appendChild(mapRow);

    detailsModal.hidden = false;

}

// Event listeners
searchInput.addEventListener("input", filterUsers);

cityFilter.addEventListener("change", filterUsers);

sortOrder.addEventListener("change", filterUsers);

// Refresh users
document.getElementById("refreshButton")
    .addEventListener("click", fetchUsers);

// Retry after error
document.getElementById("retryButton")
    .addEventListener("click", fetchUsers);

// Clear all filters
document.getElementById("clearButton")
    .addEventListener("click", () => {

        searchInput.value = "";
        cityFilter.value = "all";
        sortOrder.value = "default";

        filterUsers();

    });

// Event delegation for View Details
userContainer.addEventListener("click", event => {

    const button = event.target.closest(
        "button[data-user-id]"
    );

    if (!button) return;

    showUserDetails(button.dataset.userId);

});

// Close popup
document.getElementById("closeDetails")
    .addEventListener("click", () => {

        detailsModal.hidden = true;

    });

// Close by clicking outside
detailsModal.addEventListener("click", event => {

    if (event.target === detailsModal) {
        detailsModal.hidden = true;
    }

});

// Close with Escape key
document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        detailsModal.hidden = true;
    }

});

// Load users when page opens
fetchUsers();
