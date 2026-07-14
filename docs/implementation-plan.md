# jomlangkah MVP — Implementation Plan

Stories: `docs/user-stories.md` (US-01..US-08 confirmed).  
Branch: `feat/mvp-foundation`.

## Step 1 — Next.js scaffold (US-08 partial)

- Create Next.js App Router app (TS, Tailwind, ESLint, `src/`, `@/*`)
- Preserve `docs/` and git history
- **Verify:** `npm run build` succeeds (or `npm run dev` starts)

## Step 2 — shadcn/ui + base layout (US-08 partial)

- Init shadcn; add button, card, input, label, textarea, select, badge, table, form primitives as needed
- Root layout shell (nav placeholder)
- **Verify:** app renders home with shadcn component

## Step 3 — Prisma + Neon schema (US-08)

- Add Prisma; models: User, Organization, OrganizationMember, Event, Registration + enums
- `lib/prisma.ts` singleton
- `.env.example` with `DATABASE_URL`, Clerk keys
- **Verify:** `npx prisma validate` (migrate when `DATABASE_URL` available)

## Step 4 — Clerk auth + User sync (US-01, US-08)

- `@clerk/nextjs` provider, middleware, sign-in/up routes
- Ensure local User row on first authenticated hit (`clerkUserId`)
- **Verify:** protected route requires sign-in; user row creatable

## Step 5 — Org registration + membership (US-02)

- Form + server action to create Organization + OrganizationMember (ORG_ADMIN)
- **Verify:** signed-in user can create org and see membership

## Step 6 — Events CRUD for org (US-03, US-06 partial)

- Create/edit/status for events owned by member org
- **Verify:** org member creates published event; appears in org dashboard

## Step 7 — Public browse + join (US-04, US-05)

- Public list/detail; join action with auth, capacity, duplicate checks
- **Verify:** published events list; join creates Registration; full/duplicate blocked

## Step 8 — Org dashboard participants (US-06)

- Event list + registration count + participant table
- **Verify:** org admin sees participants for own events only

## Step 9 — Admin analytics (US-07)

- Platform admin gate (User.role = PLATFORM_ADMIN)
- Metrics: users, orgs, events, registrations + listings
- **Verify:** admin sees aggregates; non-admin denied

## Step 10 — README + env docs + smoke (US-08)

- Document setup (Neon, Clerk, Vercel)
- **Verify:** clean install path documented; build passes
