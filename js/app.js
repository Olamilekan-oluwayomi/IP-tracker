"use strict";

const BASE_URL = `https://geo.ipify.org/api/v2/country,city?apiKey=${CONFIG.API_KEY}`;

class IPTracker {
  constructor() {
    // DOM references for displaying IP information
    this.ipDisplay = document.getElementById("info-ip");
    this.locationDisplay = document.getElementById("info-location");
    this.timezoneDisplay = document.getElementById("info-timezone");
    this.ispDisplay = document.getElementById("info-isp");

    // Select Form Elements
    this.searchForm = document.getElementById("search-form");
    this.searchInput = document.getElementById("ip-address");

    this.errorMessage = document.getElementById("error-message");

    // map reference
    this.map = null;
    this.marker = null;

    // Initialize the map
    this.initMap();

    // Fetch and display the user's IP information on page load
    this.fetchIPData();

    // clear error messages when user starts typing
    this.searchInput.addEventListener("input", this.clearError.bind(this));

    // Set up form submission handler
    this.searchForm.addEventListener("submit", this.handleSubmit.bind(this));
  }

  //   Initialize the Leaflet map
  initMap() {
    this.map = L.map("map").setView([0, 0], 2); // Default view

    // Add OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    // Create a custom black marker icon to match the design specification
    const customIcon = L.icon({
      iconUrl: "./images/icon-location.svg",
      iconSize: [46, 56],
      iconAnchor: [23, 56],
    });

    // Add marker to the map with your custom icon style
    this.marker = L.marker([0, 0], { icon: customIcon }).addTo(this.map);
  }

  // Fetch IP data from the API and update the UI
  async fetchIPData(query) {
    // Set loading state while fetching data
    this.ipDisplay.textContent = "Loading...";
    this.locationDisplay.textContent = "Loading...";
    this.timezoneDisplay.textContent = "Loading...";
    this.ispDisplay.textContent = "Loading...";

    // Build the URL — if query exists, add it, otherwise just use BASE_URL
    const url = query ? `${BASE_URL}&ipAddress=${query}` : BASE_URL;

    try {
      // 1. Make the request — await means "wait for this to finish"
      const response = await fetch(url);

      // 2. Check if the request succeeded
      if (!response.ok) {
        this.resetCard(); // reset card to default values if the request failed
        this.showError("Could not find that IP. Please try again.");
        return; // stop here if it failed
      }

      // 3. Convert the response to a JavaScript object
      const data = await response.json();

      // 4. Send the data to updateUI
      this.updateUI(data);
    } catch (error) {
      // This catches network errors (no internet etc)
      this.resetCard(); // reset card to default values if the request failed
      this.showError("Something went wrong. Please try again.");
    }
  }

  // Handle form submission
  handleSubmit(event) {
    event.preventDefault(); // Prevent the form from submitting normally
    const query = this.searchInput.value.trim(); // Get the input value and trim whitespace
    if (query) {
      this.fetchIPData(query); // Fetch data for the entered IP or domain
    } else {
      this.showError("Please enter a valid IP address or domain.");
    }
  }

  // Update the map with the new location
  updateUI(data) {
    // Update the IP display
    this.ipDisplay.textContent = data.ip;

    // Update the location display
    this.locationDisplay.textContent = `${data.location.city}, ${data.location.country}`;

    // Update the timezone display
    this.timezoneDisplay.textContent = `UTC ${data.location.timezone}`;

    // Update the ISP display
    this.ispDisplay.textContent = data.isp;

    // Update the map with the new location
    this.marker.setLatLng([data.location.lat, data.location.lng]);
    this.map.setView([data.location.lat, data.location.lng], 13);
  }

  //   show error messages to the user
  showError(message) {
    // Implementation for showing error messages
    this.errorMessage.textContent = message;
    this.errorMessage.classList.add("visible");
  }

  // clear error messages
  clearError() {
    this.errorMessage.textContent = "";
    this.errorMessage.classList.remove("visible");
  }

  // reset card to default values (used when an error occurs)
  resetCard() {
    this.ipDisplay.textContent = "-";
    this.locationDisplay.textContent = "-";
    this.timezoneDisplay.textContent = "-";
    this.ispDisplay.textContent = "-";
  }
}

new IPTracker();
