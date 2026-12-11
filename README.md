# BookEase — Multi-Tenant Booking System

A multi-tenant appointment booking SaaS where local businesses launch a branded `/b/[slug]` booking page in minutes and accept conflict-free appointments 24/7 without requiring customer accounts.

> **Live App:** [https://multi-tenant-booking-system-rose.vercel.app/](https://multi-tenant-booking-system-rose.vercel.app/)
> **Live Demo (Sunrise Salon):** [https://multi-tenant-booking-system-rose.vercel.app/b/demo-salon](https://multi-tenant-booking-system-rose.vercel.app/b/demo-salon) (or locally at `http://localhost:3000/b/demo-salon` after running `npm run db:seed`).

---

## Features

- **Multi-Tenant Workspaces & RBAC:** Users sign up with email/password or Google OAuth, create a workspace during onboarding (`/onboarding`), and manage it with `OWNER` or `STAFF` roles.
- **Public Booking Pages (No Customer Login):** Customers browse active services at `/b/[slug]`, pick a date and real-time available slot at `/b/[slug]/book`, and receive a confirmation page with an unguessable cancellation link.
- **DST-Safe Availability Engine:** Pure slot calculation (`src/lib/availability.ts`) converts tenant-local weekly hours into UTC intervals using the workspace's IANA timezone, accounting for service duration, cleanup buffers, `TimeOff` blocks, existing bookings, and a 60-minute minimum notice window.
- **Database-Enforced Double-Booking Protection:** Concurrent bookings for the same time slot are blocked at the PostgreSQL level with a `btree_gist` exclusion constraint—not just application-level checks.
- **Self-Service Cancellations:** Customers can cancel confirmed appointments via `/b/[slug]/cancel/[cancelToken]` up to 2 hours before the start time, immediately freeing the slot.
- **Transactional Email Confirmations:** Sends confirmation emails with local date/time, timezone, and cancel links via Gmail SMTP (Nodemailer) or Resend, wrapped so email failures never break a confirmed booking.
- **Owner & Staff Dashboard:**
  - **Overview (`/dashboard`):** Today's bookings, next 7 days, and active service counts.
  - **Bookings (`/dashboard/bookings`):** 10-per-page paginated list, status and date-range filters, `Recently updated` vs `Appointment date` sorting, and status actions (`Complete`, `No-Show`, `Cancel`).
  - **Services (`/dashboard/services`):** Owner-only service CRUD (`hrs`/`mins` duration input, buffer time, `Rs.` pricing) with soft deletes (`active = false`) to preserve historical bookings; read-only view for staff.
  - **Settings (`/dashboard/settings`):** Workspace name, IANA timezone, and transactional weekly working-hours editor.

---

## Tech Stack

| Technology | Why it was chosen |
| --- | --- |
| **Next.js 16** (App Router, Turbopack, Cache Components) | Server Components keep database reads on the server, Server Actions provide typed mutations, and `<Suspense>` enables clean streaming. |
| **TypeScript** (strict mode) | End-to-end type safety across Prisma models, Zod validators, Server Actions, and React components. |
| **PostgreSQL (Neon) + Prisma 7** (`@prisma/adapter-neon`) | Relational integrity, ACID transactions, and native PostgreSQL `btree_gist` exclusion constraints to prevent overlapping bookings. |
| **Better Auth** | Built-in email/password and Google OAuth with account linking and database-backed sessions. |
| **Tailwind CSS v4 + shadcn/ui + Lucide + Motion** | Consistent warm-stone and emerald design system with accessible UI primitives and subtle motion. |
| **Zod v4** | Runtime validation for every Server Action payload, form input, and URL query parameter. |
| **Nodemailer** | Flexible confirmation email delivery via Gmail SMTP, with safe no-op logging when unconfigured. |
| **Vitest** | Fast unit and DB-backed integration tests, including concurrency and cross-tenant isolation suites. |
| **GitHub Actions** | Automated CI running lint, typecheck, unit tests, and production builds on `main` and `dev`. |

---

## Architecture

The app follows a layered Next.js App Router structure where UI components never talk to the database directly:

```text
src/
├── app/
│   ├── (auth)/          # Login & signup pages
│   ├── b/[slug]/        # Public booking, confirmation, and cancel pages
│   ├── dashboard/       # Protected owner/staff workspace (bookings, services, settings)
│   └── actions/         # Server Actions (session/tenant checks + Zod validation)
├── lib/
│   ├── availability.ts  # Pure DST-safe slot engine (no DB access)
│   ├── slots.ts         # Loads tenant hours, bookings & time-off, then calls availability.ts
│   ├── booking.ts       # Transactional booking creation + cancel-token handling
│   ├── bookings.ts      # Paginated, sorted dashboard queries & status updates
│   ├── services.ts      # Tenant-scoped service CRUD
│   ├── settings.ts      # Workspace settings & transactional availability updates
│   ├── tenant.ts        # Session + DB membership guards (requireTenantMember / requireOwner)
│   ├── email.ts         # Non-blocking confirmation emails (Nodemailer / Resend)
│   └── validators/      # Zod schemas shared between actions and pages
prisma/
├── schema.prisma        # Multi-tenant data model (Tenant, Membership, Service, Availability, Booking)
├── migrations/          # SQL migrations incl. btree_gist overlap constraint
└── seed.ts              # Idempotent demo seed (Sunrise Salon / demo-salon)
```

- **Public requests (`/b/[slug]`):** Resolve the tenant by `slug`, compute available UTC slots from the owner's local weekly hours, and create bookings inside a database transaction guarded by PostgreSQL's exclusion constraint.
- **Dashboard requests (`/dashboard/*`):** Authenticate via Better Auth, resolve `tenantId` from the user's `Membership` row, validate inputs with Zod, and delegate to `src/lib/*`.

---

## Key Engineering Decisions

1. **Shared-Schema Multi-Tenancy with Strict Isolation**
   Every tenant-owned table (`Service`, `Customer`, `Booking`, `Membership`, `TimeOff`) includes `tenantId`. Dashboard pages and Server Actions derive `tenantId` exclusively from the authenticated user's database `Membership` via `requireTenantMember()`—never from request parameters—and every single-record lookup or mutation filters by both `id` and `tenantId`.

2. **UTC Storage + Local-Minute Weekly Hours**
   All booking timestamps (`startsAt`, `endsAt`) are stored in UTC. Weekly working hours (`Availability`) are stored as integer minutes from local midnight (`0`–`1440`) alongside `Tenant.timezone` (an IANA zone such as `Asia/Colombo` or `Europe/London`). The pure `getAvailableSlots` engine converts local windows to UTC using `Intl.DateTimeFormat`, keeping slot generation accurate across Daylight Saving Time transitions.

3. **Database-Level Double-Booking Prevention (`23P01`)**
   Rather than relying solely on check-then-insert logic, a PostgreSQL migration enables `btree_gist` and adds the `no_overlapping_bookings` exclusion constraint on `Booking`:
   ```sql
   EXCLUDE USING gist (
     "membershipId" WITH =,
     tsrange("startsAt", "endsAt", '[)') WITH &&
   )
   WHERE ("status" <> 'CANCELLED')
   ```
   Inside `createBooking`, the slot is re-validated in a transaction and inserted; if two requests race for the same slot, Postgres rejects the second with SQLSTATE `23P01`, which the app maps cleanly to `SLOT_TAKEN`. Cancelled bookings are excluded from the constraint so cancelled times become immediately re-bookable.

4. **Pooled vs. Direct Neon Connection URLs**
   `DATABASE_URL` points to Neon's pooled PgBouncer endpoint for `@prisma/adapter-neon` runtime queries in serverless functions, while `DIRECT_URL` points to Neon's direct (unpooled) endpoint in `prisma.config.ts` so Prisma migrations and DDL commands (`CREATE EXTENSION`, `EXCLUDE USING gist`) execute reliably.

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and populate the variables:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon Postgres **pooled** connection string used by the application runtime. |
| `DIRECT_URL` | Yes | Neon Postgres **direct** (unpooled) connection string used by Prisma migrations. |
| `AUTH_SECRET` | Yes | Secret key used by Better Auth to sign and encrypt session tokens. |
| `NEXT_PUBLIC_APP_URL` | Yes | Public base URL of the app (e.g. `http://localhost:3000` or your Vercel URL). |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID for Google Sign-In. |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret for Google Sign-In. |
| `SMTP_USER` | No | Gmail address for sending confirmation emails via Nodemailer. |
| `SMTP_PASS` | No | Gmail app password for Nodemailer SMTP. |
| `EMAIL_FROM` | No | Sender header for confirmation emails (e.g. `BookEase <you@gmail.com>`). |
| `RESEND_API_KEY` | No | Resend API key (used if Gmail SMTP credentials are not set). |

### 3. Run migrations and seed demo data

```bash
npx prisma migrate deploy
npm run db:seed
```

Seeding creates **Sunrise Salon** (`demo-salon`, `Asia/Colombo`) with 4 services and Mon–Sat `09:00–17:00` working hours, and is idempotent to re-run.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or [http://localhost:3000/b/demo-salon](http://localhost:3000/b/demo-salon) for the demo booking page).

---

## Testing & CI

Run the verification commands locally:

```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript (tsc --noEmit)
npm test            # Vitest unit & DB integration tests
npm run build       # prisma generate && next build
```

- **Database tests:** Integration tests (`src/lib/booking.test.ts`, `bookings.test.ts`, `services.test.ts`, `settings.test.ts`, `slots.test.ts`, `security-isolation.test.ts`, etc.) run against `DATABASE_URL` when configured and automatically skip via `describe.skipIf(!hasDb)` when `DATABASE_URL` is absent.
- **GitHub Actions CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes and pull requests to `main` and `dev`, executing `npm ci`, `npx prisma generate`, `npm run lint`, `npm run typecheck`, `npm test` (unit tests with DB tests skipped), and `npm run build` using non-secret placeholder environment values.

---

## Known Limitations

- **In-memory rate limiting:** Public booking and cancellation rate limiting (`src/lib/rate-limit.ts`) uses in-memory storage, which resets on serverless cold starts and is per-instance rather than globally shared.
- **Single-staff booking assignment:** Bookings currently assign to the workspace owner's membership; multi-staff scheduling UI and staff invite flows are not implemented yet.
- **Time-off & reminder cron UI:** The `TimeOff` table is respected by the slot engine, and `reminderSentAt` exists for future 24-hour reminders, but the dashboard UI for managing time-off and the cron handler are not yet built.
