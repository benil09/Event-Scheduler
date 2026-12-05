<div align="center">

# 🗓️ EventScheduler

**Full-stack appointment scheduling & booking platform — built for speed, zero double-bookings, and instant Google Meet integration.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.8-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](./.github/workflows/deploy.yml)

[Live App (Vercel)](https://event-scheduler-tawny-nine.vercel.app) · [API Endpoints](#-api-endpoints) · [Quick Start](#-quick-start-local-development) · [CI/CD & Deployment](#-production-deployment--cicd)

</div>

---

## ✨ What's Inside

EventScheduler gives hosts a clean workspace to define their weekly availability, publish shareable booking links, and automatically generate **Google Calendar invites + Google Meet links** — while invitees book open slots in their own local timezone with **zero account required**.

### Core Capabilities

| Area | Highlights |
| :--- | :--- |
| 🎨 **Modern Themed UI** | React 19 + Vite + Tailwind CSS v4 + **shadcn / tweakcn** (`sage-garden`) global CSS variables in `frontend/src/index.css` — re-theme the entire app from one file. |
| 🔐 **Hybrid Host Auth** | **Email + Password + 6-digit OTP** staged in **Redis** (10-min TTL + MX DNS domain validation, zero unverified rows in Postgres) **and** **Google OAuth 2.0**. |
| 📹 **Google Calendar & Meet** | Automatically creates Google Calendar events (`conferenceDataVersion: 1`), persists the `meetLink` on the booking, and adds a one-click **Join Meet** button on upcoming bookings. |
| ⚡ **Concurrency-Safe Booking** | PostgreSQL row-level transaction locks (`SELECT ... FOR UPDATE`) guarantee atomic slot reservation with zero double-bookings. |
| 🌍 **Timezone-Aware Scheduling** | Slots are generated in the host's configured timezone via **Luxon**, stored in UTC, and filtered/rendered in the visitor's local timezone (past slots automatically excluded). |
| 📅 **Host Workspace** | Manage event types, weekly working hours, date exceptions/overrides, upcoming bookings, and cancel meetings via a custom confirmation modal. |
| 🔄 **Resilient Async Workflows** | **Temporal.io** orchestration (with automatic direct fallback when Temporal is disabled for lightweight deployments) for slot regeneration, emails, and calendar sync. |
| 🚀 **Automated CI/CD** | **GitHub Actions** runs backend/frontend lint & build checks, syncs to **AWS EC2** via SSH + `rsync`, rebuilds Docker, runs Prisma migrations, and verifies `/health`. |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    Browser["Browser (React + Vite + Tailwind v4)"] -->|HTTPS| Vercel["Vercel Edge (/api/* & /health proxy)"]
    Vercel -->|HTTP| Nginx["EC2 Nginx (:80)"]
    Nginx --> API["Express 5 API (:8000)"]
    API --> PG[("PostgreSQL (Prisma 7)")]
    API --> Redis[("Redis (OTP & OAuth Tokens)")]
    API -.->|Optional| Temporal["Temporal Server & Worker"]
    API -->|OAuth2| Google["Google Calendar & Meet API"]
    API -->|Async SMTP| Mail["Nodemailer (Gmail / MailHog)"]
```

---

## 🔄 Key Workflows

### 1. Host Signup & OTP Verification (Zero-Bloat Redis Staging)

```mermaid
sequenceDiagram
    autonumber
    actor Host
    participant API as Express API
    participant DNS as MX DNS Check
    participant Redis as Redis (10m TTL)
    participant DB as PostgreSQL
    participant Mail as SMTP Mailer

    Host->>API: POST /api/auth/signup (name, email, password)
    API->>DB: Verify email not already registered
    API->>DNS: Validate domain MX records
    API->>Redis: Store pending:signup:{email} + 6-digit OTP (EX 600)
    API--)Mail: Send OTP email asynchronously
    API-->>Host: 201 Created (OTP sent)
    Host->>API: POST /api/auth/verify-otp (email, otp)
    API->>Redis: Validate OTP & TTL
    API->>DB: Create verified User & delete Redis key
    API-->>Host: 200 OK (Authenticated)
```

### 2. Atomic Invitee Booking & Google Meet Creation

```mermaid
sequenceDiagram
    autonumber
    actor Invitee
    participant UI as PublicBookingPage
    participant API as Express API
    participant DB as PostgreSQL
    participant GCal as Google Calendar & Meet

    Invitee->>UI: Pick date & future slot (local timezone)
    UI->>API: POST /api/bookings
    API->>DB: BEGIN TX + SELECT ... FOR UPDATE (slot)
    alt Slot AVAILABLE & in future
        API->>DB: Mark slot BOOKED & create Booking
        API->>DB: COMMIT
        API-->>UI: 201 Created
        API->>GCal: Insert Calendar event + hangoutMeet
        GCal-->>API: Return eventId & hangoutLink
        API->>DB: Persist Booking.meetLink & calenderEventId
    else Slot already booked or past
        API->>DB: ROLLBACK
        API-->>UI: 400 / 409 Error
    end
