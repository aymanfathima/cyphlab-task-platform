A role-based platform where **Administrators** manage users and system access, **Project Managers** create projects and assign work, and **Team Members** track and update the tasks assigned to them.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS, Axios, lucide-react |
| Backend | Node.js, Express, Prisma ORM, Zod validation, JWT + bcrypt |
| Database | PostgreSQL |
| CI/CD | GitHub Actions (separate backend/frontend pipelines) |

## Project structure

```
cyphlab-task-platform/
├── backend/            Express API (routes → controllers → Prisma)
│   ├── prisma/          schema.prisma, seed.js
│   ├── src/
│   │   ├── controllers/ business logic per resource
│   │   ├── middleware/  auth, RBAC, validation, error handling
│   │   ├── routes/      Express routers
│   │   ├── schemas/     Zod request-validation schemas
│   │   └── utils/       JWT helpers, ApiError, activity logging
│   └── tests/           Jest + Supertest
├── frontend/            Next.js app
│   └── src/
│       ├── app/          login, register, dashboard, projects, admin/users
│       ├── components/   AppShell (nav/layout), status/role badges
│       └── lib/          API client, auth context, shared types
├── docs/                 ERD, use case diagram, architecture diagram, API docs, Postman collection
└── .github/workflows/    CI pipelines
```

## Prerequisites

- Node.js 20+
- A PostgreSQL 14+ database (local install, Docker, or a free hosted instance — Neon/Supabase/Railway all work)

## 1. Backend setup

```bash
cd backend
cp .env.example .env
# edit .env: set DATABASE_URL to your Postgres connection string, and set a real JWT_SECRET

npm install
npx prisma migrate dev --name init   
npx prisma db seed                   
npm run dev                         
```

Health check: `GET http://localhost:5000/health` should return `{ "status": "ok" }`.

### Demo accounts (created by `npx prisma db seed`)

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@cyphlab.dev` | `Password123!` |
| Project Manager | `pm@cyphlab.dev` | `Password123!` |
| Team Member | `member1@cyphlab.dev` | `Password123!` |
| Team Member | `member2@cyphlab.dev` | `Password123!` |

## 2. Frontend setup

```bash
cd frontend

npm install
npm run dev    
```

Open `http://localhost:3000`, sign in with one of the demo accounts (or register a new Team Member account), and you'll land on a role-aware dashboard.
