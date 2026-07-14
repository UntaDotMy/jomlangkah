# jomlangkah

Running event management platform for organizers and runners.

**Stack:** Next.js (TypeScript) · Tailwind · shadcn-style UI · Neon Postgres · Prisma 7 (+ Neon adapter) · Clerk · Vercel

## Features (MVP)

- Runner sign-up / sign-in (Clerk)
- Organization registration
- Organization event create / edit / publish
- Public event browse + join (capacity + duplicate guards)
- Organization dashboard + participant list
- Platform admin analytics

See product stories in [`docs/user-stories.md`](docs/user-stories.md).

## Setup

### 1. Install

```bash
npm install
```

### 2. Environment

Copy `.env.example` to `.env.local` (and `.env` for Prisma CLI if needed):

```bash
cp .env.example .env.local
cp .env.example .env
```

Fill in:

| Variable | Source |
|----------|--------|
| `DATABASE_URL` | Neon connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk dashboard |
| `CLERK_SECRET_KEY` | Clerk dashboard |

### 3. Database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Promote a platform admin

1. Sign up via Clerk.
2. Open Prisma Studio: `npx prisma studio`
3. Set your `User.role` to `PLATFORM_ADMIN`.
4. Open `/admin`.

## Deploy (Vercel)

1. Import the GitHub repo in Vercel.
2. Add the same env vars (`DATABASE_URL`, Clerk keys).
3. Build command: `prisma generate && next build` (or use `postinstall`).
4. Run migrations against Neon (`prisma migrate deploy`) from CI or locally pointed at prod.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npx prisma studio` | Browse DB |

## Project layout

```
src/app/                 # routes (public, dashboard, admin, sign-in/up)
src/proxy.ts             # Next.js 16 proxy (Clerk session) — not middleware.ts
src/components/          # UI + forms
src/lib/                 # prisma (Neon adapter), auth helpers, server actions
prisma/schema.prisma     # data model
prisma.config.ts         # Prisma 7 datasource URL for migrations
docs/                    # stories + plan
```
