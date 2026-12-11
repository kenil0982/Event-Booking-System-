# Devin session – Event Ticket Booking System

- **Tool:** Devin (Cognition AI)
- **Session:** https://app.devin.ai/sessions/5b1ac5d293244645927dbe0f28a533f7
- **Date:** 11 December 2026

---

## User prompt

> Make and full fill all requirements and push code directly into my repository and also make sure to TDD test which is important feature to do
>
> *Attachment:* `PRODUCT REQUIREMENTS DOCUMENT.docx` (Event Ticket Booking System assessment)

## Devin's acknowledgement

> Reading the PRD and your repo now; I'll build it with TDD and push to your repository.

---

## Plan produced by Devin

1. Set up monorepo + PostgreSQL + Prisma schema
2. Backend auth (TDD)
3. Backend events + search (TDD)
4. Backend booking + cancellation with concurrency (TDD)
5. Frontend React app + tests
6. README, AI usage docs, prompts, screenshots; push to `main`

---

## Session log

### 1. Environment and project setup
- Read the PRD (technology stack, functional requirements, mandatory test cases, 80% backend statement coverage, submission rules).
- Repository contained only `README.md`. Created `backend/` and `frontend/` folders, `.gitignore` and `.env.example`.
- `apt` PostgreSQL install was blocked by a held dpkg lock, so PostgreSQL 16 was started in Docker (`postgres:16-alpine`) with `event_booking` and `event_booking_test` databases.
- Designed the Prisma schema: `User`, `Event`, `Booking`, enums `Role { USER ADMIN }` and `BookingStatus { CONFIRMED CANCELLED }`, UUID ids, unique email and event code, decimal prices, indexes. Created the initial migration.
- Commit: `chore: Initialize project structure`.

### 2. Authentication – RED → GREEN
- **RED** `test: Add user registration and authentication tests` – registration success, bcrypt hash stored, role cannot be self-assigned, email normalisation, duplicate email, required/invalid fields, login success, wrong password, unknown email, missing/malformed/invalid/expired tokens, deleted user.
- **GREEN** `feat: Implement user registration and JWT authentication` – Zod validators, `authService` (bcrypt, JWT), `authenticate` and `requireRole` middleware, global error handler.
- Fixed a TypeScript error: `parseOrThrow` used `ZodSchema<T>`, which forces input and output types to match; changed to `parseOrThrow<S extends ZodTypeAny>(schema: S, data: unknown): z.output<S>` so transforming schemas type-check.

### 3. Events and search – RED → GREEN
- **RED** `test: Add event management and search tests` – admin CRUD, duplicate event code, required fields, invalid seat amounts, 401/403 protection, upcoming-only listing, sold-out flags, details, partial name / venue / category / date range / price range / combined search, empty results, invalid date and price ranges.
- **GREEN** `feat: Implement event management and search APIs` – event repository, service, controller and routes; deletion refused when the event has booking history (409).
- Simplified the ticket price validator to a two-decimal-places check.

### 4. Booking with concurrency – RED → GREEN
- **RED** `test: Add ticket booking tests` – single and multiple tickets, decimal totals, invalid quantities, more than available, sold out, past event, 404s, booking-time price preserved after price change, **simultaneous requests cannot oversell**.
- **GREEN** `feat: Implement transactional ticket booking` – `prisma.$transaction` + `SELECT ... FOR UPDATE` on the event row, availability check, seat decrement and booking insert in one transaction.

### 5. Cancellation – RED → GREEN
- **RED** `test: Add booking cancellation tests` – owner-only, event started, repeated cancellation, racing cancellations restore seats only once, seat restoration, status shown in My Bookings.
- **GREEN** `feat: Implement booking cancellation` – booking row locked with `FOR UPDATE`, seats restored and status updated atomically.
- `test: Cover error handling, DTO mappers and env config; add seed script` – extra unit tests and a seed script (admin from env vars, 8 sample events). Backend coverage: 95.44% statements, 127 tests. Pushed to `main`.

### 6. Frontend – RED → GREEN → REFACTOR
- Vite + React 18 + React Router 6 + Axios; Jest + React Testing Library.
- npm `ERESOLVE` error: Babel 8 packages conflicted with `babel-jest@29`; fixed by pinning `@babel/core@7`, `@babel/preset-env@7`, `@babel/preset-react@7`.
- **RED** `test: Add frontend component and utility tests` – login/registration forms, event card (sold out, past), search bar, filter validation, booking modal quantity/total, booking card, confirmation dialog, event form, navbar admin visibility, protected route.
- **GREEN** `feat: Build reusable frontend components`. Two tests initially failed because of ambiguous accessible names (the profile link and the admin link both read "Admin"; the sold-out badge and button both read "Sold out"). Fixed by labelling the profile link "Profile" and giving the disabled button an explicit `aria-label`.
- **RED** `test: Add frontend page and integration tests` – dashboard, search results, event details booking flow, confirmation, My Bookings cancellation, admin event management, login/register pages, admin-only routing.
- **GREEN** `feat: Add frontend pages, routing and admin interface`. One test leaked mock calls between tests; fixed with `clearMocks: true` in the Jest config.
- **REFACTOR** `style: Add responsive application styles`.

### 7. Verification and documentation
- Ran backend (`npm run dev`) and frontend (`npm run dev`) against the seeded database and drove the UI with a Playwright script through login, search, filters, invalid ranges, booking, confirmation, cancellation, profile, admin dashboard, event management, event creation and a mobile viewport; confirmed a normal user is redirected away from `/admin`.
- Visual fixes from the screenshots: emoji brand mark replaced, card image cropping, admin row actions, tablet filter layout.
- Wrote the README (setup, API, tests, coverage, screenshots, My AI Usage) and this export.

### 8. Follow-up prompt

> Yes go further

- Added tests for the admin create/edit pages, admin dashboard statistics, profile page, search-page navigation and the Axios client/service wrappers. Frontend statement coverage went from 81% to 95%, and an 80% coverage threshold is now enforced.
- Added a GitHub Actions CI pipeline (backend with a PostgreSQL service, frontend) running type checks, tests with coverage, and production builds.
- Added Dockerfiles, an nginx config and `docker-compose.yml`. Verified `docker compose up --build` starts the database, migrates and seeds, serves the app on port 8080 and proxies the API.

### Final results
- Backend: 127 tests passing, 95.44% statement coverage.
- Frontend: 118 tests passing, 95.52% statement coverage, production build succeeds.

Credentials used locally (`.env`) are not committed: database password, `JWT_SECRET` and the admin password are `<redacted>`.
