# JobTrack — Job & Internship Application Management System

JobTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built for students and job seekers to organize, track, and analyze their job and internship applications in one clean SaaS workspace.

---

## Project Overview

JobTrack replaces scattered spreadsheets and ad-hoc notes with a structured application pipeline. Users can securely register and sign in, log job or internship applications, track progress across hiring stages (`Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected`), filter and search applications, inspect full role details and personal notes, and monitor real-time metrics from an analytics dashboard.

---

## Problem Statement

Students and active job seekers routinely apply to dozens of internships and full-time roles across multiple portals. Managing those applications manually in spreadsheets or text notes makes it difficult to:

- Track which stage each application is currently in.
- Quickly search or filter roles by company, status, or job type.
- Maintain centralized job descriptions, company links, and interview notes.
- View real-time pipeline statistics (conversion rates, active interviews, offers, rejections) without manual formulas.

JobTrack solves these challenges with a dedicated, database-backed application tracker and analytics dashboard.

---

## Features

### Authentication & Security
- User registration (`name`, `email`, `password`) and secure login/logout.
- Password hashing using `bcrypt` with automatic pre-save Mongoose hooks.
- Stateless JWT authentication with `Authorization: Bearer <token>` middleware.
- Protected frontend routes (`ProtectedRoute`) and automatic unauthorized session cleanup.
- Strict ownership enforcement so users can only view, edit, or delete their own applications.

### Dashboard & Analytics
- Live MongoDB aggregation metrics: **Total Applications**, **Applied**, **Interview Scheduled**, **Selected**, and **Rejected**.
- Visual **Application Status Distribution** chart (stacked bar + per-stage breakdown) and **Job Type** summary.
- **Recent Applications** feed with one-click navigation to role details.
- **Quick Add Application** modal directly from the dashboard.

### Job Application Management
- Add, view, edit, and delete applications with confirmation dialogs.
- Full fields per application: Company Name, Job Role, Job Type (`Internship`, `Full-time`, `Part-time`), Location, Application Date, Application Status (`Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected`), Company Website, Job Description, and Notes.
- Inline quick status selector on the Applications list and Application Details page.

### Search, Filtering & Sorting
- Debounced search by **company name** or **job role**.
- Filter by **application status** and **job type**.
- Sort by **application date** (`Newest First` or `Oldest First`).
- One-click **Clear Filters** action.

### Profile Management
- View account summary (avatar initials, email, join date, career details).
- Update full name, headline, target role, preferred location, and bio via `PUT /api/users/profile`.
- Sign out from the profile view or sidebar.

---

## Technology Stack

