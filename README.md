# EventHub – Event Ticket Booking System


A full-stack event ticket booking platform built with **Test-Driven Development**.
Users discover, search and book event tickets; administrators manage events and seat inventory.
Overselling is prevented with PostgreSQL transactions and row-level locking.
Video link : https://youtu.be/mixUQgChJOs 

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router 6, Axios, Vite, responsive CSS |
| Backend | Node.js, TypeScript, Express, Zod validation |
| Database | PostgreSQL 16, Prisma ORM (migrations + transactions) |
| Auth | JWT access tokens, bcrypt password hashing, USER / ADMIN roles |
| Testing | Jest, Supertest (backend, real PostgreSQL), React Testing Library (frontend) |

---

## Features

**Authentication** – registration (name, unique email, password ≥ 8 chars), bcrypt hashing, login with JWT, protected APIs, logout, USER/ADMIN roles. Self-registration always creates a `USER`.

**Event discovery** – upcoming events only, with name, category, date/time, venue, price, available seats and image. Sold-out and started events are clearly marked and cannot be booked.

**Search & filters** – partial (case-insensitive) name search, venue, category, date range, min/max price, all combinable. Invalid date or price ranges return a clear validation error; empty results show a friendly message.

**Booking** – choose 1–20 tickets, live total calculation, confirmation dialog, persistent booking, seat decrement, ticket price snapshotted at booking time (`ticketPriceAtBooking`).

**My Bookings** – booking ID, event name/date/venue, ticket count, total, booking date and status (`CONFIRMED` / `CANCELLED`). Users only ever see their own bookings.

**Cancellation** – only the owner can cancel, only before the event starts, only once. Seats are restored in the same transaction.

**Admin** – dashboard, create / edit / delete events (unique event code), add seats. Events with booking history cannot be deleted, preserving history. All admin endpoints require the `ADMIN` role.

### Concurrency protection

Booking and cancellation run inside `prisma.$transaction` and lock the affected row with `SELECT ... FOR UPDATE`
(<code>backend/src/repositories/bookingRepository.ts</code>). Concurrent requests for the same event are serialized by PostgreSQL,
so availability is checked and decremented atomically. This is verified by tests that fire many simultaneous booking
requests for the last few seats and by racing cancellation requests.

---

## Project structure

```
backend/
  prisma/            schema.prisma, migrations, seed.ts
  src/
    config/          env + Prisma client
    controllers/     HTTP layer
    middleware/      authenticate, requireRole, error handler
    repositories/    data access, row locking
    services/        business logic and DTO mapping
    validators/      Zod schemas
    routes/          Express routers
    tests/           integration + unit tests
frontend/
  src/
    components/      reusable UI (EventCard, HeroSearch, CategoryTiles, CityCards, BookingModal, ...)
    context/         AuthContext
    hooks/           useAsync
    pages/           user pages + pages/admin
    services/        Axios API client and service wrappers
    utils/           formatting and validation helpers
    tests/           React Testing Library tests
  Dockerfile, nginx.conf
.github/workflows/   CI pipeline
docker-compose.yml   db + backend + frontend
screenshots/         UI screenshots
prompts/             AI conversation export
```

---

## Getting started

### Prerequisites

- Node.js 18+ (developed on Node 24) and npm
- PostgreSQL 14+ (or Docker)

### Option A – Docker Compose (one command)

```bash
cp .env.example .env    # set POSTGRES_PASSWORD, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up --build
```

- App: http://localhost:8080 (nginx serves the React build and proxies `/api` to the backend)
- API: http://localhost:4000/api
- The backend container applies migrations and seeds the admin user and sample events on start.
- `docker compose down -v` stops everything and deletes the database volume.

### Option B – Run locally

### 1. Database

Using Docker:

```bash
docker run -d --name eventpg -e POSTGRES_PASSWORD=<password> -p 5432:5432 postgres:16-alpine
docker exec eventpg psql -U postgres -c "CREATE DATABASE event_booking;"
docker exec eventpg psql -U postgres -c "CREATE DATABASE event_booking_test;"
```

