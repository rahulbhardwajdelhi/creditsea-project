# Loan Management System (LMS)

This repository implements the LMS assignment: borrower portal + operations dashboard.

Quick start (Windows / macOS / Linux):

1. Install Node.js (v18+ recommended) and MongoDB and make sure MongoDB is running.
2. From the project root, install dependencies:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

3. Configure environment (optional). See `backend/.env.example`.

4. Seed test accounts (creates one account per role with password `Password123!`):

```bash
npm run seed
```

5. Start the app (API + Next.js frontend):

```bash
npm run dev
```

6. Open the frontend: http://localhost:3001

Default accounts (created by seed): Password for ALL accounts: `Password123!`
- admin → admin@lms.test
- sales → sales@lms.test
- sanction → sanction@lms.test
- disbursement → disbursement@lms.test
- collection → collection@lms.test
- borrower → borrower@lms.test

Notes and decisions:
- BRE rules run on the server (`backend/src/utils/bre.ts`). Client mirrors server checks for UX but server enforces truth.
- PAN regex used: 5 letters + 4 digits + 1 letter (case-insensitive).
- File uploads stored in `uploads/` and served at `/uploads`.
- RBAC enforced on both frontend (UI) and backend (middleware).

If you want me to run the project here, tell me and I'll install deps and start the API + seed script.
# Loan Management System (LMS)

Full-stack lending platform: **borrower application portal** + **operations dashboard** with role-based access.

## Tech stack

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB, Mongoose |
| Auth | JWT + bcrypt |

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

## Quick start (Windows — easiest)

1. Install dependencies once:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   cd ../backend && npm run seed
   ```
2. **Double-click `START.bat`** in the project root — opens backend + frontend and your browser.
3. Open **http://localhost:3001** if the browser did not open automatically.

## Quick start (manual)

### 1. Backend

```bash
npm install
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET if needed
npm install
npm run seed
npm run dev
```

API: `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
echo NEXT_PUBLIC_API_URL=http://localhost:5000/api > .env.local
npm install
npm run dev
```

App: `http://localhost:3001`

### Both at once (from project root)

```bash
npm install
npm run dev
```

## Seed credentials

**Password for all accounts:** `Password123!`

| Role | Email |
|------|-------|
| Admin | admin@lms.test |
| Sales | sales@lms.test |
| Sanction | sanction@lms.test |
| Disbursement | disbursement@lms.test |
| Collection | collection@lms.test |
| Borrower (profile pre-filled) | borrower@lms.test |

> `borrower@lms.test` has passed BRE and a demo slip path — go straight to loan sliders or sign up a fresh borrower to demo the full flow.

## Demo flow (for video)

1. **Sign up** a new borrower at `/signup`
2. **Personal details** — try failing BRE (age &lt; 23, salary &lt; 25000, invalid PAN, unemployed), then pass
3. **Upload** salary slip (PDF/JPG/PNG, max 5 MB)
4. **Apply** with sliders — status `APPLIED`
5. **Sanction** (`sanction@lms.test`) — Approve → `SANCTIONED`
6. **Disbursement** — Mark disbursed → `DISBURSED`
7. **Collection** — Record payment(s) with unique UTR until outstanding = 0 → auto `CLOSED`

## Loan lifecycle

```
APPLIED → SANCTIONED → DISBURSED → CLOSED
         ↘ REJECTED (sanction)
```

BRE runs **only on the server** when saving personal details (client checks are optional UX; server is authoritative).

## BRE rules

| Rule | Condition |
|------|-----------|
| Age | 23–50 years |
| Salary | ≥ ₹25,000/month |
| PAN | `^[A-Z]{5}[0-9]{4}[A-Z]$` |
| Employment | Not unemployed |

## Interest calculation

Simple interest at **12% p.a.**:

`SI = (P × R × T) / (365 × 100)` where T = tenure in days  
`Total Repayment = P + SI`

## RBAC

| Role | Access |
|------|--------|
| Borrower | `/apply` only |
| Sales / Sanction / Disbursement / Collection | Own dashboard module |
| Admin | All modules |

Unauthorized API calls return **403**; missing/invalid JWT returns **401**.

## API overview

| Method | Route | Who |
|--------|-------|-----|
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/borrower/profile` | Borrower |
| POST | `/api/borrower/salary-slip` | Borrower |
| GET | `/api/borrower/calculate` | Public |
| POST | `/api/borrower/apply` | Borrower |
| GET | `/api/dashboard/sales/leads` | Sales, Admin |
| GET/POST | `/api/dashboard/sanction/loans...` | Sanction, Admin |
| GET/POST | `/api/dashboard/disbursement/loans...` | Disbursement, Admin |
| GET/POST | `/api/dashboard/collection/loans...` | Collection, Admin |

## Project structure

```
├── backend/src
│   ├── models/       User, Loan, Payment
│   ├── routes/       auth, borrower, dashboard
│   ├── middleware/   JWT, RBAC, multer upload
│   ├── utils/        BRE, loan math
│   └── scripts/      seed.ts
└── frontend/src
    ├── app/          pages (apply, dashboard modules)
    ├── context/      AuthProvider
    └── lib/          API client, types
```

## Submission checklist

- [ ] Public GitHub repo + add evaluator
- [ ] 3–5 min screen recording (borrower + full executive flow)
- [ ] Share seed credentials (above)
