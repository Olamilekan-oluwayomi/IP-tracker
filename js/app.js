/**
 * @fileoverview IP Tracker page controller.
 *
 * Renders a Leaflet map and an info card showing the IP address, location,
 * timezone, and ISP for either the visitor's own IP (on load) or any IP /
 * domain entered in the search form.
 *
 * Data flow:
 *   1. Page loads → fetchIPData() with no argument → GET /api/lookup
 *   2. User submits form → handleSubmit() → fetchIPData(query) → GET /api/lookup?ip=<query>
 *   3. Successful response → updateUI() updates the card and re-centres the map
 *   4. Failed response / network error → resetCard() + showError()
 *
 * Dependencies:
 *   - Leaflet (L) — loaded as a global via CDN; must be present before this script runs.
 *   - /api/lookup  — server-side proxy to the IP geolocation API. Accepts an optional
 *                    `?ip=` query param; omitting it returns data for the requester's IP.
 *
 * @module ip-tracker
 */

"use strict";

/**
 * Server-side proxy endpoint for IP geolocation lookups.
 * Keeping the real API key on the server prevents it from being exposed in
 * client-side code.
 * @constant {string}
 */
const BASE_URL = `/api/lookup`;

/**
 * Controls all behaviour on the IP Tracker page: map initialisation,
 * data fetching, UI updates, and error handling.
 *
 * Instantiated once at the bottom of this file. All DOM interaction and
 * Leaflet map state live on this instance.
 */
class IPTracker {
  /**
   * Wires up DOM references, initialises the map, fetches the visitor's
   * own IP data, and attaches event listeners.
   *
   * Expects the following elements to exist in the DOM:
   *   - `#info-ip`, `#info-location`, `#info-timezone`, `#info-isp` — info card fields
   *   - `#search-form`    — the IP/domain search form
   *   - `#ip-address`     — the text input inside the form
   *   - `#error-message`  — the element that displays validation / fetch errors
   *   - `#map`            — the container Leaflet will mount into
   */
  constructor() {
    // ── Info card display fields ────────────────────────────────────────
    /** @type {HTMLElement} Displays the resolved IP address. */
    this.ipDisplay = document.getElementById("info-ip");

    /** @type {HTMLElement} Displays "City, Country". */
    this.locationDisplay = document.getElementById("info-location");

    /** @type {HTMLElement} Displays "UTC ±HH:MM". */
    this.timezoneDisplay = document.getElementById("info-timezone");

    /** @type {HTMLElement} Displays the ISP name. */
    this.ispDisplay = document.getElementById("info-isp");

    // ── Form elements ───────────────────────────────────────────────────
    /** @type {HTMLFormElement} The search form element. */
    this.searchForm = document.getElementById("search-form");

    /** @type {HTMLInputElement} The IP address / domain text input. */
    this.searchInput = document.getElementById("ip-address");

    /** @type {HTMLElement} Inline error message element; toggled via the "visible" class. */
    this.errorMessage = document.getElementById("error-message");

    // ── Leaflet instances ───────────────────────────────────────────────
    /**
     * The Leaflet map instance. Set by initMap(); null before that runs.
     * @type {L.Map | null}
     */
    this.map = null;

    /**
     * The Leaflet marker pinned to the looked-up location.
     * @type {L.Marker | null}
     */
    this.marker = null;

    // ── Initialisation ──────────────────────────────────────────────────
    this.initMap();

    // No argument → endpoint returns data for the visitor's own IP.
    this.fetchIPData();

    // Clear any stale error as soon as the user starts correcting their input.
    this.searchInput.addEventListener("input", this.clearError.bind(this));

    this.searchForm.addEventListener("submit", this.handleSubmit.bind(this));
  }

  /* ================================================================
     MAP
     ================================================================ */

  /**
   * Mounts a Leaflet map into `#map`, adds an OpenStreetMap tile layer,
   * and places a custom marker at [0, 0] as a placeholder until the
   * first IP lookup completes.
   *
   * The marker and map reference are stored on the instance so
   * `updateUI` can reposition them without re-initialising Leaflet.
   */
  initMap() {
    // Zoom level 2 gives a full world view before we know the user's location.
    this.map = L.map("map").setView([0, 0], 2);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    // Custom SVG pin sized to the design spec (46 × 56 px).
    // iconAnchor [23, 56] pins the bottom-centre of the image to the coordinate
    // so the tip of the pin sits exactly on the location, not the image corner.
    const customIcon = L.icon({
      iconUrl: "./images/icon-location.svg",
      iconSize: [46, 56],
      iconAnchor: [23, 56],
    });

    this.marker = L.marker([0, 0], { icon: customIcon }).addTo(this.map);
  }

  /* ================================================================
     DATA FETCHING
     ================================================================ */

