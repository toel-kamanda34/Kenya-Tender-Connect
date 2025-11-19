# Kenya Tender Connect - Frontend

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)


Frontend application for the **Kenya Tender Connect** platform, providing a user-friendly interface to access, view, and apply for tenders.

---

## Features

* 🏠 Responsive landing page & navigation
* 📋 Tender listing with search & filter functionality
* ✍️ Tender application submission form
* 🔐 Admin panel for tender management (requires login)
* 📄 PDF document uploads for tenders
* 🌐 REST API integration with backend

---

## Tech Stack

* **Frontend:** HTML5, CSS3, JavaScript (ES6+)
* **Styling:** Custom CSS, responsive design
* **JavaScript:** Fetch API for backend integration
* **Authentication:** JWT token stored in localStorage

---

## Quick Start

### Prerequisites

* Modern web browser (Chrome, Firefox, Edge)
* Backend API running (Flask + MySQL)

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/toel-kamanda34/kenya-tender-connect-frontend.git
cd kenya-tender-connect-frontend
```

2. **Open in browser**

* You can open `index.html` directly in your browser, or use a simple server:

```bash
# Python 3
python -m http.server 3000
# Then open http://localhost:3000 in your browser
```

3. **Connect to Backend**

* Ensure the backend API is running at `http://localhost:5000` (or update `API_BASE` in `admin.js` and other JS files accordingly).

---

## Folder Structure

```
frontend/
│
├── index.html            # Home page
├── login.html            # Login page
├── admin.html            # Admin dashboard
├── css/
│   └── style.css         # Main stylesheet
├── js/
│   ├── main.js           # Frontend logic
│   └── admin.js          # Admin panel logic
└── assets/
    └── images, icons     # Static media
```

---

## Development

* Use **Live Server** extension in VSCode or any HTTP server to preview changes.
* Edit JS/CSS/HTML as needed; changes auto-refresh in the browser.

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to your branch
5. Create a Pull Request

---

## Support

* Email: [toelokemwa@gmail.com](mailto:toelokemwa@gmail.com)
* Or create an issue in the repository
