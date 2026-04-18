# Devpost Alternative — Design Spec

**Date:** 2026-04-17
**Stack:** SvelteKit + Supabase (Postgres + Auth)
**Deployment:** Vercel (Node adapter)

---

## Overview

Minimalist open-source SaaS alternative to Devpost. Supports hackathon organizers creating events and attendees submitting projects. No judging/voting in v1 — submission and browsing only.

---

## Architecture

SvelteKit fullstack. All data fetching and mutations via server `load` functions and form actions. No separate API layer. Supabase client runs server-side only.

```
Browser → SvelteKit server (load/actions) → Supabase (Auth + Postgres)
```

Auth: Supabase OAuth (Google + GitHub). `hooks.server.ts` reads session cookie on every request and injects `locals.user`. Protected routes redirect to `/login` if no session.

---

## Data Model

```sql
-- Extended user profile (mirrors auth.users)
profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users,
  username   text UNIQUE NOT NULL,
  avatar_url text
)

-- Hackathon events
events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES profiles,
  name         text NOT NULL,
  description  text NOT NULL,
  date         date NOT NULL,
  join_code    char(8) UNIQUE NOT NULL,  -- random alphanumeric
  status       text NOT NULL DEFAULT 'open'  -- 'open' | 'closed'
)

-- Event membership (organizer + attendees)
event_members (
  event_id uuid REFERENCES events,
  user_id  uuid REFERENCES profiles,
  role     text NOT NULL,  -- 'organizer' | 'attendee'
  PRIMARY KEY (event_id, user_id)
)

-- Project submissions
projects (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     uuid NOT NULL REFERENCES events,
  name         text NOT NULL,
  description  text NOT NULL,
  video_url    text NOT NULL,
  github_url   text,
  demo_url     text,
  submitted_by uuid NOT NULL REFERENCES profiles,
  created_at   timestamptz DEFAULT now()
)

-- Project team members (must be event members)
project_members (
  project_id uuid REFERENCES projects,
  user_id    uuid REFERENCES profiles,
  PRIMARY KEY (project_id, user_id)
)
```

**Rules:**
- `join_code` = random 8-char alphanumeric, unique across all events
- Organizer auto-inserted into `event_members` with role `organizer` on event create
- Team members on a project must have joined the event (exist in `event_members` for that event)
- One project submission per attendee per event (enforced at app layer)

---

## Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Landing page |
| `/login` | Public | OAuth login (Google + GitHub) |
| `/dashboard` | Authenticated | User's events (organizer + attendee) |
| `/events/new` | Authenticated | Create event form |
| `/events/[id]` | Public | Project gallery for event |
| `/join` | Authenticated | Enter join code to become attendee |
| `/events/[id]/submit` | Attendee | Submit or edit project |
| `/events/[id]/manage` | Organizer | View all submissions, delete, close event |
| `/projects/[id]` | Public | Project detail page |

---

## Key Behaviors

**Profile creation (first login):**
- OAuth login creates `auth.users` record
- `profiles` row auto-created with `username` derived from OAuth display name (slugified, de-duped with numeric suffix if collision)
- No username prompt in v1 — can be edited later from dashboard

**Join flow:**
1. Attendee navigates to `/join`
2. Enters join code
3. If valid and event is open → inserted into `event_members` as attendee, redirect to `/events/[id]`
4. If already a member → redirect to `/events/[id]`

**Submit flow:**
1. Attendee navigates to `/events/[id]/submit`
2. If existing project → edit mode (pre-filled form)
3. Submits: name, description, video URL, optional github URL, optional demo URL, team members (search by username, must be event members)
4. Submission locked when event status = `closed`

**Organizer manage:**
- View all submitted projects
- Delete any project
- Toggle event status open ↔ closed

---

## Error Handling

| Scenario | Behavior |
|---|---|
| Invalid join code | Inline form error, no redirect |
| Join code valid but event closed | Inline form error: "This event is no longer accepting participants" |
| Attendee already submitted | Redirect to edit mode at `/events/[id]/submit` |
| Non-organizer hits `/manage` | 403 page |
| Non-attendee hits `/submit` | 403 page |
| OAuth failure | Redirect to `/login?error=oauth_failed` |
| Supabase errors | Generic 500 page, server-side log |

---

## Testing

Playwright e2e tests covering critical paths:
1. Create event (organizer flow)
2. Join event via join code (attendee flow)
3. Submit project
4. Organizer deletes submission
5. Organizer closes event

No unit tests in v1.

---

## Out of Scope (v1)

- Judging / voting
- File uploads (video is link only)
- Email notifications
- Public event discovery / search
- Custom event branding
