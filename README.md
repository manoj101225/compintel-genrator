# CompIntel — Metadata-Driven AI App Generator

Welcome to **CompIntel**, a production-grade full-stack platform inspired by Base44 that instantly compiles JSON configurations into fully functional dynamic applications.

This platform dynamically generates:
- 📋 **Form Interfaces** (Zod-validated inputs with react-hook-form bindings)
- 📊 **Explorer Grids** (Sortable, paginated data tables with loading skeletons)
- 🔌 **RESTful CRUD APIs** (Strict validation and scoping boundaries)
- 🔒 **User Scoping** (Clerk Authentication integration with local dev bypass)
- 📁 **CSV Bulk Ingestion** (Papa Parse client-side parsers with row-by-row diagnostics)

---

## 🛠️ Technology Stack

- **Core**: Next.js App Router (v16+), React (v19), TypeScript
- **Styling**: Tailwind CSS (v4) with custom glassmorphic aesthetics
- **State Management**: Zustand (Global UI states), TanStack Query (API state caches)
- **Database Layer**: Prisma (v7.8.0), PostgreSQL (Neon) or SQLite (Local development)
- **Driver Adapters**: `@prisma/adapter-better-sqlite3` and `@prisma/adapter-pg`
- **Authentication**: Clerk SDK with Local Developer Bypass
- **Bulk Parser**: Papa Parse client-side parser
- **PWA Capabilities**: Resilient Service Worker request interception and offline fallbacks

---

## 🏗️ Architecture Design Decisions

### 1. Zero-DDL Migration Runtime Database
To support dynamic entities (e.g. students, sprint tasks, product logs) without executing high-risk dynamic SQL schema migrations at runtime, we implemented a robust two-table relational structure:
- `AppConfig`: Stores the active JSON metadata schema (version, title, fields list) scoped to a `userId`.
- `RuntimeRecord`: Stores row records inside a unified `Json` database column (`data`), indexed by `[userId, entity]` for sub-millisecond query lookups.

### 2. Extensible Component Registry Pattern
Rather than writing large, brittle `if-else` cascades, inputs map to a central registry (`src/components/runtime/FieldRegistry.tsx`). Unknown field types degrade gracefully to an `UnsupportedFieldFallback` warning without throwing rendering exceptions or crashing state loops.

### 3. Dynamic Zod Validation Compiler
Our recursive compiler (`src/lib/runtime/validation.ts`) generates executable Zod schemas in real-time. It intercepts empty inputs, normalizes types, and runs on both the **frontend** (client-side form validation) and the **backend** (REST CRUD payload validation).

### 4. Resilient Error Boundaries
Dynamic renderers are wrapped inside custom `<RuntimeErrorBoundary>` containers. If a user inputs a corrupted JSON config that triggers a React rendering exception, the error boundary intercepts it locally and renders an elegant diagnostic panel without bringing down the dashboard.

---

## 🚀 Getting Started (Zero-Config Boot)

We configured a dual-mode database driver adapter loading architecture that defaults to a local SQLite database (`dev.db`), enabling **instant zero-config boot** out-of-the-box!

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Synch Database & Generate Client (Prisma 7 Standard)
Prisma 7 uses a Rust-free TypeScript runtime that requires explicit driver adapters. Sync the local SQLite schema and compile the client into `src/generated/prisma/`:
```bash
# Synch database
npx prisma db push

# Generate client
npx prisma generate
```

### 3. Load Seed Data & Starter Template
Load the preconfigured **Student Manager** schema template and records:
```bash
npx tsx prisma/seed.ts
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to browse the platform!

---

## 🔒 Developer Authentication Bypass

Clerk requires active API credentials. To allow you to test all auth protections, scoping, and database inserts immediately without creating a Clerk account, we implemented a **Developer Bypass Mode**:
- Inside the root `.env` file, the flag `NEXT_PUBLIC_DEV_BYPASS_AUTH="true"` is active.
- When active, the middleware and auth session wrappers mock a secure login session for `dev_user_123`.
- To test with active Clerk credentials, simply add your publishable and secret keys to `.env` and set `NEXT_PUBLIC_DEV_BYPASS_AUTH="false"`.

---

## 🌏 Bilingual & PWA Implementations

- **Bilingual Switcher**: Toggle between English and Hindi instantly across navigations, buttons, actions, and empty states. Powered by Zustand dynamic dictionaries.
- **Installable PWA**: Standalone standalone manifest (`public/manifest.json`), standard pre-caching Service Worker (`public/sw.js`), custom 3D neon icons, and an offline fallback screen (`src/app/offline/page.tsx`) mapped to navigation failures.

---

## 🚢 Production Deployment (Vercel & Neon)

Ready to deploy to Vercel and Neon (PostgreSQL)?

### 1. Neon PostgreSQL Setup
1. Create a PostgreSQL project on Neon.
2. In `prisma/schema.prisma`, update the datasource provider to `postgresql`:
   ```prisma
   datasource db {
     provider = "postgresql"
   }
   ```
3. Set your connection string in `.env`:
   ```env
   DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
   ```
4. Regenerate client and sync Neon database:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

### 2. Vercel Configuration
1. Import the project repository to Vercel.
2. Configure the following environment variables on Vercel:
   - `DATABASE_URL` (Your Neon Postgres string)
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (Clerk Publishable Key)
   - `CLERK_SECRET_KEY` (Clerk Secret Key)
   - `NEXT_PUBLIC_DEV_BYPASS_AUTH` (Set to `false` for live Clerk)
3. Deploy! Vercel compiles the React/Next.js bundle, and the Prisma 7 driver adapter seamlessly connects to Neon at runtime.
