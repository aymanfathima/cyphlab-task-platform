# CI/CD Explanation

The repository uses **GitHub Actions** with two independent workflows so the frontend and backend pipelines don't block each other. Both live in `.github/workflows/`.

## `backend-ci.yml`

Triggers on every push and pull request to `main` that touches `backend/**`.

1. **Checkout** the repository.
2. **Set up Node.js 20** with npm dependency caching keyed on `backend/package-lock.json`.
3. **Install dependencies** with `npm ci` (clean, reproducible install from the lockfile).
4. **Generate the Prisma client** (`npx prisma generate`) so the typed database client matches `schema.prisma`.
5. **Lint** with ESLint (`npm run lint`) — fails the build on lint errors.
6. **Apply migrations** (`npx prisma migrate deploy`) against a disposable **PostgreSQL 16 service container** spun up by GitHub Actions for the job, so tests run against a real Postgres instance rather than a mock.
7. **Run tests** (`npm test`, Jest + Supertest) covering health checks, request validation, and auth-protected route behavior.
8. **Boot check** — requires the server entry module to load without throwing, as a final smoke test.

Any failed step turns the workflow red and blocks the PR from looking mergeable at a glance (branch protection can be layered on top of this in the GitHub repo settings).

## `frontend-ci.yml`

Triggers on every push and pull request to `main` that touches `frontend/**`.

1. **Checkout** and **set up Node.js 20** with npm caching keyed on `frontend/package-lock.json`.
2. **Install dependencies** with `npm ci`.
3. **Lint** with Next.js's ESLint integration (catches unused vars, hook rule violations, `any` usage, etc).
4. **Type-check and build** with `next build`, which runs the full TypeScript compiler over the project and produces a production build — this is the strongest signal that the app is deployable, since it will fail on any type error, broken import, or invalid route.

## Why this shape

- **Separate workflows** mean a backend-only change doesn't wait on a frontend build and vice versa, and `paths:` filters avoid running either pipeline on unrelated changes (e.g. editing `docs/`).
- **A real Postgres service container** for backend CI catches migration and query errors that a mocked database would hide — directly reflecting one of the evaluation criteria ("basic testing and CI/CD implementation").
- **`npm ci` over `npm install`** guarantees the CI environment matches the committed lockfile exactly, avoiding "works on my machine" drift.
- **Lint + build as gates** are intentionally lightweight (no separate deploy step) since this is an internship assignment; the same steps are exactly what a production pipeline would run before handing off to a deploy job (Vercel for the frontend, Render/Railway for the backend), which is noted as a natural next step in the README.

## Extending this pipeline (not implemented, noted for completeness)

If this went further, the next additions would be: a `deploy` job gated on `workflow_run: success` that triggers Vercel/Render deploy hooks, Prisma migration status checks against the production database, and Dependabot for dependency updates.
