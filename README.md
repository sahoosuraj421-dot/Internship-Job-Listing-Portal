# Internship & Job Listing Portal

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) internship and job listing platform where candidates can discover, search, and filter opportunities, upload resumes (PDF/DOC/DOCX) or paste links, submit applications with instant tracking receipts, and track application statuses—while administrators manage listings and review applications through a secure JWT-protected dashboard.

---

## Table of Contents

- [Project Overview & Requirements Coverage](#project-overview--requirements-coverage)
- [Architecture](#architecture)
- [Database Structure](#database-structure)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [How to Run Locally](#how-to-run-locally)
- [Environment Variables](#environment-variables)
- [Using the Application](#using-the-application)
- [API Reference](#api-reference)
- [Available Scripts](#available-scripts)
- [Deployment Guide](#deployment-guide)
- [Troubleshooting](#troubleshooting)
- [Security Notes](#security-notes)

---

## Project Overview & Requirements Coverage

### Core User Features
- **Browse Opportunities:** Responsive card grid displaying company monograms, domain tags, work mode (`Remote`, `Hybrid`, `On-site`), experience level, relative post dates, views, and applicant counts.
- **Debounced Search:** Real-time search (300 ms debounce) with quick-search tags, powered by MongoDB `$text` search and a multi-field regex fallback (`title`, `companyName`, `description`, `domain`, `location`).
- **Multi-Facet Filtering:** Filter active opportunities by **Domain** (dynamically populated from active database records), **Location**, and **Experience Level**, with pagination (9 listings per page).
- **Detailed Role View:** Dedicated opportunity details page with role breakdown, metrics, external company link (when provided), and sticky application sidebar.
- **Application Submission & Confirmation Receipt:** Slide-in drawer with client + server validation, instant confirmation receipt, copyable Tracking ID, and timestamp.

### Core Admin Features
- **Manage Opportunities (CRUD):** Create new listings, edit existing ones, toggle status (`ACTIVE`, `DRAFT`, `EXPIRED`), and delete listings (cascades to delete associated applications).
- **Review Applications:** View all submitted applications with applicant contact details, target role, resume link/document preview, and live search/status filtering.
- **Status Management:** Update application status (`PENDING` → `REVIEWED` → `ACCEPTED` / `REJECTED`) with automatic email notifications.

### Bonus Features Implemented
- **Admin Authentication:** JWT-secured admin login (`POST /api/v1/admin/login`) using timing-safe credential comparison against environment credentials.
- **User (Candidate) Authentication:** Full candidate registration and sign-in (`POST /api/v1/auth/register`, `POST /api/v1/auth/login`) with `crypto.scrypt` salted password hashing, auto-filled application forms when signed in, and a **My Applications** tracker dashboard (`/my-applications`). Guest applications are also supported seamlessly.
- **Resume File Upload:** Drag-and-drop or file-picker upload for **PDF, DOC, and DOCX** files (up to 2 MB) with server-side extension + binary magic-byte validation, stored in `backend/uploads/resumes/` and served via `/api/v1/uploads/resumes/:filename`—alongside an optional external URL mode.
- **Email Notifications:** Non-blocking fire-and-forget email service (`nodemailer`) that sends confirmation emails on application submission and status update emails when an admin updates an application status (runs in console mock mode if `SMTP_HOST` is blank).

---

## Architecture

```mermaid
flowchart LR
  U["Candidate / Admin Browser<br/>(React 18 + Vite + Tailwind)"] -->|HTTPS / Axios + JWT| API["Express.js API Server<br/>(/api/v1 + /healthz)"]
  API -->|Helmet, CORS, Rate Limit,<br/>NoSQL Sanitizer| CTRL["Controllers<br/>(Opportunities, Applications,<br/>Auth, Uploads, Admin)"]
  CTRL -->|Mongoose 8| DB[("MongoDB<br/>(opportunities, applications, users)")]
  CTRL -->|Validated PDF/DOC/DOCX| FS[("Local Storage<br/>backend/uploads/resumes/")]
  CTRL -->|Non-blocking setImmediate| MAIL["Email Service<br/>(Nodemailer SMTP or Mock Log)"]
```

---

## Database Structure

```mermaid
erDiagram
  OPPORTUNITY ||--o{ APPLICATION : "receives"
  USER ||--o{ APPLICATION : "submits (optional)"

  OPPORTUNITY {
    ObjectId _id PK
    string title
    string companyName
    string domain
    string location
    string experience
    string description
    string applicationLink
    string status "ACTIVE | EXPIRED | DRAFT"
    object metrics "viewsCount, applicationsCount"
    date createdAt
    date updatedAt
  }

  APPLICATION {
    ObjectId _id PK
    ObjectId opportunityId FK
    ObjectId userId FK "nullable for guest apps"
    object applicant "fullName, email, phone"
    string resumeLink "URL or /api/v1/uploads/resumes/..."
    string resumeOriginalName
    string status "PENDING | REVIEWED | ACCEPTED | REJECTED"
    date appliedAt
  }

  USER {
    ObjectId _id PK
    string fullName
    string email "unique, lowercase"
    string phone
    string passwordHash "scrypt salt:hash (select: false)"
    string role "user"
    date createdAt
    date updatedAt
  }
```

### Indexes
- **Opportunity:**
  - Single-field index on `domain`
  - Compound index `{ domain: 1, status: 1, createdAt: -1 }` for fast filtered pagination
  - Text index `{ title: 'text', companyName: 'text', description: 'text' }` for keyword search
- **Application:**
  - Single-field index on `userId`
  - Compound unique index `{ opportunityId: 1, 'applicant.email': 1 }` to prevent duplicate applications per role/email
- **User:**
  - Unique index on `email`

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, React Router v6, Axios, Lucide React |
| **Backend** | Node.js, Express 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), Nodemailer |
| **Security** | Helmet, strict CORS whitelist, `express-rate-limit`, custom NoSQL `$`/dot-key sanitizer, `crypto.scrypt` password hashing, `crypto.timingSafeEqual`, magic-byte file validation |
| **Database** | MongoDB (Local Community Server, Docker `mongo:7`, or MongoDB Atlas) |

---

## Project Structure

```text
Job_Portal/
├── .gitignore
├── README.md
├── setup.md                                  # Quick reference summary
├── backend/
│   ├── .env.example                          # Backend environment template
│   ├── package.json
│   ├── seed.js                               # Resets listings/apps & inserts 10 sample roles
│   ├── server.js                             # Express entry point, security middleware, /healthz
│   └── src/
│       ├── config/
│       │   └── db.js                         # MongoDB connection bootstrap
│       ├── controllers/
│       │   ├── adminController.js            # Admin login, opportunity CRUD, status updates
│       │   ├── applicationController.js      # Validation, duplicate check, email trigger
│       │   ├── authController.js             # Candidate register, login, profile, my-applications
│       │   ├── opportunityController.js      # Public search, multi-filter, pagination, details
│       │   └── uploadController.js           # Resume upload (magic-byte check) & safe serving
│       ├── middleware/
│       │   ├── auth.js                       # requireAdmin, requireUser, optionalUser JWT gates
│       │   ├── error.js                      # ApiError, 404 handler, centralized errorHandler
│       │   └── sanitize.js                   # Strips Mongo $ operators & dotted keys
│       ├── models/
│       │   ├── Application.js                # Application schema & unique index
│       │   ├── Opportunity.js                # Opportunity schema & text/compound indexes
│       │   └── User.js                       # Candidate User schema & scrypt password helpers
│       ├── routes/
│       │   └── index.js                      # /api/v1 route definitions + strict rate limits
│       └── services/
│           └── emailService.js               # Fire-and-forget mock/SMTP notifications
└── frontend/
    ├── .env.example                          # Frontend environment template
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vercel.json                           # SPA rewrite rules for client-side routes
    ├── vite.config.js
    └── src/
        ├── App.jsx                           # Router & AuthProvider layout
        ├── index.css                         # Tailwind layers & custom animations
        ├── main.jsx
        ├── api/
        │   └── client.js                     # Axios instance, JWT interceptors, API wrappers
        ├── context/
        │   └── AuthContext.jsx               # Candidate auth state provider
        ├── hooks/
        │   ├── useDebounce.js                # 300ms input debounce hook
        │   └── useOpportunities.js           # Opportunity list & detail fetch hooks
        ├── utils/
        │   └── format.js                     # Monograms, relative dates, status badge palettes
        ├── components/
        │   ├── ApplyDrawer.jsx               # Slide-in apply drawer + file upload + receipt
        │   ├── Footer.jsx                    # Application footer
        │   ├── Navbar.jsx                    # Responsive navbar with candidate/admin links
        │   ├── OpportunityCard.jsx           # Listing card with metrics & badges
        │   ├── OpportunityForm.jsx           # Admin create/edit opportunity modal
        │   └── Pagination.jsx                # Page navigation controls
        └── pages/
            ├── AdminDashboardPage.jsx        # Admin login, KPIs, listings & apps management
            ├── AuthPage.jsx                  # Candidate sign-in & registration page
            ├── HomePage.jsx                  # Hero search, filters, skeleton loaders, listing grid
            ├── JobDetailsPage.jsx            # Role details + sticky apply CTA
            └── MyApplicationsPage.jsx        # Candidate application history & status tracker
```

---

## Prerequisites

- **Node.js** `20.x` or newer (includes `npm`)
- **MongoDB** — choose any one option:
  - Local MongoDB Community Server (`127.0.0.1:27017`)
  - Docker Desktop (`mongo:7` container)
  - Free MongoDB Atlas M0 cloud cluster

---

## How to Run Locally

### Step 1: Start MongoDB

#### Option A — Using Docker Desktop (Recommended for Local Dev)
```powershell
docker --version
docker run --name internboard-mongo -p 27017:27017 -d mongo:7
```
> On subsequent runs, start the existing container with `docker start internboard-mongo`.

#### Option B — Using MongoDB Atlas (Cloud)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add a database user and whitelist your IP (or `0.0.0.0/0` for dev) under **Network Access**.
3. Copy your connection string (e.g., `mongodb+srv://<user>:<password>@<cluster>/internship_portal?retryWrites=true&w=majority`) and paste it into `MONGO_URI` in `backend/.env`.

---

### Step 2: Configure & Start the Backend

Open a terminal in the project root (`Job_Portal/`):

**Windows (PowerShell):**
```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run seed   # Optional: inserts 10 sample opportunities (clears existing opportunities & applications)
npm run dev
```

**macOS / Linux (bash):**
```bash
cd backend
test -f .env || cp .env.example .env
npm install
npm run seed   # Optional: inserts 10 sample opportunities
npm run dev
```

> **Important:** Before running in production or sharing, edit `backend/.env` and change `JWT_SECRET` and `ADMIN_PASSWORD` from the example placeholders.

Verify the backend is healthy by opening `http://localhost:5000/healthz` or running:
```powershell
Invoke-RestMethod http://localhost:5000/healthz
```
Expected response:
```json
{ "success": true, "status": "ok", "uptime": 12.34 }
```

---

### Step 3: Configure & Start the Frontend

Open a **second terminal** in the project root (`Job_Portal/`):

**Windows (PowerShell):**
```powershell
cd frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

**macOS / Linux (bash):**
```bash
cd frontend
test -f .env || cp .env.example .env
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser!

---

## Environment Variables

### `backend/.env`

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Port the Express API listens on | `5000` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/internship_portal` |
| `CLIENT_ORIGINS` | Comma-separated allowed frontend URLs (no trailing slash) | `http://localhost:5173` |
| `JWT_SECRET` | Secret key used to sign user & admin JWTs | `change_me_to_a_long_random_string` |
| `JWT_EXPIRES_IN` | Token expiration duration | `8h` |
| `ADMIN_USERNAME` | Admin login username | `admin` |
| `ADMIN_PASSWORD` | Admin login password | `change_me_strong_password` |
| `SMTP_HOST` | Optional SMTP host (leave blank for console `[MOCK EMAIL]` mode) | *(empty)* |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_USER` | SMTP username | *(empty)* |
| `SMTP_PASS` | SMTP password | *(empty)* |
| `MAIL_FROM` | Sender display header for notification emails | `"Internship & Job Listing Portal <no-reply@portal.local>"` |

### `frontend/.env`

| Variable | Description | Default / Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend REST API | `http://localhost:5000/api/v1` |

---

## Using the Application

### Candidate Flow
1. Visit `http://localhost:5173` to search by keyword or filter by **Domain**, **Location**, and **Experience**.
2. Click any opportunity card to open `/jobs/:id` and read full role details.
3. Click **Apply Now**, fill in your details, and either **upload a PDF/DOC/DOCX resume** (drag & drop or browse) or **paste a resume URL**.
4. Submit to receive a **Tracking ID confirmation receipt** and an email confirmation (printed in the backend terminal as `[MOCK EMAIL]` when SMTP is not configured).
5. Optionally click **Sign up** / **Sign in** in the navbar (`/auth`) to save your profile, auto-fill future applications, and track live status updates (`PENDING`, `REVIEWED`, `ACCEPTED`, `REJECTED`) under **My Applications** (`/my-applications`).

### Admin Flow
1. Click **Admin Panel** in the navbar (`/admin`).
2. Sign in with `ADMIN_USERNAME` and `ADMIN_PASSWORD` from `backend/.env` (default in `.env.example`: `admin` / `change_me_strong_password`).
3. Use **New Listing** to publish opportunities, edit or delete existing roles, and switch to the **Applications** tab to open uploaded resumes and update candidate statuses.

---

## API Reference

Base URL: `http://localhost:5000/api/v1`  
All error responses follow `{ "success": false, "message": "..." }`.

### Public & Uploads

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/healthz` *(root)* | None | Health check (`200` if MongoDB connected, `503` otherwise) |
| `GET` | `/opportunities` | None | Paginated `ACTIVE` listings (`?page&limit&search&domain&location&experience`) + domain facets |
| `GET` | `/opportunities/:id` | None | Full role details; atomically increments `metrics.viewsCount` |
| `POST` | `/uploads/resume` | None | Upload base64 PDF/DOC/DOCX resume (max 2 MB, magic-byte verified) |
| `GET` | `/uploads/resumes/:filename` | None | Serve uploaded resume file securely |
| `POST` | `/applications` | Optional User JWT | Submit application, prevent duplicates (`409`), increment count, queue email |

### Candidate Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | None | Create candidate account & return JWT |
| `POST` | `/auth/login` | None | Sign in candidate & return JWT |
| `GET` | `/auth/me` | User JWT | Fetch signed-in candidate profile |
| `GET` | `/auth/my-applications` | User JWT | List applications submitted by the signed-in candidate |

### Admin Management

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/admin/login` | None | Authenticate admin & return JWT |
| `GET` | `/admin/opportunities` | Admin JWT | List all opportunities (`ACTIVE`, `DRAFT`, `EXPIRED`) |
| `POST` | `/admin/opportunities` | Admin JWT | Create a new opportunity |
| `PUT` | `/admin/opportunities/:id` | Admin JWT | Update an existing opportunity |
| `DELETE` | `/admin/opportunities/:id` | Admin JWT | Delete an opportunity and cascade-delete its applications |
| `GET` | `/admin/applications` | Admin JWT | List all applications populated with opportunity details |
| `PATCH` | `/admin/applications/:id/status` | Admin JWT | Update status (`PENDING`, `REVIEWED`, `ACCEPTED`, `REJECTED`) & queue status email |

---

## Available Scripts

| Directory | Command | Purpose |
|---|---|---|
| `backend/` | `npm run dev` | Start API server with Nodemon auto-reload |
| `backend/` | `npm start` | Start API server for production |
| `backend/` | `npm run seed` | Clear opportunities/applications and insert 10 sample listings |
| `frontend/` | `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `frontend/` | `npm run build` | Build optimized production bundle into `frontend/dist/` |
| `frontend/` | `npm run preview` | Preview production build locally |

---

## Deployment Guide

1. **Database (MongoDB Atlas):** Create an M0 cluster, configure a database user, allow Render's outbound IPs (or `0.0.0.0/0`), and copy the `MONGO_URI`. Optionally seed once via `MONGO_URI=<atlas-uri> npm run seed` inside `backend/`.
2. **Backend (Render Web Service):**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/healthz`
   - Environment Variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `CLIENT_ORIGINS=https://<your-app>.vercel.app` (and optional `SMTP_*` vars).
3. **Frontend (Vercel):**
   - Root Directory: `frontend` (Vite preset)
   - Environment Variable: `VITE_API_URL=https://<your-service>.onrender.com/api/v1`
   - `frontend/vercel.json` handles SPA rewrites so refreshing `/jobs/:id`, `/auth`, `/my-applications`, or `/admin` works seamlessly.

---

## Troubleshooting

| Issue | Likely Cause & Solution |
|---|---|
| `MongoDB connection failed: connect ECONNREFUSED 127.0.0.1:27017` | Local MongoDB isn't running. Start Docker Desktop and run `docker start internboard-mongo` (or use a MongoDB Atlas URI in `backend/.env`). |
| CORS error in browser console | Frontend URL is missing or has a trailing slash in `CLIENT_ORIGINS` inside `backend/.env`. Match it exactly (e.g. `http://localhost:5173`) and restart the backend. |
| Frontend displays *"Cannot reach the server"* | Backend isn't running on port `5000`, or `VITE_API_URL` in `frontend/.env` is mismatched. Restart Vite after editing `.env`. |
| `409 Conflict` when applying | An application with the same email already exists for that listing. Use another email or re-run `npm run seed` in dev. |
| Admin login returns `401` | Credentials do not match `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `backend/.env`. |

---

## Security Notes

- Never commit `.env` files or uploaded files (`backend/uploads/` is gitignored).
- Replace default `JWT_SECRET` and `ADMIN_PASSWORD` values before deploying.
- Rate limits protect `/api` (300 req / 15 min), with stricter windows on `/admin/login` (10), `/auth/*` (15), `/uploads/resume` (20), and `/applications` (20).
- Resume uploads verify both file extensions and binary magic bytes (`%PDF-`, `PK`, OLE headers) and cap file size at 2 MB.
