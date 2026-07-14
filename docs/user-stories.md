# jomlangkah — MVP User Stories

Scope confirmed 2026-07-14. Stack: Next.js (TS) + Tailwind/shadcn + Neon + Prisma + Clerk + Vercel.
Out of scope for this set: payments, email, mobile, race-day tools, i18n, org approval workflow.

---

## US-01 — Runner account (register / login)

As a runner, I want to register and log in with a secure account, so that I can join running events and manage my participation.

**Acceptance criteria**

```gherkin
Given I am a new visitor on the site
When I complete Clerk sign-up
Then I have an authenticated session and a local User profile linked to my Clerk user id

Given I already have an account
When I sign in with Clerk
Then I am returned to the app as an authenticated user

Given I am signed in
When I sign out
Then my session ends and protected dashboard routes are no longer accessible
```

---

## US-02 — Organization registration

As an event organizer, I want to register an organization on the platform, so that I can create and manage running events under that organization.

**Acceptance criteria**

```gherkin
Given I am a signed-in user
When I submit a valid organization registration form (name and required profile fields)
Then an Organization is created and I am recorded as an active member with org-admin capability for that organization

Given I am a signed-in user who already belongs to an organization
When I open the organization dashboard
Then I can see my organization and access org-only actions

Given I am not signed in
When I try to register an organization
Then I am prompted to sign in first
```

---

## US-03 — Create and manage events (organization)

As an organization admin, I want to create and manage running events, so that runners can discover and join my races.

**Acceptance criteria**

```gherkin
Given I am an active member of an organization
When I submit a valid new event form (title, date, location, distance or category, capacity, description, status)
Then the event is saved and listed under my organization

Given I own an event as an organization admin
When I edit allowed event fields and save
Then the public event detail reflects the updated information

Given I own a draft or published event
When I change its status (e.g. draft to published, or cancel)
Then the new status controls whether the event appears as joinable on the public site
```

---

## US-04 — Browse and view events (public)

As a runner, I want to browse and open running events, so that I can decide which race to join.

**Acceptance criteria**

```gherkin
Given there are published events in the database
When I visit the public events list
Then I see those events with key summary info (title, date, location)

Given a published event exists
When I open its detail page
Then I see full event information needed to decide to join

Given an event is draft or cancelled
When I browse as a public visitor
Then that event is not offered as an open joinable listing (unless explicitly allowed later)
```

---

## US-05 — Join an event (runner)

As a runner, I want to join a published event, so that I am registered as a participant for that race.

**Acceptance criteria**

```gherkin
Given I am signed in and a published event has remaining capacity
When I confirm join on the event detail page
Then a Registration is created for me and the participant count increases

Given I am already registered for an event
When I try to join the same event again
Then the system rejects a duplicate registration and explains that I am already joined

Given a published event is at full capacity
When I try to join
Then the system rejects the join and shows that the event is full

Given I am not signed in
When I try to join an event
Then I am prompted to sign in first
```

---

## US-06 — Organization dashboard (events and participants)

As an organization admin, I want a dashboard of my events and their participants, so that I can operate my races.

**Acceptance criteria**

```gherkin
Given I am an organization admin with one or more events
When I open the organization dashboard
Then I see my organization's events and basic stats per event (e.g. registration count vs capacity)

Given an event has registrations
When I open that event's participant list in the org dashboard
Then I see each participant's identifying info available from the platform (e.g. name/email from linked user profile)

Given I am signed in but not a member of any organization
When I try to open the organization dashboard
Then I am guided to register an organization or denied org-only views
```

---

## US-07 — Platform admin analytics dashboard

As a platform admin, I want an admin dashboard with basic analytics, so that I can monitor platform usage across organizations and events.

**Acceptance criteria**

```gherkin
Given I am a platform admin
When I open the admin dashboard
Then I see aggregate metrics including at least total users, total organizations, total events, and total registrations

Given events and registrations exist across organizations
When I view admin listings
Then I can see organizations and events at platform level (not only my own org)

Given I am a normal runner or org admin without platform admin role
When I request the admin dashboard URL
Then access is denied
```

---

## US-08 — Foundation deployability (scaffold + data + auth wiring)

As a developer, I want the app scaffolded with the agreed stack and environment wiring, so that the product can be developed and deployed on Vercel with Neon and Clerk.

**Acceptance criteria**

```gherkin
Given a clean checkout of the repository
When I install dependencies and configure env vars (Clerk keys, DATABASE_URL for Neon)
Then the Next.js app starts locally without stack errors

Given the Prisma schema defines User, Organization, Membership, Event, and Registration (with roles)
When migrations are applied against Neon
Then the database matches the schema and the app can read/write through Prisma

Given Clerk is configured
When a user signs up or signs in
Then protected routes respect authentication and local User rows can be synced or created from the Clerk user id
```
