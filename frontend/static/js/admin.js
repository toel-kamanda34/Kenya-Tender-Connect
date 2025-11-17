const API_TENDERS = "/api/admin/tenders";

// On load
document.addEventListener("DOMContentLoaded", () => {
  verifyAdmin();
  loadAdminTenders();

  const form = document.getElementById("addTenderForm");
  form.addEventListener("submit", addTender);

  document.getElementById("logoutBtn").addEventListener("click", logoutUser);
});

// Ensure admin is logged in
function verifyAdmin() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || role !== "admin") {
    window.location.href = "login.html";
  }
}

// Add tender
async function addTender(e) {
  e.preventDefault();

  const msg = document.getElementById("addTenderMsg");
  msg.textContent = "Saving...";

  const formData = new FormData();
  formData.append("title", document.getElementById("title").value);
  formData.append("description", document.getElementById("description").value);
  formData.append("category", document.getElementById("category").value);
  formData.append("county", document.getElementById("county").value);
  formData.append("deadline", document.getElementById("deadline").value);

  const pdf = document.getElementById("pdf").files[0];
  if (pdf) formData.append("pdf", pdf);

  const res = await fetch(API_TENDERS, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + localStorage.getItem("token"),
    },
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    msg.textContent = data.msg || "Error adding tender";
    return;
  }

  msg.textContent = "Tender added successfully!";
  loadAdminTenders();
  document.getElementById("addTenderForm").reset();
}

// List tenders
async function loadAdminTenders() {
  const container = document.getElementById("adminTenderList");
  container.innerHTML = "Loading...";

  const res = await fetch(API_TENDERS, {
    headers: { Authorization: "Bearer " + localStorage.getItem("token") },
  });

  const list = await res.json();

  if (!list.length) {
    container.innerHTML = "<p>No tenders found.</p>";
    return;
  }

  container.innerHTML = list
    .map(
      (t) => `
      <div class="admin-card">
        <div>
          <h3>${t.title}</h3>
          <p><strong>Deadline:</strong> ${t.deadline || "N/A"}</p>
        </div>

        <div class="admin-actions">
          <button onclick="editTender(${t.id})" class="btn-small">Edit</button>
          <button onclick="deleteTender(${
            t.id
          })" class="btn-small btn-danger">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

// Edit (simple prompt-based MVP)
async function editTender(id) {
  const newTitle = prompt("Enter new tender title:");
  if (!newTitle) return;

  await fetch(`${API_TENDERS}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + localStorage.getItem("token"),
    },
    body: JSON.stringify({ title: newTitle }),
  });

  loadAdminTenders();
}

// Delete tender
async function deleteTender(id) {
  if (!confirm("Delete this tender?")) return;

  await fetch(`${API_TENDERS}/${id}`, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + localStorage.getItem("token") },
  });

  loadAdminTenders();
}

// Logout
function logoutUser() {
  localStorage.clear();
  window.location.href = "login.html";
}
