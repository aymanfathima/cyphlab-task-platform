# TaskFlow — Project & Team Task Management Platform

Built for the CyphLab (Private) Limited Intern Full Stack Developer practical assignment.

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
├── docs/                 ERD, use case diagram, architecture diagram, API docs, Postman collection, reports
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
npx prisma migrate dev --name init   # creates tables
npx prisma db seed                   # optional: seeds demo accounts (see below)
npm run dev                          # starts the API on http://localhost:5000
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
cp .env.example .env.local
# edit .env.local if your API isn't on http://localhost:5000

npm install
npm run dev     # starts the app on http://localhost:3000
```

Open `http://localhost:3000`, sign in with one of the demo accounts (or register a new Team Member account), and you'll land on a role-aware dashboard.

## Running tests

```bash
cd backend
npm test
```

Backend tests run against the schema shape via request validation and route-protection checks; the full suite (including a live Postgres service container) also runs automatically in CI — see `docs/CI_CD_EXPLANATION.md`.

## Role-based access, in short

- **Administrator** — full access to every project and task, plus the only role that can manage user accounts and roles at `/admin/users`.
- **Project Manager** — creates projects (which they automatically manage), assigns Team Members to their own projects, and creates/edits/deletes tasks within those projects.
- **Team Member** — sees only the projects they've been added to and the tasks assigned to them; can update a task's **status** and add comments, but cannot edit task details, delete tasks, or manage membership.

Every one of these rules is enforced twice: once in Express middleware (`authorize(...)`) for route-level gating, and again inside each controller as a Prisma query scope or ownership check, so the API can't be tricked by guessing IDs.

## Documentation

- [`docs/ERD.svg`](docs/ERD.svg) — Entity Relationship Diagram
- [`docs/UseCaseDiagram.svg`](docs/UseCaseDiagram.svg) — Use Case Diagram
- [`docs/SystemArchitecture.svg`](docs/SystemArchitecture.svg) — System Architecture Diagram
- [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md) — full endpoint reference
- [`docs/CyphLab-Task-Platform.postman_collection.json`](docs/CyphLab-Task-Platform.postman_collection.json) — importable Postman collection
- [`docs/FEATURE_COMPLETION_REPORT.md`](docs/FEATURE_COMPLETION_REPORT.md) — requirement-by-requirement completion status and AI tool disclosure
- [`docs/CI_CD_EXPLANATION.md`](docs/CI_CD_EXPLANATION.md) — how the GitHub Actions pipelines work

## Deployment notes

- **Frontend** deploys cleanly to Vercel: set `NEXT_PUBLIC_API_URL` to the deployed backend's `/api` URL.
- **Backend** deploys to any Node host that supports a Postgres connection string (Render, Railway, Fly.io). Run `npx prisma migrate deploy` as part of the release step and set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN` (the deployed frontend origin) as environment variables.

## AI tool usage

This project was built with assistance from Claude (Anthropic). See the disclosure in [`docs/FEATURE_COMPLETION_REPORT.md`](docs/FEATURE_COMPLETION_REPORT.md#ai-tool-usage-disclosure) for exactly what it was used for.