  /**
   * Fetches geolocation data for the given IP or domain and updates the UI.
   *
   * Called in two scenarios:
   *   - On page load with no argument → looks up the visitor's own IP.
   *   - After form submission with a query string → looks up the entered value.
   *
   * Shows a "Loading…" state in all card fields while the request is in
   * flight so the user knows something is happening.
   *
   * @async
   * @param {string} [query] - An IPv4/IPv6 address or domain name to look up.
   *   Omit to look up the current visitor's IP.
   * @returns {Promise<void>}
   */
  async fetchIPData(query) {
    // Show loading state immediately so the card doesn't appear stale.
    this.ipDisplay.textContent = "Loading...";
    this.locationDisplay.textContent = "Loading...";
    this.timezoneDisplay.textContent = "Loading...";
    this.ispDisplay.textContent = "Loading...";

    // Append the query param only when a specific IP/domain was requested.
    const url = query ? `${BASE_URL}?ip=${query}` : BASE_URL;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        // A non-2xx status means the lookup failed (unknown IP, bad input, etc.).
        // Reset the card so stale data from a previous lookup isn't left visible.
        this.resetCard();
        this.showError("Could not find that IP. Please try again.");
        return;
      }

      const data = await response.json();
      this.updateUI(data);
    } catch (error) {
      // fetch() only throws on genuine network failures (offline, DNS, etc.),
      // not on non-2xx responses — those are handled by the !response.ok branch above.
      this.resetCard();
      this.showError("Something went wrong. Please try again.");
    }
  }

  /* ================================================================
     EVENT HANDLERS
     ================================================================ */

  /**
   * Handles search form submission.
   *
   * Prevents the default browser navigation, validates that the input
   * is not empty, and delegates to `fetchIPData`.
   *
   * @param {SubmitEvent} event - The form submit event.
   */
  handleSubmit(event) {
    event.preventDefault();
    const query = this.searchInput.value.trim();

    if (query) {
      this.fetchIPData(query);
    } else {
      this.showError("Please enter a valid IP address or domain.");
    }
  }

  /* ================================================================
     UI UPDATES
     ================================================================ */

  /**
   * Populates the info card and re-centres the map with data from a
   * successful API response.
   *
   * Expected shape of `data` (mirrors the /api/lookup response):
   * ```json
   * {
   *   "ip": "192.168.1.1",
   *   "isp": "Example ISP",
   *   "location": {
   *     "city": "Lagos",
   *     "country": "NG",
   *     "timezone": "+01:00",
   *     "lat": 6.5244,
   *     "lng": 3.3792
   *   }
   * }
   * ```
   *
   * @param {Object} data - Parsed JSON response from /api/lookup.
   * @param {string} data.ip - The resolved IP address.
   * @param {string} data.isp - The Internet Service Provider name.
   * @param {Object} data.location - Geographic data for the IP.
   * @param {string} data.location.city - City name.
   * @param {string} data.location.country - ISO 3166-1 alpha-2 country code.
   * @param {string} data.location.timezone - UTC offset string, e.g. `"+01:00"`.
   * @param {number} data.location.lat - Latitude.
   * @param {number} data.location.lng - Longitude.
   */
  updateUI(data) {
    this.ipDisplay.textContent = data.ip;
    this.locationDisplay.textContent = `${data.location.city}, ${data.location.country}`;
    this.timezoneDisplay.textContent = `UTC ${data.location.timezone}`;
    this.ispDisplay.textContent = data.isp;

    // Move the marker and zoom the map to the resolved coordinates.
    // Zoom level 13 gives a neighbourhood-level view, appropriate for
    // city-level IP geolocation accuracy.
    this.marker.setLatLng([data.location.lat, data.location.lng]);
    this.map.setView([data.location.lat, data.location.lng], 13);
  }

  /**
   * Displays an error message below the search input.
   * The message is shown by adding the "visible" class, which should be
   * styled in CSS (e.g. `display: block` or `opacity: 1`).
   *
   * @param {string} message - The human-readable error text to display.
   */
  showError(message) {
    this.errorMessage.textContent = message;
    this.errorMessage.classList.add("visible");
  }

  /**
   * Clears any visible error message and removes the "visible" class.
   * Called on every `input` event so the error dismisses as soon as
   * the user starts correcting their input.
   */
  clearError() {
    this.errorMessage.textContent = "";
    this.errorMessage.classList.remove("visible");
  }

  /**
   * Resets all four info card fields to a dash placeholder.
   *
   * Called before showing an error so the card never displays stale
   * data from a previous successful lookup alongside a new error state.
   */
  resetCard() {
    this.ipDisplay.textContent = "-";
    this.locationDisplay.textContent = "-";
    this.timezoneDisplay.textContent = "-";
    this.ispDisplay.textContent = "-";
  }
}

// Single instantiation — the constructor handles all setup and event binding.
new IPTracker();