### 2. Backend

```bash
cd backend
cp ../.env.example .env        # then edit DATABASE_URL, JWT_SECRET and ADMIN_* values
npm install
npx prisma migrate deploy      # or: npm run prisma:migrate (development)
npm run seed                   # creates the admin user from ADMIN_* env vars + sample events
npm run dev                    # http://localhost:4000
```

Environment variables (see `.env.example`):

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `4000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `TEST_DATABASE_URL` | Optional; database used by tests (defaults to local `event_booking_test`) |
| `JWT_SECRET` | Secret used to sign JWTs (required) |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `CORS_ORIGIN` | Comma-separated allowed origins |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seed script |

No credentials are committed; `.env` files are git-ignored.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173 (proxies /api to http://localhost:4000)
npm run build                  # production build in dist/
```

Set `VITE_API_PROXY` if the API runs somewhere other than `http://localhost:4000`.

Log in with the admin account from your `.env` to access the **Admin** area, or register a normal user.

---

## Running tests

```bash
cd backend && npm test               # 127 tests against a real PostgreSQL test database
cd backend && npm run test:coverage  # coverage report (thresholds enforced in jest.config.js)
cd frontend && npm test              # 138 React Testing Library tests
cd frontend && npm run test:coverage
```

The backend test suite migrates the test database automatically (`src/tests/globalSetup.ts`) and truncates tables between tests.

### Latest results

| Suite | Tests | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- | --- |
| Backend | 127 passed | **95.44%** | 85.07% | 97.80% | 95.73% |
| Frontend | 138 passed | **96.01%** | 87.66% | 96.41% | 97.34% |

Coverage thresholds are enforced: backend statements/functions/lines 80%, branches 70%; frontend statements/functions/lines 80%, branches 75%.

### Continuous integration

`.github/workflows/ci.yml` runs on every push to `main` and every pull request:

- **Backend job** – starts a PostgreSQL 16 service, then runs type checking, the full test suite with coverage, and the production build.
- **Frontend job** – runs the test suite with coverage and the production build.

### What is tested

- **Auth** – successful registration, hashed passwords, required fields, invalid email/short password, duplicate email, role cannot be self-assigned, login success, invalid credentials, missing/invalid/expired tokens.
- **Events** – admin create/update/delete, duplicate event code, required fields, add seats, non-admin rejection (403), unauthenticated rejection (401), upcoming-only listing, sold-out flag, event details, delete blocked by booking history.
- **Search** – partial name, venue, category, date range, price range, combined filters, empty results, invalid date and price ranges.
- **Booking** – single/multiple tickets, zero/negative/non-integer quantities, more than available, sold-out and started events, total calculation, price snapshot after price change, seat decrement, My Bookings isolation.
- **Concurrency** – many simultaneous requests for limited seats never oversell; seats never go negative.
- **Cancellation** – owner-only, already cancelled, event started, seat restoration, concurrent cancellation of the same booking restores seats once.
- **Frontend** – login/registration forms, event card states, search bar, filter validation, ticket quantity and total, booking confirmation, sold-out/past states, My Bookings rendering, cancellation confirmation, admin event management, protected and admin-only routing.

### TDD workflow

Each feature was built with Red → Green → Refactor and the Git history shows it: a `test:` commit adds failing tests
(RED), the following `feat:` commit makes them pass (GREEN), and `refactor:`/`style:` commits clean up. For example:

```
5eae3cb test: Add user registration and authentication tests      (RED)
7af1693 feat: Implement user registration and JWT authentication   (GREEN)
adcc46b test: Add ticket booking tests                             (RED)
62ab0c5 feat: Implement transactional ticket booking               (GREEN)
```

---

## API reference

