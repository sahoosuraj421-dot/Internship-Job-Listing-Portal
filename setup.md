# Project summary (compact context for AI chats)

**Internship & Job Listing Portal**: MERN monorepo, internship/job portal. Roles: public candidate (guest or authenticated), admin.

## Stack
- backend/: Node, Express 4, Mongoose 8, helmet, cors (whitelist from `CLIENT_ORIGINS`), express-rate-limit, jsonwebtoken, nodemailer (optional). CommonJS.
- frontend/: React 18 + Vite, Tailwind 3, lucide-react, axios, react-router v6.

## Data models
- **Opportunity**: title, companyName, domain (indexed), location, experience, description, applicationLink?, status (ACTIVE|EXPIRED|DRAFT), metrics{viewsCount, applicationsCount}. Indexes: {domain,status,createdAt:-1}; text(title,companyName,description).
- **Application**: opportunityId→Opportunity, userId→User (nullable), applicant{fullName,email,phone}, resumeLink, resumeOriginalName, status (PENDING|REVIEWED|ACCEPTED|REJECTED), appliedAt. Unique index {opportunityId, applicant.email}.
- **User**: fullName, email (unique), phone, passwordHash (`crypto.scrypt` salt:hash, select:false), role (`user`).

## API (prefix /api/v1; errors are `{success:false,message}`)
- Public: `GET /opportunities` (page, limit, search, domain, location, experience; $text then regex fallback; ACTIVE only + domain facets), `GET /opportunities/:id` ($inc views), `POST /uploads/resume` (base64 PDF/DOC/DOCX <=2MB, magic-byte verified), `GET /uploads/resumes/:filename`, `POST /applications` (optionalUser, validates, 409 on duplicate, $inc applicationsCount, queues email).
- Candidate Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (User JWT), `GET /auth/my-applications` (User JWT).
- Admin (Bearer JWT from `POST /admin/login` using env creds): CRUD `/admin/opportunities`, `GET /admin/applications` (populated), `PATCH /admin/applications/:id/status` (queues status update email). Also `GET /healthz`.

## Key files
- backend: server.js, seed.js, src/{config/db, models/*, controllers/{opportunity,application,admin,auth,upload}Controller, routes/index, middleware/{auth,error,sanitize}, services/emailService}.js
- frontend/src: App.jsx, api/client.js, context/AuthContext.jsx, utils/format.js, hooks/{useDebounce,useOpportunities}.js, components/{Navbar,Footer,OpportunityCard,Pagination,ApplyDrawer,OpportunityForm}.jsx, pages/{HomePage,JobDetailsPage,AuthPage,MyApplicationsPage,AdminDashboardPage}.jsx
