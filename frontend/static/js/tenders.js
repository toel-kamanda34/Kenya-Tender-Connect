const API_BASE = "http://localhost:5000";
const API_URL = `${API_BASE}/api/tenders`;

document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 DOM Content Loaded - tenders.js");
  console.log("📁 Current page URL:", window.location.href);
  console.log("🔗 API_URL:", API_URL);
  loadTenders();
});

async function loadTenders(queryParams = "") {
  const container = document.getElementById("tendersContainer");
  console.log("🎯 Loading tenders, container:", container);

  container.innerHTML = "<p>Loading tenders...</p>";

  try {
    const fetchURL = `${API_URL}${queryParams}`;
    console.log("📡 Fetching from:", fetchURL);

    const response = await fetch(fetchURL);
    console.log("📨 Response status:", response.status);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("✅ API Response data:", data);

    // 🔥 FIX: Extract tenders from the nested structure
    const tenders = data.tenders || data || [];
    console.log("📊 Tenders found:", tenders.length);
    console.log("📋 Tenders array:", tenders);

    if (!tenders.length) {
      console.log("❌ No tenders found");
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <h3>No Tenders Available</h3>
          <p>There are currently no active tenders. Please check back later.</p>
          <a href="/" class="btn-small">Return Home</a>
        </div>
      `;
      return;
    }

    console.log("🎨 Rendering tender cards...");
    container.innerHTML = tenders
      .map((tender) => {
        const linkHref = `/tender-details?id=${tender.id}`;
        console.log(`🔗 Generating link for tender ${tender.id}:`, linkHref);
        return `
          <div class="tender-card">
            <h3>${escapeHtml(tender.title)}</h3>
            <p><strong>Deadline:</strong> ${
              formatDate(tender.closing_date) || "N/A"
            }</p>
            <p><strong>Category:</strong> ${escapeHtml(
              tender.category || "General"
            )}</p>
            <p><strong>County:</strong> ${escapeHtml(
              tender.county || "Multiple"
            )}</p>
            ${
              tender.description
                ? `<p>${truncateText(escapeHtml(tender.description), 100)}</p>`
                : ""
            }
            <a
      href="tender-details.html?id=${tender.id}"
      class="btn-small"
    >
      View Details
    </a>;
          </div>
        `;
      })
      .join("");

    console.log("✅ Tenders rendered successfully");
  } catch (err) {
    console.error("Error loading tenders:", err);
    container.innerHTML = `
      <div class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Error Loading Tenders</h3>
        <p>${err.message}</p>
        <button onclick="loadTenders()" class="btn-small">Try Again</button>
      </div>
    `;
  }
}

function applyFilters() {
  const search = document.getElementById("searchInput").value.trim();
  const category = document.getElementById("filterCategory").value;
  const county = document.getElementById("filterCounty").value;
  const deadline = document.getElementById("filterDeadline").value;

  let params = [];

  if (search) params.push(`q=${encodeURIComponent(search)}`);
  if (category) params.push(`category=${encodeURIComponent(category)}`);
  if (county) params.push(`county=${encodeURIComponent(county)}`);
  if (deadline) params.push(`deadline=${encodeURIComponent(deadline)}`);

  const queryString = params.length ? "?" + params.join("&") : "";
  console.log("Applying filters:", queryString);

  loadTenders(queryString);
}

// Utility functions
function escapeHtml(unsafe) {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDate(dateString) {
  if (!dateString) return null;
  try {
    return new Date(dateString).toLocaleDateString("en-KE");
  } catch {
    return "Invalid Date";
  }
}

function truncateText(text, maxLength) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + "...";
}

// Make functions globally available for onclick handlers
window.loadTenders = loadTenders;
window.applyFilters = applyFilters;
