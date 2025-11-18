const API_BASE = "http://localhost:5000";
const API_AUTH = `${API_BASE}/api/auth`;

// LOGIN
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await loginUser();
    });
  }

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await registerUser();
    });
  }
});

async function loginUser() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const errorBox = document.getElementById("loginError");
  errorBox.textContent = "";

  // Show loading state
  const submitBtn = document.querySelector("#loginForm button[type='submit']");
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Logging in...";
  submitBtn.disabled = true;

  try {
    const res = await fetch(`${API_AUTH}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      errorBox.textContent = data.error || data.msg || "Login failed";
      return;
    }

    // Save token and user data
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));

    // Show success message
    errorBox.style.color = "green";
    errorBox.textContent = "Login successful! Redirecting...";

    // Redirect to dashboard after short delay
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  } catch (err) {
    console.error("Login error:", err);
    errorBox.textContent =
      "Network error - make sure backend is running on port 5000";
  } finally {
    // Reset button state
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

// REGISTER
async function registerUser() {
  const full_name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;
  const phone =
    document.getElementById("regPhone")?.value.trim() || "+254700000000"; // Add phone field or use default

  const errorBox = document.getElementById("registerError");
  errorBox.textContent = "";

  // Show loading state
  const submitBtn = document.querySelector(
    "#registerForm button[type='submit']"
  );
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Creating Account...";
  submitBtn.disabled = true;

  try {
    const res = await fetch(`${API_AUTH}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name,
        email,
        password,
        phone,
        role: "youth", // Default role for new users
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      errorBox.textContent = data.error || data.msg || "Registration failed";
      return;
    }

    // Show success message
    errorBox.style.color = "green";
    errorBox.textContent = "Registration successful! Redirecting to login...";

    // Redirect to login after short delay
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  } catch (err) {
    console.error("Registration error:", err);
    errorBox.textContent =
      "Network error - make sure backend is running on port 5000";
  } finally {
    // Reset button state
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

// Utility function to get auth headers for authenticated requests
function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// Check if user is logged in (for other pages)
function checkAuth() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (!token || !user) {
    // Redirect to login if not authenticated
    if (
      !window.location.href.includes("login.html") &&
      !window.location.href.includes("register.html")
    ) {
      window.location.href = "login.html";
    }
    return null;
  }

  return JSON.parse(user);
}

// Logout function
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
}
