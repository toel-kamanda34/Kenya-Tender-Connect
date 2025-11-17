// Load user profile (MVP: mock until backend /me is implemented)
document.addEventListener("DOMContentLoaded", () => {
  loadUserProfile();
  loadSavedTenders();
  loadRecentTenders();

  const logout = document.getElementById("logoutBtn");
  if (logout) {
    logout.addEventListener("click", logoutUser);
  }
});

// MOCK profile loader (replace with /api/auth/me when backend ready)
function loadUserProfile() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  // Replace with actual backend call soon
  document.getElementById("userName").textContent = "Your Account";
  document.getElementById("userEmail").textContent = "Logged in user";
}

// Load saved tenders from localStorage MVP
async function loadSavedTenders() {
  const container = document.getElementById("savedTenders");
  const saved = JSON.parse(localStorage.getItem("savedTenders") || "[]");

  if (!saved.length) {
    container.innerHTML = "<p>You haven’t saved any tenders yet.</p>";
    return;
  }

  let html = "";
  for (const t of saved) {
    html += `
      <div class="dashboard-card">
        <h4>${t.title}</h4>
        <a href="tender.html?id=${t.id}" class="btn-small">View</a>
      </div>
    `;
  }
  container.innerHTML = html;
}

// Load recently viewed tenders (stored locally)
async function loadRecentTenders() {
  const container = document.getElementById("recentTenders");
  const recent = JSON.parse(localStorage.getItem("recentTenders") || "[]");

  if (!recent.length) {
    container.innerHTML = "<p>No recent tenders.</p>";
    return;
  }

  let html = "";
  for (const t of recent) {
    html += `
      <div class="dashboard-card">
        <h4>${t.title}</h4>
        <a href="tender.html?id=${t.id}" class="btn-small">View</a>
      </div>
    `;
  }
  container.innerHTML = html;
}

// Logout
function logoutUser() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}
