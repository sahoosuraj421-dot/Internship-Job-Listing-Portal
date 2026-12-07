# Internship & Job Listing Portal

A full-stack MERN job and internship portal for candidates and administrators.

Candidates can browse, search, filter, view, and apply for opportunities. Registered users can track their applications and saved profile details. Administrators can publish and manage listings, review applications, update statuses, and trigger email notifications.

- **Live repository:** [sahoosuraj421-dot/Internship-Job-Listing-Portal](https://github.com/sahoosuraj421-dot/Internship-Job-Listing-Portal)
- **Frontend:** React 18, Vite, Tailwind CSS
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Authentication:** JWT for candidates and administrators

---

## Features

### Candidate features

- Browse active internship and job opportunities
- Search by title, company, description, domain, or location
- Filter opportunities by domain, location, and experience
- View opportunity details and application metrics
- Apply as a guest or registered candidate
- Upload PDF, DOC, or DOCX resume files
- Submit an external resume URL
- Receive a tracking ID after submitting an application
- Register and sign in to manage a candidate profile
- View application history and status under **My Applications**

### Administrator features

- Secure administrator sign-in
- Create, edit, delete, and change the status of listings
- View candidate applications and resume links
- Search and filter submitted applications
- Update application status:
  - `PENDING`
  - `REVIEWED`
  - `ACCEPTED`
  - `REJECTED`
- Receive application updates through the configured email service

### Security and reliability

- JWT-based authentication
- Password hashing with salted `crypto.scrypt`
- Timing-safe administrator credential comparison
- Helmet security headers
- CORS origin allowlist
- API and authentication rate limits
- Request NoSQL-key and dot-key sanitization
- Resume file size, extension, and magic-byte validation
- MongoDB duplicate application prevention

---

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, React Router, Vite, Tailwind CSS, Axios, Lucide React |
| Backend | Node.js, Express 4, Mongoose 8 |
| Database | MongoDB 7 or MongoDB Atlas |
| Authentication | JSON Web Tokens, `crypto.scrypt` |
| Email | Nodemailer SMTP or console mock mode |

---

## Project Structure

```text
Internship-Job-Listing-Portal/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Opportunity, application, auth, admin, upload logic
│   │   ├── middleware/      # JWT auth, errors, request sanitization
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API route definitions
│   │   └── services/        # Email notification service
│   ├── .env.example
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client
│   │   ├── components/      # Shared UI components
│   │   ├── context/         # Candidate authentication state
│   │   ├── hooks/           # Debounce and opportunity hooks
│   │   ├── pages/           # Public and administrator pages
│   │   └── utils/           # Formatting utilities
│   ├── .env.example
│   └── vite.config.js
├── README.md
└── setup.md
```

---

## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB
- Docker Desktop, if MongoDB will run in a container

---

## Run Locally

### 1. Start MongoDB

**Docker option:**

```powershell
docker run --name internship-portal-mongo -p 27017:27017 -d mongo:7
```

Start the same container later:

```powershell
docker start internship-portal-mongo
```

**MongoDB Atlas option:**

Create a cluster, database user, and network access rule. Use the generated connection string as `MONGO_URI`.

### 2. Configure the backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run seed
npm run dev
```

The seed command clears existing opportunities and applications, then adds sample listings.

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/healthz
```

### 3. Configure the frontend

Open a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## Environment Variables

### Backend: `backend/.env`

| Variable | Required | Description | Example |
|---|---|---|---|
| `PORT` | No | Express server port | `5000` |
| `NODE_ENV` | No | Runtime mode | `development` |
| `MONGO_URI` | Yes | MongoDB connection string | `mongodb://127.0.0.1:27017/internship_portal` |
| `CLIENT_ORIGINS` | Yes | Comma-separated frontend origins | `http://localhost:5173` |
| `JWT_SECRET` | Yes | JWT signing secret | Long random string |
| `JWT_EXPIRES_IN` | No | JWT lifetime | `8h` |
| `ADMIN_USERNAME` | Yes | Administrator username | `admin` |
| `ADMIN_PASSWORD` | Yes | Administrator password | Strong unique password |
| `SMTP_HOST` | No | SMTP server hostname; blank enables mock email mode | *(blank)* |
| `SMTP_PORT` | No | SMTP server port | `587` |
| `SMTP_USER` | No | SMTP username | *(blank)* |
| `SMTP_PASS` | No | SMTP password | *(blank)* |
| `MAIL_FROM` | No | Sender name and address | `"Internship & Job Listing Portal <no-reply@portal.local>"` |

Before deploying, replace `JWT_SECRET` and `ADMIN_PASSWORD` with strong production values.

### Frontend: `frontend/.env`

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

Restart the Vite server after changing frontend environment variables.

---

## Application Routes

| Route | Purpose |
|---|---|
| `/` | Opportunity search and listing |
| `/jobs/:id` | Opportunity details and application form |
| `/auth` | Candidate register or sign in |
| `/my-applications` | Signed-in candidate application history |
| `/admin` | Administrator login and dashboard |

---

## API Reference

API base URL:

```text
http://localhost:5000/api/v1
```

The API returns errors in the following format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Public endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/healthz` | Backend health status; available at the server root |
| `GET` | `/opportunities` | Search and filter active opportunities |
| `GET` | `/opportunities/:id` | Fetch opportunity details |
| `POST` | `/uploads/resume` | Upload a PDF, DOC, or DOCX resume |
| `GET` | `/uploads/resumes/:filename` | Serve an uploaded resume |
| `POST` | `/applications` | Submit an application |

Opportunity query parameters:

```text
?page=1&limit=9&search=developer&domain=Web%20Development&location=Remote&experience=Fresher
```

### Candidate endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/auth/register` | None | Register a candidate |
| `POST` | `/auth/login` | None | Sign in a candidate |
| `GET` | `/auth/me` | User JWT | Get the signed-in candidate |
| `GET` | `/auth/my-applications` | User JWT | List candidate applications |

### Administrator endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/admin/login` | None | Sign in an administrator |
| `GET` | `/admin/opportunities` | Admin JWT | List opportunities |
| `POST` | `/admin/opportunities` | Admin JWT | Create an opportunity |
| `PUT` | `/admin/opportunities/:id` | Admin JWT | Update an opportunity |
| `DELETE` | `/admin/opportunities/:id` | Admin JWT | Delete an opportunity and linked applications |
| `GET` | `/admin/applications` | Admin JWT | List applications |
| `PATCH` | `/admin/applications/:id/status` | Admin JWT | Update application status |

Send protected endpoints a bearer token:

```text
Authorization: Bearer <token>
```

---

## Available Scripts

| Location | Command | Purpose |
|---|---|---|
| `backend/` | `npm run dev` | Run the API with Nodemon |
| `backend/` | `npm start` | Run the API normally |
| `backend/` | `npm run seed` | Reset and seed sample opportunities |
| `frontend/` | `npm run dev` | Start the Vite development server |
| `frontend/` | `npm run build` | Build the production frontend |
| `frontend/` | `npm run preview` | Preview the production build |

---

## Deployment

### MongoDB

Use MongoDB Atlas for a hosted database. Add the allowed application IP and copy the connection string into `MONGO_URI`.

### Backend

Suitable platforms include Render, Railway, or a Node.js server.

- Working directory: `backend`
- Install command: `npm install`
- Start command: `npm start`
- Health check: `/healthz`
- Set `NODE_ENV=production`
- Configure the MongoDB URI, JWT secret, administrator credentials, allowed frontend origin, and SMTP settings

### Frontend

Suitable platforms include Vercel or Netlify.

- Framework preset: Vite
- Working directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to the deployed backend API URL

The frontend includes SPA routing configuration for direct links to `/jobs/:id`, `/auth`, `/my-applications`, and `/admin`.

---

## Troubleshooting

| Issue | Solution |
|---|---|
| Backend cannot connect to MongoDB | Start MongoDB or Docker, verify `MONGO_URI`, and check network access |
| CORS error in the browser | Add the exact frontend URL to `CLIENT_ORIGINS` without a trailing slash |
| Frontend cannot reach the API | Confirm the backend is running on port `5000` and `VITE_API_URL` is correct |
| Duplicate application error | The same email cannot apply twice to the same opportunity |
| Administrator login fails | Verify `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `backend/.env` |
| Emails are not being sent | Configure SMTP variables; if `SMTP_HOST` is blank, emails are printed to the backend console |
| Resume upload is rejected | Use PDF, DOC, or DOCX under 2 MB |

---

## Security Notes

- Do not commit `.env` files.
- Do not commit uploaded resumes.
- Use separate, strong secrets for development and production.
- Keep MongoDB and administrator credentials private.
- Restrict production CORS origins to the deployed frontend URL.
