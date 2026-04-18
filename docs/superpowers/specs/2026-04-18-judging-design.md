# Judging System Design

## Goal

Allow hackathon organizers to add judges, define a scoring rubric, open/close a judging phase, and see a top-3 results view. Judges score each project 1–5 on each category the organizer defines.

## Architecture

Extends the existing SvelteKit + Supabase stack. Three new DB tables (`judge_invites`, `judge_categories`, `scores`), one expanded role constraint on `event_members`, and a four-state event lifecycle replacing the binary `open/closed` status. New routes: `/events/[id]/judge` (judge scoring UI). Existing manage dashboard gains Judges and Categories sections.

**Tech Stack:** SvelteKit (Svelte 5 runes), Supabase Postgres + RLS, `@supabase/ssr`, TypeScript, `marked` (already installed)

---

## Database

### Schema changes

**`events.status`** — expand check constraint from `('open','closed')` to:
```
('submissions_open', 'submissions_closed', 'judging_open', 'judging_closed')
```
Default value changes from `'open'` to `'submissions_open'`.

**`event_members.role`** — expand check constraint to include `'judge'`:
```
CHECK (role IN ('organizer', 'attendee', 'judge'))
```

### New tables

```sql
-- Pending judge invites for users who don't have an account yet
CREATE TABLE judge_invites (
  event_id   uuid NOT NULL REFERENCES events ON DELETE CASCADE,
  email      text NOT NULL,
  invited_at timestamptz DEFAULT now(),
  PRIMARY KEY (event_id, email)
);

-- Scoring rubric defined by the organizer per event
CREATE TABLE judge_categories (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events ON DELETE CASCADE,
  name     text NOT NULL,
  position int  NOT NULL DEFAULT 0
);

-- Judge scores: one row per (project, judge, category)
CREATE TABLE scores (
  project_id  uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
  judge_id    uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES judge_categories ON DELETE CASCADE,
  score       int  NOT NULL CHECK (score BETWEEN 1 AND 5),
  updated_at  timestamptz DEFAULT now(),
  PRIMARY KEY (project_id, judge_id, category_id)
);
```

### RLS policies

- `judge_invites`: organizer of the event can read/insert/delete; no other access
- `judge_categories`: anyone can read; organizer can insert/update/delete
- `scores`: judges can insert/update their own scores (while `judging_open`); organizer can read all scores for their event; judges cannot read other judges' scores

### Role conflict constraint

`event_members` has `PRIMARY KEY (event_id, user_id)` — one row per user per event, so a user holds exactly one role. Judges must not already be attendees (and vice versa). When adding a judge by email:
- If the resolved user already has `role = 'attendee'` in the event: return error "this user is already a participant — they cannot also be a judge"
- If the resolved user already has `role = 'judge'`: return error "already a judge"
- If the resolved user is the organizer: return error "organizer cannot be a judge"

---

## Event Lifecycle

States are strictly sequential. Only the organizer can advance or retreat (reopen submissions only).

| Current status | Allowed transitions |
|---|---|
| `submissions_open` | → `submissions_closed` |
| `submissions_closed` | → `submissions_open` (reopen) · → `judging_open` (requires ≥1 category) |
| `judging_open` | → `judging_closed` |
| `judging_closed` | — (terminal) |

The manage dashboard status panel shows the current state and only the valid next-action buttons.

---

## Judge Invite Flow

1. Organizer enters an email address in the manage dashboard and submits.
2. Server uses a **Supabase service-role client** to look up `auth.users` by email.
   - If found: add a row to `event_members` with `role = 'judge'` immediately.
   - If not found: insert `(event_id, email)` into `judge_invites`. Show as "pending".
3. On every login, the **auth callback** (`/auth/callback/+server.ts`) checks `judge_invites` for the user's email. Any matches are converted to `event_members` rows and deleted from `judge_invites`.
4. The service-role key is exposed as `SUPABASE_SERVICE_ROLE_KEY` env var (server-only, never client).

Organizer can remove a confirmed judge (deletes `event_members` row) or cancel a pending invite (deletes `judge_invites` row). Removing a judge does **not** delete their existing scores.

---

## Scoring Categories

Managed in the manage dashboard under an "scoring categories" section. Organizer can:
- Add a category by name
- Delete a category (cascades to all scores for that category)
- Reorder via up/down buttons (updates `position`)

At least one category must exist to transition to `judging_open`.

---

## Judge Scoring UI — `/events/[id]/judge`

Route guard: user must be an `event_member` with `role = 'judge'` for this event, and event status must be `judging_open`. Other states show a message ("judging is not open" / "judging has closed").

Page shows all submitted projects as a list. Each project links to `/events/[id]/judge/[projectId]`.

Project scoring page:
- Shows project name, description, video link
- One row per category: category name + five radio buttons (1–5)
- Pre-fills saved scores if the judge has already scored this project
- Submit saves all scores for this project at once (upsert)
- After saving, returns to the project list with a ✓ indicator

Judges see no other judges' scores at any time.

---

## Results

Visible only to the organizer on the manage dashboard, only when status is `judging_closed`.

Scoring: for each project, compute `AVG(score)` across all `(judge, category)` pairs. Rank descending. Ties broken by total score sum.

Display: top 3 projects in a highlighted panel on the manage page, showing rank (1/2/3), project name, and average score rounded to 2 decimal places. Below that, all projects in ranked order.

---

## New/Modified Files

| File | Change |
|---|---|
| `supabase/migrations/20260418000000_judging.sql` | New tables + updated constraints |
| `src/lib/types.ts` | Add `JudgeCategory`, `Score`, `JudgeInvite` types; update `Event.status` union |
| `src/lib/server/supabase-admin.ts` | Service-role client factory |
| `src/lib/server/db/judges.ts` | `addJudgeByEmail`, `removeJudge`, `getJudges`, `getPendingInvites`, `removePendingInvite`, `promoteInvites` |
| `src/lib/server/db/categories.ts` | `getCategories`, `addCategory`, `deleteCategory`, `reorderCategories` |
| `src/lib/server/db/scores.ts` | `getScoresForJudge`, `upsertScores`, `getResultsForOrganizer` |
| `src/routes/events/[id]/manage/+page.server.ts` | Add `addJudge`, `removeJudge`, `cancelInvite`, `addCategory`, `deleteCategory`, `reorderCategory`, `setStatus` (replace existing) actions |
| `src/routes/events/[id]/manage/+page.svelte` | Add Judges section, Categories section, Results section; update status panel |
| `src/routes/events/[id]/judge/+page.server.ts` | Load: auth + judge check + project list |
| `src/routes/events/[id]/judge/+page.svelte` | Project list with scoring progress indicators |
| `src/routes/events/[id]/judge/[projectId]/+page.server.ts` | Load: project + categories + existing scores; `score` action |
| `src/routes/events/[id]/judge/[projectId]/+page.svelte` | Scoring form |
| `src/routes/auth/callback/+server.ts` | Add `promoteInvites` call after successful login |
| `.env.example` | Document `SUPABASE_SERVICE_ROLE_KEY` |

---

## Error Handling

- Adding judge by email when already a judge: show "already a judge"
- Adding judge by email when already pending: show "invite already sent"
- Opening judging with no categories: server returns error "add at least one scoring category first"
- Judge tries to score when judging is not open: show informational message, no form
- Score out of range 1–5: server validates and returns `fail(400)`
