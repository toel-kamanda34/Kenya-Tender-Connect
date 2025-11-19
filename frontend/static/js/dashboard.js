const API_BASE = "http://localhost:5000";

// Utility function to get auth headers
function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// Check if user is authenticated
function checkAuth() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (!token || !user) {
    window.location.href = "login.html";
    return null;
  }

  return JSON.parse(user);
}

// Logout function
function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("savedTenders");
  localStorage.removeItem("recentTenders");
  window.location.href = "login.html";
}

// Load user profile from backend
document.addEventListener("DOMContentLoaded", async () => {
  const user = checkAuth();
  if (!user) return;

  await loadUserProfile();
  await loadUserTenders();
  await loadSavedTenders();
  await loadUserApplications();

  const logout = document.getElementById("logoutBtn");
  if (logout) {
    logout.addEventListener("click", logoutUser);
  }
});

// Load user profile from backend API
async function loadUserProfile() {
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: getAuthHeaders(),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Failed to load user profile:", data.error);
      // Fallback to stored user data
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        document.getElementById("userName").textContent =
          user.full_name || "Your Account";
        document.getElementById("userEmail").textContent =
          user.email || "Logged in user";
      }
      return;
    }

    // Update displayed user info
    document.getElementById("userName").textContent = data.user.full_name;
    document.getElementById("userEmail").textContent = data.user.email;

    // Update stored user data
    localStorage.setItem("user", JSON.stringify(data.user));
  } catch (err) {
    console.error("Error loading user profile:", err);
    // Fallback to stored user data
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      document.getElementById("userName").textContent =
        user.full_name || "Your Account";
      document.getElementById("userEmail").textContent =
        user.email || "Logged in user";
    }
  }
}

