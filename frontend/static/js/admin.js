const API_BASE = "http://localhost:5000";
const API_TENDERS = `${API_BASE}/api/tenders`;

console.log("🚀 Admin dashboard loading...");

// On load
document.addEventListener("DOMContentLoaded", () => {
  console.log("📄 DOM loaded, initializing admin...");

  if (!verifyAdmin()) return;

  loadAdminTenders();

  const form = document.getElementById("addTenderForm");
  if (form) {
    form.addEventListener("submit", addTender);
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logoutUser);
  }
});

// Ensure admin is logged in
function verifyAdmin() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const user = localStorage.getItem("user");

  console.log("🔐 Auth check:", {
    hasToken: !!token,
    role: role,
    user: user ? JSON.parse(user) : null,
  });

  if (!token || role !== "admin") {
    console.error("❌ Admin access denied - redirecting to login");
    alert("Admin access required. Please log in as admin.");
    window.location.href = "login.html";
    return false;
  }

  console.log("✅ Admin verified");
  return true;
}

// Add tender
async function addTender(e) {
  e.preventDefault();
  console.log("📝 Adding new tender...");

  if (!verifyAdmin()) return;

  const msg = document.getElementById("addTenderMsg");
  msg.textContent = "Saving tender...";
  msg.className = "loading";

  try {
    // Collect all form data
    const tenderData = {
      title: document.getElementById("title").value,
      description: document.getElementById("description").value,
      category: document.getElementById("category").value,
      county: document.getElementById("county").value,
      closing_date: document.getElementById("closing_date").value,
      status: "active", // Default status
      tender_number: document.getElementById("tender_number").value || null,
      procurement_entity:
        document.getElementById("procurement_entity").value || null,
      value: document.getElementById("value").value
        ? parseFloat(document.getElementById("value").value)
        : null,
      requirements: document.getElementById("requirements").value || null,
    };

    console.log("📦 Tender data being sent:", tenderData);

    const res = await fetch(API_TENDERS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      body: JSON.stringify(tenderData),
    });

    console.log("📨 Response status:", res.status);

    const data = await res.json();
    console.log("📨 Response data:", data);

    if (!res.ok) {
      // Show detailed error message from server
      const errorMsg =
        data.error || data.msg || `HTTP error! status: ${res.status}`;
      throw new Error(errorMsg);
    }

    msg.textContent = "✅ Tender added successfully!";
    msg.className = "success";

    // Reload the tender list
    loadAdminTenders();

    // Reset form
    document.getElementById("addTenderForm").reset();
  } catch (err) {
    console.error("❌ Error adding tender:", err);
    msg.textContent = "❌ Error: " + err.message;
    msg.className = "error";
  }
}

// List tenders
async function loadAdminTenders() {
  console.log("📋 Loading admin tenders...");

  if (!verifyAdmin()) return;

  const container = document.getElementById("adminTenderList");
  container.innerHTML = "<div class='loading'>Loading tenders...</div>";

  try {
    console.log("🌐 Fetching from:", API_TENDERS);

    const res = await fetch(API_TENDERS, {
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
        "Content-Type": "application/json",
      },
    });

    console.log("📨 Tenders response status:", res.status);

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();
    console.log("📊 Tenders data received:", data);

    // Handle both response formats
    const tenders = data.tenders || data || [];
    console.log("🎯 Tenders found:", tenders.length);

    if (!tenders.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No Tenders Found</h3>
          <p>No tenders have been created yet. Use the form above to add your first tender.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = tenders
      .map(
        (t) => `
        <div class="admin-card">
          <div class="admin-card-content">
            <h3>${escapeHtml(t.title)}</h3>
            <p><strong>Description:</strong> ${truncateText(
              escapeHtml(t.description || "No description"),
              100
            )}</p>
            <p><strong>Category:</strong> ${escapeHtml(
              t.category || "General"
            )}</p>
            <p><strong>County:</strong> ${escapeHtml(
              t.county || "Not specified"
            )}</p>
            <p><strong>Deadline:</strong> ${
              formatDate(t.closing_date) || "N/A"
            }</p>
            <p><strong>Status:</strong> <span class="status-${
              t.status || "active"
            }">${escapeHtml(t.status || "active")}</span></p>
            ${
              t.tender_number
                ? `<p><strong>Tender No:</strong> ${escapeHtml(
                    t.tender_number
                  )}</p>`
                : ""
            }
            ${
              t.value
                ? `<p><strong>Value:</strong> KES ${Number(
                    t.value
                  ).toLocaleString()}</p>`
                : ""
            }
            ${
              t.requirements
                ? `<p><strong>Requirements:</strong> ${truncateText(
                    escapeHtml(t.requirements),
                    150
                  )}</p>`
                : ""
            }
          </div>
          <div class="admin-actions">
            <button onclick="editTender(${
              t.id
            })" class="btn-small">Edit</button>
            <button onclick="deleteTender(${
              t.id
            })" class="btn-small btn-danger">Delete</button>
          </div>
        </div>
      `
      )
      .join("");

    console.log("✅ Admin tenders loaded successfully");
  } catch (err) {
    console.error("❌ Error loading tenders:", err);
    container.innerHTML = `
      <div class="error-state">
        <h3>Error Loading Tenders</h3>
        <p>${err.message}</p>
        <p>Make sure your Flask backend is running on port 5000.</p>
        <button onclick="loadAdminTenders()" class="btn-small">Try Again</button>
      </div>
    `;
  }
}

