const API_BASE = "http://localhost:5000";
const API_URL = `${API_BASE}/api/tenders`;

// Extract tender ID from URL
const params = new URLSearchParams(window.location.search);
const tenderId = params.get("id");

console.log("🚀 tender-details.js loaded");
console.log("📍 Current URL:", window.location.href);
console.log("🔍 URL Search Params:", window.location.search);
console.log("🎯 Extracted tenderId:", tenderId);

document.addEventListener("DOMContentLoaded", () => {
  console.log("📄 DOM Content Loaded - tender-details.js");

  if (!tenderId) {
    console.error("❌ Invalid tender ID - tenderId is null or undefined");
    alert("Invalid tender ID");
    return;
  }

  console.log("✅ Valid tender ID found, loading details...");
  loadTenderDetails();
});

// Fetch tender data
async function loadTenderDetails() {
  console.log("📡 Starting to load tender details for ID:", tenderId);

  try {
    const fetchURL = `${API_URL}/${tenderId}`;
    console.log("🌐 Fetching from:", fetchURL);

    const response = await fetch(fetchURL);
    console.log("📨 Response status:", response.status);

    if (!response.ok) {
      console.error("❌ HTTP error:", response.status, response.statusText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("✅ API Response data:", data);

    // Extract tender from the nested structure
    const tender = data.tender || data;
    console.log("🎯 Tender object:", tender);

    if (!tender) {
      throw new Error("Tender not found in response");
    }

    console.log("🎨 Populating page with tender data...");

    // Populate page
    document.getElementById("tenderTitle").textContent = tender.title;
    document.getElementById("tenderDescription").textContent =
      tender.description || "No description provided.";
    document.getElementById(
      "tenderDeadline"
    ).innerHTML = `<strong>Deadline:</strong> ${
      formatDate(tender.closing_date) || "N/A"
    }`;
    document.getElementById("tenderCategory").textContent =
      tender.category || "General";
    document.getElementById("tenderCounty").textContent =
      tender.county || "Not specified";

    // 🔥 FIX: Handle requirements (could be string or array)
    const reqContainer = document.getElementById("requirementsList");
    let requirements = [];

    if (tender.requirements) {
      if (Array.isArray(tender.requirements)) {
        // If it's already an array
        requirements = tender.requirements;
      } else if (typeof tender.requirements === "string") {
        // If it's a string, split by commas or other delimiters
        requirements = tender.requirements
          .split(/[,•\-]\s*/)
          .filter((req) => req.trim());
      }
    }

    console.log("📋 Processed requirements:", requirements);

    if (requirements.length > 0) {
      reqContainer.innerHTML = requirements
        .map((req) => `<li>${req.trim()}</li>`)
        .join("");
    } else {
      reqContainer.innerHTML = "<li>No specific requirements listed.</li>";
    }

    // Documents list
    const docContainer = document.getElementById("documentsList");
    if (
      tender.documents &&
      Array.isArray(tender.documents) &&
      tender.documents.length > 0
    ) {
      docContainer.innerHTML = tender.documents
        .map(
          (d) =>
            `<a href="${d.url}" target="_blank" class="btn-small">${d.filename}</a>`
        )
        .join("<br>");
    } else {
      docContainer.innerHTML = "<p>No documents attached.</p>";
    }

    // Apply button
    document.getElementById("applyBtn").onclick = () => {
      alert("Apply functionality coming soon!");
      // window.location.href = `application_wizard.html?tender=${tenderId}`;
    };

    // Save button (MVP: local storage)
    document.getElementById("saveBtn").onclick = () => saveTender(tender);

    console.log("✅ Page populated successfully");
  } catch (err) {
    console.error("❌ Error loading tender:", err);
    console.error("🔍 Error details:", {
      message: err.message,
      stack: err.stack,
      tenderId: tenderId,
    });
    alert("Failed to load tender details. Check console for details.");
  }
}

// 🔥 ADD THIS DATE FORMATTING FUNCTION
function formatDate(dateString) {
  if (!dateString) return null;
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-KE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "Invalid Date";
  }
}

function saveTender(tender) {
  let saved = JSON.parse(localStorage.getItem("savedTenders") || "[]");

  if (!saved.find((t) => t.id === tender.id)) {
    saved.push({ id: tender.id, title: tender.title });
    localStorage.setItem("savedTenders", JSON.stringify(saved));
    alert("Tender saved!");
  } else {
    alert("Tender already saved.");
  }
}
