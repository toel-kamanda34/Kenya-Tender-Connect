const API_URL = "/api/tenders";

// Extract tender ID from URL
const params = new URLSearchParams(window.location.search);
const tenderId = params.get("id");

document.addEventListener("DOMContentLoaded", () => {
  if (!tenderId) {
    alert("Invalid tender ID");
    return;
  }

  loadTenderDetails();
});

// Fetch tender data
async function loadTenderDetails() {
  try {
    const res = await fetch(`${API_URL}/${tenderId}`);
    const tender = await res.json();

    // Populate page
    document.getElementById("tenderTitle").textContent = tender.title;
    document.getElementById("tenderDescription").textContent =
      tender.description || "No description provided.";
    document.getElementById(
      "tenderDeadline"
    ).innerHTML = `<strong>Deadline:</strong> ${tender.closing_date || "N/A"}`;
    document.getElementById("tenderCategory").textContent =
      tender.category || "General";
    document.getElementById("tenderCounty").textContent =
      tender.county || "Not specified";

    // Requirements list
    const reqContainer = document.getElementById("requirementsList");
    if (tender.requirements && tender.requirements.length > 0) {
      reqContainer.innerHTML = tender.requirements
        .map((req) => `<li>${req.name}</li>`)
        .join("");
    } else {
      reqContainer.innerHTML = "<li>No specific requirements listed.</li>";
    }

    // Documents list
    const docContainer = document.getElementById("documentsList");
    if (tender.documents && tender.documents.length > 0) {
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
      window.location.href = `application_wizard.html?tender=${tenderId}`;
    };

    // Save button (MVP: local storage)
    document.getElementById("saveBtn").onclick = () => saveTender(tender);
  } catch (err) {
    console.error("Error loading tender:", err);
    alert("Failed to load tender details.");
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