// Edit tender - improved version
// async function editTender(id) {
//   if (!verifyAdmin()) return;

//   try {
//     // First get the current tender details
//     const res = await fetch(`${API_TENDERS}/${id}`);
//     const data = await res.json();
//     const tender = data.tender || data;

//     if (!res.ok) {
//       alert("Error loading tender details");
//       return;
//     }

//     // Show a form with current values instead of just title
//     const newTitle = prompt("Enter new tender title:", tender.title);
//     if (!newTitle) return;

//     const updateData = {
//       title: newTitle,
//       // You can add more fields here as needed
//     };

//     const updateRes = await fetch(`${API_TENDERS}/${id}`, {
//       method: "PUT",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: "Bearer " + localStorage.getItem("token"),
//       },
//       body: JSON.stringify(updateData),
//     });

//     const updateResult = await updateRes.json();

//     if (!updateRes.ok) {
//       alert("Error: " + (updateResult.error || "Failed to update tender"));
//       return;
//     }

//     alert("✅ Tender updated successfully!");
//     loadAdminTenders();
//   } catch (err) {
//     console.error("❌ Error editing tender:", err);
//     alert("Error updating tender: " + err.message);
//   }
// }

function formatDate(dateString) {
  if (!dateString) return "";
  return dateString.split("T")[0]; // Converts "2025-12-07T11:25:33" → "2025-12-07"
}

async function editTender(id) {
  if (!verifyAdmin()) return;

  try {
    const res = await fetch(`${API_TENDERS}/${id}`);
    const data = await res.json();
    const tender = data.tender || data;

    // Fill form fields
    document.getElementById("edit_id").value = tender.id;
    document.getElementById("edit_title").value = tender.title || "";
    document.getElementById("edit_description").value =
      tender.description || "";
    document.getElementById("edit_category").value = tender.category || "";
    document.getElementById("edit_county").value = tender.county || "";
    document.getElementById("edit_tender_number").value =
      tender.tender_number || "";
    document.getElementById("edit_procurement_entity").value =
      tender.procurement_entity || "";
    document.getElementById("edit_value").value = tender.value || "";

    // FIX DATE FORMAT
    document.getElementById("edit_closing_date").value = formatDate(
      tender.closing_date
    );

    document.getElementById("edit_requirements").value =
      tender.requirements || "";

    // OPEN sliding panel
    document.getElementById("editPanel").classList.add("active");
  } catch (error) {
    console.error("❌ Error loading tender: ", error);
    alert("Failed to load tender details.");
  }
}
document
  .getElementById("editTenderForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("edit_id").value;

    const updateData = {
      title: document.getElementById("edit_title").value,
      description: document.getElementById("edit_description").value,
      category: document.getElementById("edit_category").value,
      county: document.getElementById("edit_county").value,
      tender_number: document.getElementById("edit_tender_number").value,
      procurement_entity: document.getElementById("edit_procurement_entity")
        .value,
      value: document.getElementById("edit_value").value
        ? parseFloat(document.getElementById("edit_value").value)
        : null,
      closing_date: document.getElementById("edit_closing_date").value,
      requirements: document.getElementById("edit_requirements").value,
    };

    try {
      const res = await fetch(`${API_TENDERS}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify(updateData),
      });

      const result = await res.json();

      if (!res.ok) {
        alert("❌ Error: " + (result.error || "Failed to update tender"));
        return;
      }

      alert("✅ Tender updated successfully!");

      // CLOSE sliding panel
      document.getElementById("editPanel").classList.remove("active");

      loadAdminTenders();
    } catch (err) {
      console.error("❌ Error updating tender:", err);
      alert("Error updating tender: " + err.message);
    }
  });
document.getElementById("closePanel").addEventListener("click", () => {
  document.getElementById("editPanel").classList.remove("active");
});

// Delete tender
async function deleteTender(id) {
  if (!verifyAdmin()) return;

  if (
    !confirm(
      "Are you sure you want to delete this tender? This action cannot be undone."
    )
  ) {
    return;
  }

  try {
    const res = await fetch(`${API_TENDERS}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    });

    const data = await res.json();

    if (!res.ok) {
      alert("Error: " + (data.error || "Failed to delete tender"));
      return;
    }

    alert("✅ Tender deleted successfully!");
    loadAdminTenders();
  } catch (err) {
    console.error("❌ Error deleting tender:", err);
    alert("Error deleting tender: " + err.message);
  }
}

// Logout
function logoutUser() {
  console.log("👋 Admin logging out...");
  localStorage.clear();
  window.location.href = "login.html";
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

function truncateText(text, maxLength) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + "...";
}

// Make functions globally available
window.editTender = editTender;
window.deleteTender = deleteTender;
window.logoutUser = logoutUser;
