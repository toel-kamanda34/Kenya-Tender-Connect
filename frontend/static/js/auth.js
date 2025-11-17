const API_AUTH = "/api/auth";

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

  try {
    const res = await fetch(`${API_AUTH}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      errorBox.textContent = data.msg || "Login failed";
      return;
    }

    // Save token
    localStorage.setItem("token", data.access_token);
    window.location.href = "dashboard.html";
  } catch (err) {
    errorBox.textContent = "Network error";
  }
}

// REGISTER
async function registerUser() {
  const full_name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;

  const errorBox = document.getElementById("registerError");
  errorBox.textContent = "";

  try {
    const res = await fetch(`${API_AUTH}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      errorBox.textContent = data.msg || "Registration failed";
      return;
    }

    // Auto-login after register (optional)
    alert("Registration successful. Please log in.");
    window.location.href = "login.html";
  } catch (err) {
    errorBox.textContent = "Network error";
  }
}
