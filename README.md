# Society Maintenance Tracker

A modern, responsive full-stack web application designed for housing societies to streamline maintenance complaints and notice board broadcasts. 

Built as a lightweight prototype with **React (Vite) + TypeScript + Tailwind CSS** on the frontend, and **Node.js + Express.js** on the backend. Data is persisted locally in JSON files (no external database required).

---

## Technical Stack & Features

- **Frontend**: React, TypeScript, Tailwind CSS, Lucide Icons, React Router DOM.
- **Backend**: Node.js, Express, Multer (for image uploads), CORS.
- **Data Storage**: Simple, local JSON files (`data/complaints.json`, `data/notices.json`, `data/users.json`).
- **File Uploads**: Reference photo uploads stored in `backend/uploads/` and served statically.
- **Email Simulation**: State modifications trigger simulated email logging to the terminal console.
- **Overdue Detection**: Complaints remaining open for more than 7 days are dynamically marked as **Overdue** on both Admin and Resident dashboards.

---

## Project Structure

```text
society-maintenance-tracker/
│
├── frontend/
│   ├── src/
│   │   ├── assets/       # Static assets
│   │   ├── components/   # Shared Layout & Toast
│   │   ├── context/      # Auth & Toast Contexts
│   │   ├── pages/        # Login, Resident, and Admin pages
│   │   ├── services/     # API request client (api.ts)
│   │   ├── App.tsx       # Routing and Guards
│   │   ├── index.css     # Tailwind imports
│   │   └── main.tsx      # App render mount
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/
│   ├── data/
│   │   ├── complaints.json # Persisted tickets
│   │   ├── notices.json    # Persisted circulars
│   │   └── users.json      # Seeded credentials
│   ├── uploads/            # Multer upload destination
│   └── server.js           # API endpoints, upload config
│
└── README.md
```

---

## Credentials for Testing

Do not sign up. Use these predefined accounts to test different roles:

### Resident Account
- **Email**: `resident@test.com`
- **Password**: `resident123`
- **Permissions**: View dashboard, file a complaint with optional photo upload, view own complaints history and status updates, read notice board.

### Admin Account
- **Email**: `admin@test.com`
- **Password**: `admin123`
- **Permissions**: View global metrics, manage and update complaint priorities/statuses/notes (sends simulated emails), publish notices (can pin important ones), delete announcements.

---

## Installation & Running Locally

Follow these instructions to run the full-stack app on your local machine:

### 1. Start the Backend Server

```bash
cd backend
npm install
npm start
```
The backend server will start running on **http://localhost:5000**. Keep this terminal open to view the simulated email console logs!

### 2. Start the Frontend Dev Server

In a new terminal window:

```bash
cd frontend
npm run dev
```
Vite will compile and serve the frontend, usually on **http://localhost:5173**. Open this URL in your web browser.