// Load tenders from backend API
async function loadUserTenders() {
  const container = document.getElementById("recentTenders");

  try {
    const res = await fetch(`${API_BASE}/api/tenders`, {
      headers: getAuthHeaders(),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Failed to load tenders:", data.error);
      container.innerHTML = "<p>Error loading tenders. Please try again.</p>";
      return;
    }

    const tenders = data.tenders || [];

    if (!tenders.length) {
      container.innerHTML = "<p>No active tenders available.</p>";
      return;
    }

    // Display latest 5 tenders
    const recentTenders = tenders.slice(0, 5);
    let html = "";

    for (const tender of recentTenders) {
      const closingDate = new Date(tender.closing_date).toLocaleDateString();

      html += `
        <div class="dashboard-card">
          <h4>${tender.title}</h4>
          <p class="tender-meta">${tender.category} • ${tender.county}</p>
          <p class="tender-meta">Closes: ${closingDate}</p>
          <div class="card-actions">
            <a href="tender-details.html?id=${tender.id}" class="btn-small">View Details</a>
            <button class="btn-small btn-secondary" onclick="saveTender(${tender.id})">Save</button>
          </div>
        </div>
      `;
    }

    container.innerHTML = html;

    // Store in localStorage for offline access
    localStorage.setItem("recentTenders", JSON.stringify(recentTenders));
  } catch (err) {
    console.error("Error loading tenders:", err);
    container.innerHTML =
      "<p>Network error loading tenders. Check if backend is running.</p>";

    // Fallback to localStorage if available
    const savedRecent = JSON.parse(
      localStorage.getItem("recentTenders") || "[]"
    );
    if (savedRecent.length) {
      let html = "";
      for (const t of savedRecent.slice(0, 3)) {
        html += `
          <div class="dashboard-card">
            <h4>${t.title}</h4>
            <a href="tender-details.html?id=${t.id}" class="btn-small">View</a>
          </div>
        `;
      }
      container.innerHTML = html;
    }
  }
}

// Load saved tenders (now using backend applications)
async function loadSavedTenders() {
  const container = document.getElementById("savedTenders");

  try {
    // First try to load user's applications from backend
    const res = await fetch(`${API_BASE}/api/applications`, {
      headers: getAuthHeaders(),
    });

    const data = await res.json();

    if (res.ok) {
      const applications = data.applications || [];

      if (applications.length) {
        let html = "<h3>Your Applications</h3>";

        for (const app of applications.slice(0, 5)) {
          const statusClass =
            app.status === "submitted"
              ? "status-submitted"
              : app.status === "draft"
              ? "status-draft"
              : "status-other";

          html += `
            <div class="dashboard-card">
              <h4>Application #${app.id}</h4>
              <p>Status: <span class="${statusClass}">${app.status}</span></p>
              <p>Submitted: ${
                app.submission_date
                  ? new Date(app.submission_date).toLocaleDateString()
                  : "Draft"
              }</p>
              <a href="application.html?id=${
                app.id
              }" class="btn-small">View Application</a>
            </div>
          `;
        }

        container.innerHTML = html;
        return;
      }
    }

    // Fallback to localStorage saved tenders
    const saved = JSON.parse(localStorage.getItem("savedTenders") || "[]");

    if (!saved.length) {
      container.innerHTML = `
        <div class="dashboard-card">
          <h4>No Saved Tenders</h4>
          <p>You haven't saved any tenders yet. Browse tenders and save ones you're interested in.</p>
          <a href="tenders.html" class="btn-small">Browse Tenders</a>
        </div>
      `;
      return;
    }

    let html = "<h3>Saved Tenders</h3>";
    for (const t of saved.slice(0, 5)) {
      html += `
        <div class="dashboard-card">
          <h4>${t.title}</h4>
          <a href="tender-details.html?id=${t.id}" class="btn-small">View</a>
          <button class="btn-small btn-secondary" onclick="removeSavedTender(${t.id})">Remove</button>
        </div>
      `;
    }
    container.innerHTML = html;
  } catch (err) {
    console.error("Error loading saved tenders:", err);

    // Fallback to localStorage
    const saved = JSON.parse(localStorage.getItem("savedTenders") || "[]");

    if (!saved.length) {
      container.innerHTML = "<p>You haven't saved any tenders yet.</p>";
      return;
    }

    let html = "";
    for (const t of saved.slice(0, 3)) {
      html += `
        <div class="dashboard-card">
          <h4>${t.title}</h4>
          <a href="tender-details.html?id=${t.id}" class="btn-small">View</a>
        </div>
      `;
    }
    container.innerHTML = html;
  }
}

// Load user applications from backend
async function loadUserApplications() {
  const container = document.getElementById("userApplications");
  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/api/applications`, {
      headers: getAuthHeaders(),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Failed to load applications:", data.error);
      return;
    }

    const applications = data.applications || [];

    if (!applications.length) {
      container.innerHTML = `
        <div class="dashboard-card">
          <h4>No Applications Yet</h4>
          <p>You haven't applied for any tenders yet. Browse available tenders to get started.</p>
          <a href="tenders.html" class="btn-small">Browse Tenders</a>
        </div>
      `;
      return;
    }

    let html = "";
    const recentApps = applications.slice(0, 3);

    for (const app of recentApps) {
      const statusClass =
        app.status === "submitted"
          ? "status-submitted"
          : app.status === "draft"
          ? "status-draft"
          : app.status === "awarded"
          ? "status-awarded"
          : "status-other";

      html += `
        <div class="dashboard-card">
          <h4>Application #${app.id}</h4>
          <p>Status: <span class="${statusClass}">${
        app.status.charAt(0).toUpperCase() + app.status.slice(1)
      }</span></p>
          <p>Last updated: ${new Date(app.updated_at).toLocaleDateString()}</p>
          <a href="application.html?id=${
            app.id
          }" class="btn-small">View Details</a>
        </div>
      `;
    }

    container.innerHTML = html;
  } catch (err) {
    console.error("Error loading applications:", err);
    container.innerHTML = "<p>Error loading applications.</p>";
  }
}

// Save tender to localStorage (frontend only for now)
function saveTender(tenderId) {
  const saved = JSON.parse(localStorage.getItem("savedTenders") || "[]");
  const recent = JSON.parse(localStorage.getItem("recentTenders") || "[]");

  // Find the tender in recent tenders
  const tender = recent.find((t) => t.id === tenderId);

  if (tender && !saved.find((t) => t.id === tenderId)) {
    saved.push(tender);
    localStorage.setItem("savedTenders", JSON.stringify(saved));
    alert("Tender saved to your list!");
    loadSavedTenders(); // Refresh the display
  } else {
    alert("Tender already saved or not found.");
  }
}

// Remove saved tender from localStorage
function removeSavedTender(tenderId) {
  const saved = JSON.parse(localStorage.getItem("savedTenders") || "[]");
  const updatedSaved = saved.filter((t) => t.id !== tenderId);

  localStorage.setItem("savedTenders", JSON.stringify(updatedSaved));
  loadSavedTenders(); // Refresh the display
}

// Create new application (for use in tender details page)
async function createApplication(tenderId) {
  try {
    const res = await fetch(`${API_BASE}/api/applications`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ tender_id: tenderId }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Failed to create application");
      return null;
    }

    alert("Application created successfully!");
    return data.application;
  } catch (err) {
    console.error("Error creating application:", err);
    alert("Network error creating application");
    return null;
  }
}
