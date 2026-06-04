# TZW Fire Extinguisher Management System (FEMS)

RESTful microservices-based fire extinguisher management platform for **TZW LTD** — national practical exam project.

## Architecture

Modular REST API organized by microservice domains:

| Service | Base Path | Responsibility |
|---------|-----------|----------------|
| Authentication | `/api/v1/auth` | Register, login, JWT, password reset |
| User Management | `/api/v1/users` | Profile, RBAC, admin user management |
| Fire Extinguisher | `/api/v1/extinguishers` | CRUD inventory |
| Inspection | `/api/v1/inspections` | Schedule & complete inspections |
| Maintenance | `/api/v1/maintenance` | Log maintenance activities |
| Reporting | `/api/v1/reports` | Real-time reports, PDF/CSV export |
| Notification | `/api/v1/notifications` | Alerts to personnel |

**Swagger UI:** http://localhost:8080/api/docs

## Microservices Layout

```
backend/services/
  gateway/              → API Gateway :8080
  auth-service/         → :8081
  user-service/         → :8082
  extinguisher-service/ → :8083
  inspection-service/   → :8084 (inspections + maintenance)
  reporting-service/    → :8085
  notification-service/ → :8086
```

See [backend/services/README.md](backend/services/README.md).

## Quick Start (recommended for the exam)

**Microservices + API Gateway** (matches the project architecture):

```bash
cd backend && npm install && npm run db:push && npm run db:seed
npm run dev:microservices
```

**Frontend** (second terminal):

```bash
cd frontend && npm install && npm run dev
```

**Simpler alternative — monolith** (single API process, same routes):

```bash
cd backend && npm install && npm run db:push && npm run db:seed && npm run dev
cd frontend && npm install && npm run dev
```

### 1. Configure PostgreSQL & SMTP

Edit `backend/.env` (see `backend/.env.example`):

- **DATABASE_URL** — your PostgreSQL connection string  
- **SMTP_HOST, SMTP_USER, SMTP_PASS** — for email verification (Gmail App Password works)

```bash
cd backend
npm run db:test    # verify database
npm run smtp:test  # verify email (after filling SMTP)
```

### 2. Backend

```bash
cd backend
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

On startup the API confirms **PostgreSQL** and **SMTP** connection status.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@tzw.ltd | User12345! | ADMIN |
| inspector@tzw.ltd | User12345! | INSPECTOR |
| user@tzw.ltd | User12345! | USER |

## Postman API Testing

Import from `postman/` folder:

- `TZW-FEMS.postman_collection.json`
- `TZW-FEMS.postman_environment.json`

Run **Login (Admin)** first to set the JWT token.

## Deliverables

- `docs/` — PRD, HLD, system architecture, ERD, deployment guide, user manual, exam checklist
- `postman/` — Postman collection & environment
- `backend/swagger/openapi.yaml` — OpenAPI 3.0 specification
- `backend/services/` — Deployable microservice folders
- `frontend/` — React + Tailwind UI

## Tech Stack

- **Backend:** Node.js, Express, Prisma, PostgreSQL, JWT, bcrypt, PDFKit
- **Frontend:** React 19, Vite, Tailwind CSS 4, Axios, React Router