All endpoints are prefixed with `/api`. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | Public | Health check |
| POST | `/auth/register` | Public | Register a user (`name`, `email`, `password`) |
| POST | `/auth/login` | Public | Log in, returns `{ token, user }` |
| GET | `/auth/me` | User | Current user profile |
| GET | `/events` | User | Upcoming events (`?includePast=true` for admins) |
| GET | `/events/search` | User | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| GET | `/events/:id` | User | Event details |
| POST | `/events` | Admin | Create event |
| PUT | `/events/:id` | Admin | Update event |
| DELETE | `/events/:id` | Admin | Delete event (409 if it has bookings) |
| POST | `/events/:id/add-seats` | Admin | Increase available seats (`{ seats }`) |
| POST | `/events/:id/book` | User | Book tickets (`{ tickets }`) |
| GET | `/bookings/me` | User | Current user's bookings |
| POST | `/bookings/:id/cancel` | User (owner) | Cancel a booking |

Errors use a consistent shape: `{ "message": "...", "errors": [{ "field": "...", "message": "..." }] }` with status codes
400 (validation), 401 (unauthenticated), 403 (forbidden), 404 (not found), 409 (conflict, e.g. sold out / duplicate).

---

## Screenshots

The UI uses a bright, image-first design: a dark photo hero with a large search box, colourful
"Explore by vibe" category tiles, emoji category tabs, image-led event cards with save buttons,
city shortcuts and a matching admin panel (welcome banner, coloured stat cards, events-by-category
chart and thumbnail table).

| | |
| --- | --- |
| Login ![Login](screenshots/01-login.png) | Event dashboard ![Dashboard](screenshots/04-event-dashboard.png) |
| Search results ![Search](screenshots/05-search-results.png) | Invalid price range ![Invalid range](screenshots/07-invalid-price-range.png) |
| Event details ![Details](screenshots/08-event-details.png) | Booking modal ![Booking](screenshots/09-booking-modal.png) |
| Booking confirmation ![Confirmation](screenshots/10-booking-confirmation.png) | My bookings ![My bookings](screenshots/11-my-bookings.png) |
| Cancel confirmation ![Cancel](screenshots/12-cancel-confirmation.png) | Admin dashboard ![Admin](screenshots/15-admin-dashboard.png) |
| Manage events ![Manage](screenshots/16-admin-manage-events.png) | Mobile ![Mobile](screenshots/19-mobile-dashboard.png) |

More in [`screenshots/`](screenshots).

---

## My AI Usage

**Tools used:** Devin (Cognition AI), an autonomous AI software engineer, working in a sandboxed VM with shell, editor and browser access.

**How AI was used**

- Read the PRD and turned it into a task plan (backend auth → events/search → booking/concurrency → cancellation → frontend → docs).
- Wrote the failing tests first for every feature, then the implementation, committing each RED and GREEN step separately.
- Generated the Prisma schema and migration, Express layers (controllers, services, repositories, validators), React components and pages, and the CSS.
- Diagnosed failures during development (e.g. a Zod generic typing issue in `parseOrThrow`, Babel 7/8 dependency conflicts, ambiguous accessible names in tests) and fixed them.
- Drove the running application with a browser automation script to capture the screenshots.
- Drafted this README.

**What was reviewed and decided deliberately**

- Concurrency strategy: pessimistic row locking (`SELECT ... FOR UPDATE`) inside a transaction rather than optimistic retries, because booking contention is high on popular events and locking gives a simple correctness argument.
- Ticket price is snapshotted on the booking so later price changes never alter past totals.
- Events with bookings cannot be deleted (409) to preserve booking history.
- Self-registration can never create an admin; admins are created by the seed script from environment variables.
- Tests run against a real PostgreSQL database instead of mocks so the locking behaviour is actually exercised.

**Impact on productivity**

AI made it possible to deliver the full stack with 245 automated tests in a single working session. The TDD discipline
kept the AI output honest: every behaviour is pinned by a test, so generated code that looked right but was wrong was
caught immediately. Human review is still recommended for production hardening (rate limiting, refresh tokens,
payment integration, deployment configuration).

All AI-assisted commits include a `Co-authored-by` trailer. The AI conversation is exported in [`prompts/`](prompts).
