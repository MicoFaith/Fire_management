# TZW FEMS — Exam Demo Checklist

Use this before presenting. Run **both** backend and frontend.

## Start the system

```cmd
cd backend
npm run dev:microservices

cd frontend
npm run dev
```

- API: http://localhost:8080/api/docs  
- App: http://localhost:5173  
- Verify email links use: http://localhost:8080/verify-email?token=...

## Automated tests

```cmd
cd backend
node scripts/test-api.js
node scripts/test-verification-flow.js
```

## Demo accounts (password: `User12345!`)

| Role | Email |
|------|-------|
| Admin | admin@tzw.ltd |
| Inspector | inspector@tzw.ltd |
| User | user@tzw.ltd |

## Feature walkthrough

### Authentication
- [ ] Register new user → success screen → email verify (port 8080 link) → sign in
- [ ] Login with wrong password → error
- [ ] Resend verification (unverified user)

### Admin
- [ ] Dashboard charts load
- [ ] List pages show **pagination** (Prev/Next, page counts) on Extinguishers, Users, Inspections, Maintenance, Notifications
- [ ] Users: create inspector/user, change role, delete
- [ ] Extinguishers: register unit (sizes: 2.5, 5, 9, 12 lb)
- [ ] Reports: all tabs + CSV/PDF export
- [ ] Swagger UI shows all routes

### Inspector
- [ ] Schedule inspection, complete inspection
- [ ] Log maintenance
- [ ] Cannot access Users page

### User
- [ ] View extinguishers, schedule inspection
- [ ] Cannot access Maintenance or Users

### Microservices (oral exam)
- [ ] Explain gateway routes 8080 → 8081–8086
- [ ] `GET /api/health` on gateway

## Notes

- Password reset email links use the frontend (`5173`); verification uses the API (`8080`)
- Keep one terminal running microservices — do not run `npm run dev` at the same time (port 8080 conflict)