- **Frontend:** React.js (Vite), React Router, Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`) and `bcrypt`
- **Language:** JavaScript throughout (`client/` and `server/`)

---

## Application Architecture

JobTrack follows a decoupled client-server **MVC + REST API** architecture:

```text
React SPA (client/, port 5173)
  ├── Pages & Components (Dashboard, Applications, Details, Profile, Auth)
  ├── AuthContext + ToastContext + React Router (ProtectedRoute / PublicOnlyRoute)
  └── Axios API Client (services/api.js — attaches Bearer JWT, handles 401)
          │
          │  HTTP / JSON (Vite dev proxy: /api -> http://localhost:5000)
          ▼
Express.js API Server (server/, port 5000)
  ├── Routes (authRoutes, applicationRoutes, dashboardRoutes, userRoutes)
  ├── Middleware (authMiddleware.protect JWT check, errorMiddleware)
  ├── Controllers (input validation, ownership enforcement, aggregation)
  └── Mongoose ODM Models (User with bcrypt pre-save hook, Application)
          │
          ▼
MongoDB Atlas (jobtrack database)
```

---

## Project Folder Structure

```text
frigga/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationFormModal.jsx
│   │   │   ├── ConfirmDeleteModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── PublicOnlyRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── StatusDistributionChart.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useToast.js
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── ApplicationDetailsPage.jsx
│   │   │   ├── ApplicationsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── applicationService.js
│   │   │   ├── authService.js
│   │   │   ├── dashboardService.js
│   │   │   └── userService.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── userRoutes.js
│   ├── tests/
│   │   ├── api.test.js
│   │   └── verifyLiveMongo.js
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── generateToken.js
│   │   └── validators.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Installation Instructions

### Prerequisites
- **Node.js** v18+ (tested with Node.js v23.6.1 and npm 10.9.2)
- **MongoDB** (local MongoDB Community Server OR a free MongoDB Atlas cluster)

### 1. Install Backend Dependencies
```bash
cd server
npm install
```

### 2. Install Frontend Dependencies
```bash
cd client
npm install
```

---

## Environment Variable Configuration

Never commit real `.env` files, database passwords, or JWT secrets. Sample templates are provided.

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/jobtrack
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env` — optional in local dev)
Vite automatically proxies `/api` requests to `http://localhost:5000` via `client/vite.config.js`. If deploying separately, copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## MongoDB Setup

Choose **one** of the following options before starting the backend server:

### Option A: MongoDB Atlas (Recommended if MongoDB is not installed locally)
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user (username + password) and whitelist your IP (or `0.0.0.0/0` for development).
3. Copy your connection string and set `MONGO_URI` in `server/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/jobtrack?retryWrites=true&w=majority
   ```

### Option B: Local MongoDB Community Server
1. Install MongoDB Community Server and start the `mongod` service on port `27017`.
2. Set `MONGO_URI` in `server/.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/jobtrack
   ```

---

## Running the Application

### Backend Startup Instructions
```bash
cd server
npm run dev
```
The Express API server starts on `http://localhost:5000`. Use `npm start` for production mode.

### Frontend Startup Instructions
Open a second terminal:
```bash
cd client
npm run dev
```
The React application starts on `http://localhost:5173`.

---

## API Endpoint Documentation

All protected endpoints require the header:
`Authorization: Bearer <jwt_token>`

### Health Check
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | Returns service & MongoDB connection status |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Request Body | Description |
|--------|----------|--------|--------------|-------------|
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | Registers user, hashes password with `bcrypt`, returns `{ token, user }` (`201`) |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Verifies credentials, returns `{ token, user }` (`200`) |
| `GET` | `/api/auth/me` | Private | — | Returns authenticated user profile (`200`) |

### Applications (`/api/applications`)
| Method | Endpoint | Access | Query / Body | Description |
|--------|----------|--------|--------------|-------------|
| `POST` | `/api/applications` | Private | `{ companyName, jobRole, jobType, location, applicationDate, status?, companyWebsite?, description?, notes? }` | Creates a new application (`201`) |
| `GET` | `/api/applications` | Private | `?search=&status=&jobType=&sort=newest\|oldest` | Lists user's applications with search, filters, and date sorting (`200`) |
| `GET` | `/api/applications/:id` | Private | — | Fetches single application if owned by user (`200`, `400`, `403`, `404`) |
| `PUT` | `/api/applications/:id` | Private | Partial or full application fields | Updates owned application (`200`, `400`, `403`, `404`) |
| `DELETE` | `/api/applications/:id` | Private | — | Deletes owned application (`200`, `400`, `403`, `404`) |

### Dashboard (`/api/dashboard`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/dashboard/stats` | Private | Returns `{ stats, statusDistribution, jobTypeDistribution, recentApplications }` using MongoDB aggregation (`200`) |

### User Profile (`/api/users`)
| Method | Endpoint | Access | Request Body | Description |
|--------|----------|--------|--------------|-------------|
| `PUT` | `/api/users/profile` | Private | `{ name?, headline?, targetRole?, location?, bio? }` | Updates authenticated user profile (`200`) |

---

## Testing Instructions

### 1. Backend Unit & HTTP Integration Tests (No External DB Required)
Runs validator unit tests and Express HTTP integration tests (using in-memory Mongoose model stubs):
```bash
cd server
npm test
```

### 2. Live MongoDB End-to-End Verification (Requires Configured `server/.env`)
After configuring `MONGO_URI` and `JWT_SECRET` in `server/.env`, run:
```bash
cd server
node tests/verifyLiveMongo.js
```
This creates a temporary user and application in your real MongoDB database, verifies dashboard aggregation, and cleans up the test records.

### 3. Frontend Production Build Check
```bash
cd client
npm run build
```

---

## Screenshots & Demonstration

*[Placeholder — Add screenshots of your running application (e.g., save images to `docs/screenshots/` and embed them below) or link a short demo recording before submitting.]*

- **Login & Registration:** `![Login Page](docs/screenshots/login.png)`
- **Dashboard & Status Distribution:** `![Dashboard](docs/screenshots/dashboard.png)`
- **Applications Search & Filters:** `![Applications List](docs/screenshots/applications.png)`
- **Application Details & Notes:** `![Application Details](docs/screenshots/details.png)`

---

## Known Limitations

1. **Environment Configuration Required:** `server/.env` is excluded from Git via `.gitignore`; each environment must configure `MONGO_URI` (MongoDB Atlas or local MongoDB) and `JWT_SECRET` using `server/.env.example`, and ensure the host IP is whitelisted in MongoDB Atlas Network Access.
2. **Code0 Extension Availability:** The `frigga.code0` VS Code extension was not installed in the environment (`code --list-extensions`) and could not be invoked directly by the autonomous build agent. Manual Code0 activities are listed below as placeholders for completion inside VS Code.
3. **Password Change Flow:** Profile management supports editing name, headline, target role, location, and bio; in-app password reset/email verification is not included in this release.

---

## Code0 AI Development Tool Usage

> **Environment Limitation Notice:** During automated workspace inspection (`code --list-extensions`), the `frigga.code0` VS Code extension was not installed in this environment, and the coding assistant did not have direct VS Code GUI access to invoke the extension. Per assessment rules, **no Code0 usage has been fabricated**. Install `frigga.code0` in VS Code and complete the activities below manually, then fill in the remaining observations.

| Activity | How Code0 Helped | Independent Verification | Outcome |
|----------|------------------|--------------------------|---------|
| 1. Understanding project architecture and identifying how frontend (`client/src/services/*`) and backend (`server/routes/*`, `server/controllers/*`) connect | *[Placeholder — Run Code0 in VS Code to trace the Axios request flow from `AuthContext.jsx` / `applicationService.js` to `server/server.js` and `authMiddleware.js`]* | *[Placeholder — Verify route paths and JWT header attachment in browser DevTools Network tab]* | *[Pending manual Code0 session in VS Code]* |
| 2. Reviewing and improving React components (`DashboardPage.jsx`, `ApplicationsPage.jsx`, `ApplicationFormModal.jsx`) | *[Placeholder — Use Code0 to review component state handling, accessibility attributes, and form validation]* | *[Placeholder — Run `npm run build` and test modal validation & filter resets in browser]* | *[Pending manual Code0 session in VS Code]* |
| 3. Reviewing Express.js API endpoints & centralized error handling (`applicationController.js`, `errorMiddleware.js`) | *[Placeholder — Use Code0 to inspect HTTP status codes, ObjectId validation, and ownership checks]* | *[Placeholder — Run `cd server && npm test` and verify 400/401/403/404 responses]* | *[Pending manual Code0 session in VS Code]* |
| 4. Understanding MongoDB models and aggregation pipeline (`User.js`, `Application.js`, `dashboardController.js`) | *[Placeholder — Use Code0 to explain Mongoose pre-save `bcrypt` hook, indexes, and `$group` aggregation]* | *[Placeholder — Configure `server/.env` and run `node tests/verifyLiveMongo.js`]* | *[Pending manual Code0 session in VS Code]* |
| 5. Reviewing test cases and debugging edge cases (`server/tests/api.test.js`) | *[Placeholder — Use Code0 to review edge-case test coverage and suggest additional assertions]* | *[Placeholder — Re-run `npm test` and confirm all tests pass]* | *[Pending manual Code0 session in VS Code]* |
