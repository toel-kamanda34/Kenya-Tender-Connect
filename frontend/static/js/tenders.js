const API_BASE = "http://localhost:5000";
const API_URL = `${API_BASE}/api/tenders`;

document.addEventListener("DOMContentLoaded", () => {
  loadTenders();
});

async function loadTenders(queryParams = "") {
  const container = document.getElementById("tendersContainer");
  container.innerHTML = "<p>Loading...</p>";

  try {
    const res = await fetch(`${API_URL}${queryParams}`);
    const tenders = await res.json();

    if (!tenders.length) {
      container.innerHTML = "<p>No tenders found.</p>";
      return;
    }

    container.innerHTML = tenders
      .map(
        (t) => `
        <div class="tender-card">
            <h3>${t.title}</h3>
            <p><strong>Deadline:</strong> ${t.closing_date || "N/A"}</p>
            <p><strong>Category:</strong> ${t.category || "General"}</p>
            <a href="tender.html?id=${t.id}" class="btn-small">View Details</a>
        </div>
      `
      )
      .join("");
  } catch (err) {
    container.innerHTML = "<p>Error loading tenders.</p>";
    console.error(err);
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

  loadTenders(queryString);
}
