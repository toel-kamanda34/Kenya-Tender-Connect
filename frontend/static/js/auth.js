const API_BASE = "http://localhost:5000";
const API_AUTH = `${API_BASE}/api/auth`;

// Initialize when DOM loads
document.addEventListener("DOMContentLoaded", () => {
  initializeAuth();
});

function initializeAuth() {
  // Login form handler
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await loginUser();
    });
  }

  // Register form handler
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await registerUser();
    });
  }

  // Check if user is already logged in (redirect if needed)
  checkExistingAuth();
}

// Check if user is already authenticated and redirect
function checkExistingAuth() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const currentPage = window.location.pathname;

  // Don't redirect if we're already on login/register pages
  if (
    currentPage.includes("login.html") ||
    currentPage.includes("register.html")
  ) {
    return;
  }

  if (token && role) {
    // Redirect based on role
    if (role === "admin") {
      if (
        !currentPage.includes("admin.html") &&
        !currentPage.includes("admin.html")
      ) {
        window.location.href = "admin.html";
      }
    } else {
      if (!currentPage.includes("dashboard.html")) {
        window.location.href = "dashboard.html";
      }
    }
  } else if (
    !currentPage.includes("login.html") &&
    !currentPage.includes("register.html") &&
    !currentPage.includes("index.html")
  ) {
    // Redirect to login if not authenticated and not on public pages
    window.location.href = "login.html";
  }
}

// LOGIN FUNCTION
async function loginUser() {
  const email =
    document.getElementById("loginEmail")?.value.trim() ||
    document.getElementById("email")?.value.trim();
  const password =
    document.getElementById("loginPassword")?.value ||
    document.getElementById("password")?.value;

  const errorBox =
    document.getElementById("loginError") ||
    document.getElementById("loginMessage");

  if (!email || !password) {
    showMessage(errorBox, "Please fill in all fields", "error");
    return;
  }

  // Show loading state
  const submitBtn =
    document.querySelector("#loginForm button[type='submit']") ||
    document.querySelector("form button[type='submit']");
  const originalText = submitBtn?.textContent || "Login";

  if (submitBtn) {
    submitBtn.textContent = "Logging in...";
    submitBtn.disabled = true;
  }

  showMessage(errorBox, "Logging in...", "loading");

  try {
    const res = await fetch(`${API_AUTH}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    console.log("📨 Login response:", data);

    if (!res.ok) {
      throw new Error(data.error || data.msg || "Login failed");
    }

    // Store user data
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("role", data.user.role);

    showMessage(
      errorBox,
      `✅ ${data.message || "Login successful!"}`,
      "success"
    );

    // Redirect based on role after short delay
    setTimeout(() => {
      if (data.user.role === "admin") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "dashboard.html";
      }
    }, 1500);
  } catch (err) {
    console.error("❌ Login error:", err);
    showMessage(errorBox, `❌ ${err.message}`, "error");
  } finally {
    // Reset button state
    if (submitBtn) {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  }
}

// REGISTER FUNCTION
async function registerUser() {
  const full_name =
    document.getElementById("regName")?.value.trim() ||
    document.getElementById("name")?.value.trim();
  const email =
    document.getElementById("regEmail")?.value.trim() ||
    document.getElementById("email")?.value.trim();
  const password =
    document.getElementById("regPassword")?.value ||
    document.getElementById("password")?.value;
  const phone =
    document.getElementById("regPhone")?.value.trim() ||
    document.getElementById("phone")?.value.trim() ||
    "+254700000000";

  const errorBox =
    document.getElementById("registerError") ||
    document.getElementById("registerMessage");

  if (!full_name || !email || !password) {
    showMessage(errorBox, "Please fill in all required fields", "error");
    return;
  }

  // Show loading state
  const submitBtn =
    document.querySelector("#registerForm button[type='submit']") ||
    document.querySelector("form button[type='submit']");
  const originalText = submitBtn?.textContent || "Register";

  if (submitBtn) {
    submitBtn.textContent = "Creating Account...";
    submitBtn.disabled = true;
  }

  showMessage(errorBox, "Creating your account...", "loading");

  try {
    const res = await fetch(`${API_AUTH}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name,
        email,
        password,
        phone,
        role: "youth", // Default role for new registrations
      }),
    });

    const data = await res.json();
    console.log("📨 Registration response:", data);

    if (!res.ok) {
      throw new Error(data.error || data.msg || "Registration failed");
    }

    showMessage(
      errorBox,
      "✅ Registration successful! Redirecting to login...",
      "success"
    );

    // Redirect to login after short delay
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  } catch (err) {
    console.error("❌ Registration error:", err);
    showMessage(errorBox, `❌ ${err.message}`, "error");
  } finally {
    // Reset button state
    if (submitBtn) {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  }
}

// UTILITY FUNCTIONS

// Show message with styling
function showMessage(element, message, type) {
  if (!element) return;

  element.textContent = message;
  element.className = `message ${type}`;

  // Auto-hide success messages after delay
  if (type === "success") {
    setTimeout(() => {
      element.textContent = "";
      element.className = "message";
    }, 5000);
  }
}

// Demo login function for testing
function demoLogin(role) {
  let email, password;

  if (role === "admin") {
    email = "admin@tenderconnect.com";
    password = "admin123";
  } else {
    email = "toelokemwa@gmail.com";
    password = "toel123";
  }

  // Try different possible email field IDs
  const emailField =
    document.getElementById("loginEmail") || document.getElementById("email");
  const passwordField =
    document.getElementById("loginPassword") ||
    document.getElementById("password");

  if (emailField) emailField.value = email;
  if (passwordField) passwordField.value = password;

  console.log(`🔐 Demo ${role} credentials filled`);

  // Show confirmation message
  const messageDiv =
    document.getElementById("loginError") ||
    document.getElementById("loginMessage");
  if (messageDiv) {
    showMessage(
      messageDiv,
      `Demo ${role} credentials filled! Click Login to continue.`,
      "success"
    );
  }
}

// Get auth headers for authenticated requests
function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// Check if user is logged in (for page protection)
function checkAuth() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (!token || !user) {
    // Redirect to login if not authenticated (except public pages)
    const currentPage = window.location.pathname;
    if (
      !currentPage.includes("login.html") &&
      !currentPage.includes("register.html") &&
      !currentPage.includes("index.html")
    ) {
      window.location.href = "login.html";
    }
    return null;
  }

  return JSON.parse(user);
}

// Check if user is admin
function isAdmin() {
  const user = checkAuth();
  return user && user.role === "admin";
}

// Logout function
function logout() {
  console.log("👋 Logging out...");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  localStorage.removeItem("savedTenders");
  localStorage.removeItem("recentTenders");
  window.location.href = "login.html";
}

// Get current user info
function getCurrentUser() {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
}

// Make functions globally available
window.loginUser = loginUser;
window.registerUser = registerUser;
window.demoLogin = demoLogin;
window.logout = logout;
window.checkAuth = checkAuth;
window.isAdmin = isAdmin;
window.getCurrentUser = getCurrentUser;
