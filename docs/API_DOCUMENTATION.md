# API Documentation

Base URL (local): `http://localhost:5000/api`

All endpoints except `POST /auth/register`, `POST /auth/login`, and `GET /health` require an `Authorization: Bearer <token>` header. A ready-to-import Postman collection is at `docs/CyphLab-Task-Platform.postman_collection.json`.

Every response follows the same envelope:
```json
{ "success": true, "data": { } }
{ "success": false, "message": "Human-readable error", "details": [ ] }
```

## Roles & access summary

| Endpoint group | Admin | Project Manager | Team Member |
|---|---|---|---|
| Users (`/users`) | Full CRUD | — | — |
| Projects (`/projects`) | Full CRUD, any project | Create own, edit/delete managed projects | Read-only, own projects |
| Project members | Add/remove on any project | Add/remove on managed projects | — |
| Tasks (`/tasks`) | Full CRUD, any task | Create/edit/delete within managed projects | Read own tasks, update **status only** on assigned tasks |
| Comments | Any task in scope | Any task in scope | Any task in scope they belong to |
| Dashboard | Platform-wide stats | Stats for managed projects | Stats for own tasks/projects |

## Auth

### `POST /auth/register`
Public self-registration. Always creates a `TEAM_MEMBER` account (Admins upgrade roles later via `/users`).
```json
{ "name": "Malik Member", "email": "member1@cyphlab.dev", "password": "Password123!" }
```
Returns `{ user, token }`.

### `POST /auth/login`
```json
{ "email": "admin@cyphlab.dev", "password": "Password123!" }
```
Returns `{ user, token }`.

### `GET /auth/me`
Returns the authenticated user's profile.

## Users — `/users` (Admin only)

| Method | Path | Description |
|---|---|---|
| GET | `/users?role=&search=` | List users, optional role filter and name/email search |
| GET | `/users/:id` | Get a single user |
| POST | `/users` | Create a user with any role |
| PATCH | `/users/:id` | Update name, email, role, or `isActive` |
| DELETE | `/users/:id` | Delete a user |

The API blocks demoting or deleting the last remaining active Administrator, to avoid the platform being locked out.

## Projects — `/projects`

| Method | Path | Description |
|---|---|---|
| GET | `/projects` | List projects scoped to the caller's role |
| GET | `/projects/:id` | Get one project with members and tasks |
| POST | `/projects` | Create a project (PM creates for themselves; Admin must supply `managerId`) |
| PATCH | `/projects/:id` | Update a project |
| DELETE | `/projects/:id` | Delete a project |
| POST | `/projects/:id/members` | Add a Team Member (`{ userId }`) |
| DELETE | `/projects/:id/members/:userId` | Remove a member |

## Tasks — `/tasks`

| Method | Path | Description |
|---|---|---|
| GET | `/tasks?projectId=&status=&assigneeId=` | List tasks scoped to caller's role, with optional filters |
| GET | `/tasks/:id` | Get one task with comments |
| POST | `/tasks` | Create a task inside a project the caller manages |
| PATCH | `/tasks/:id` | Admin/PM can edit any field; a Team Member may only change `status` on tasks assigned to them |
| DELETE | `/tasks/:id` | Admin/PM only |
| POST | `/tasks/:id/comments` | Add a comment (`{ content }`) — any project member |

## Dashboard — `/dashboard`

`GET /dashboard` returns role-aware summary statistics: project count, task counts by status, (Admin-only) total user count, and the 10 most recent activity log entries visible to the caller.

## Error responses

| Status | Meaning |
|---|---|
| 400 | Validation failure (Zod) or invalid business rule (e.g. wrong project for assignee) |
| 401 | Missing/invalid/expired token, or wrong credentials |
| 403 | Authenticated but not permitted (wrong role or not the resource owner) |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, duplicate project membership) |
| 500 | Unexpected server error |

## Enumerations

- `Role`: `ADMIN`, `PROJECT_MANAGER`, `TEAM_MEMBER`
- `ProjectStatus`: `PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED`, `CANCELLED`
- `TaskStatus`: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`
- `TaskPriority`: `LOW`, `MEDIUM`, `HIGH`, `URGENT`