```

---

## 🛠️ Tech Stack

<details>
<summary><strong>Click to expand full frontend, backend, and infrastructure stack</strong></summary>

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 | Fast SPA with route-level layouts (`PublicLayout`, `SidebarLayout`) |
| **Styling** | Tailwind CSS v4, shadcn / tweakcn (`sage-garden`) | CSS variable-driven theming in `frontend/src/index.css` |
| **State & HTTP** | Zustand 5, Axios, React Router 7 | Lightweight stores (`useUserStore`, `useEventStore`, `useBookingStore`, `useAvailabilityStore`) |
| **Backend** | Node.js 22, Express 5, TypeScript | Modular Routes → Controllers → Services → Repositories |
| **Database & ORM** | PostgreSQL 16, Prisma 7 (`@prisma/adapter-pg`) | Type-safe queries, migrations, and row-level locking |
| **Cache & Staging** | Redis 7 | Pending signup OTP storage & per-user Google OAuth refresh tokens |
| **Timezones** | Luxon | DST-safe slot generation in host timezone & UTC storage |
| **Integrations** | `googleapis`, `nodemailer`, Temporal.io | Google Calendar + Meet links, async HTML emails, durable workflows |
| **Deployment** | Vercel, AWS EC2, Docker Compose, Nginx, GitHub Actions | Automated CI/CD on push to `main` |

</details>

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **Node.js** `>= 20` (recommended **v22**)
- **Docker & Docker Compose** (for PostgreSQL, Redis, and optional Temporal/MailHog)

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the root directory:

```bash
cp .env.example .env
```

<details>
<summary><strong>Required & optional variables in <code>.env</code></strong></summary>

```env
PORT=8000
NODE_ENV=development
SLOT_GENERATION_DAYS=30

DATABASE_URL=postgresql://nil:Nilkamal09@localhost:5432/calenderly-db?schema=public
REDIS_URI=redis://127.0.0.1:6379

# Set false to run lightweight mode without Temporal
TEMPORAL_ENABLED=true
TEMPORAL_ADDRESS=localhost:7233
TEMPORAL_NAMESPACE=default
TEMPORAL_TASK_QUEUE=event-scheduler-task

# SMTP (MailHog locally or Gmail App Password in prod)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com

# Google OAuth 2.0 & Calendar
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/integrations/google/callback
GOOGLE_CALENDAR_ID=primary

FRONTEND_URL=http://localhost:5173
```

</details>

### 3. Start Services, Migrate & Run

```bash
# 1. Start PostgreSQL, Redis, Temporal, and MailHog
docker compose up -d

# 2. Install dependencies & run Prisma migrations
npm install
npm run prisma:all

# 3. Start Backend API (port 8000)
npm run dev

# 4. (Optional) Start Temporal Worker in another terminal
npm run dev:worker

# 5. Start Frontend Dev Server (port 5173)
cd frontend && npm install && npm run dev
```

---

## 🔌 API Endpoints

| Group | Base Route | Key Endpoints |
| :--- | :--- | :--- |
| **Health** | `/health` | `GET /health` |
| **Auth** | `/api/auth` | `POST /signup`, `POST /verify-otp`, `POST /resend-otp`, `POST /login`, `GET /me` |
| **Google OAuth** | `/api/auth/google`, `/api/integrations/google` | `GET /url`, `GET /callback` |
| **Users** | `/api/users` | `GET /`, `GET /:id`, `POST /createUser` |
| **Event Types** | `/api/event-types` | `GET /user/:userId`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` |
| **Availability** | `/api/availability` | `GET/POST/DELETE /rules`, `GET/POST/DELETE /exceptions` |
| **Bookings** | `/api/bookings` | `GET /host/:hostId`, `POST /`, `DELETE /:id` |
| **Public** | `/api/public` | `GET /users/:userId/event-types/:slug` |

---

## ☁️ Production Deployment & CI/CD

### Frontend (Vercel)
- Connected to `main` on GitHub; auto-builds `frontend/` on every push.
- [frontend/vercel.json](./frontend/vercel.json) proxies `/api/*` and `/health` to the AWS EC2 backend over HTTPS, eliminating mixed-content and CORS issues.

### Backend (AWS EC2 + Docker Compose)
- Uses [docker-compose.aws.yml](./docker-compose.aws.yml) optimized for AWS Free Tier (`t2.micro` / `t3.micro`, 1 GB RAM): runs Redis + Node API (`127.0.0.1:8000`) behind Nginx (`:80`) with external PostgreSQL (e.g. NeonDB).

### GitHub Actions Pipelines
- **[CI (.github/workflows/ci.yml)](./.github/workflows/ci.yml):** Runs on every push/PR to `main` — verifies `prisma generate && tsc` for the backend and `oxlint` + `vite build` for the frontend.
- **[Deploy (.github/workflows/deploy.yml)](./.github/workflows/deploy.yml):** Runs after CI passes on `main` — syncs backend files via SSH + `rsync`, rebuilds `event_scheduler_api`, runs `npx prisma migrate deploy`, prunes dangling images, and verifies `/health`.

<details>
<summary><strong>Required GitHub Repository Secrets for CD</strong></summary>

| Secret | Description |
| :--- | :--- |
| `EC2_HOST` | Public IPv4 or DNS of the EC2 instance |
| `EC2_USER` | SSH user (e.g. `ubuntu`) |
| `EC2_SSH_KEY` | Full PEM private key |
| `EC2_APP_DIR` | Absolute app path on EC2 (e.g. `/home/ubuntu/Event-Scheduler`) |

</details>

---

## 🎨 Customizing the Theme

All colors, typography, radii, and shadows are defined in **[frontend/src/index.css](./frontend/src/index.css)** using standard **shadcn / tweakcn** `:root` and `.dark` CSS variables mapped via `@theme inline`. Paste any tweakcn theme into `:root` and the entire UI updates automatically.
