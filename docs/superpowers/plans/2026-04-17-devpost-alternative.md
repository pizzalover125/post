# Devpost Alternative Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimalist SaaS hackathon submission platform where organizers create events and attendees submit projects.

**Architecture:** SvelteKit fullstack (server `load` + form actions), Supabase for OAuth auth (Google + GitHub) and Postgres. All Supabase access is server-side only. No separate API layer.

**Tech Stack:** SvelteKit, TypeScript, Supabase (`@supabase/ssr`, `@supabase/supabase-js`), Tailwind CSS, Playwright (e2e tests), Vercel (deployment)

---

## File Map

| File | Purpose |
|---|---|
| `src/app.d.ts` | SvelteKit locals/page TypeScript types |
| `src/app.html` | HTML shell |
| `src/hooks.server.ts` | Inject Supabase client + session into every request |
| `src/lib/server/supabase.ts` | Server client + admin client factories |
| `src/lib/server/db/events.ts` | DB queries: events |
| `src/lib/server/db/projects.ts` | DB queries: projects |
| `src/lib/server/db/members.ts` | DB queries: event_members + project_members |
| `src/lib/server/db/profiles.ts` | DB queries: profiles |
| `src/lib/utils/join-code.ts` | Generate random 8-char alphanumeric join codes |
| `src/lib/types.ts` | Shared TypeScript interfaces |
| `src/routes/+layout.server.ts` | Pass session/user to all routes |
| `src/routes/+layout.svelte` | Root layout with nav |
| `src/routes/+page.svelte` | Landing page |
| `src/routes/login/+page.svelte` | OAuth login buttons |
| `src/routes/login/+page.server.ts` | OAuth redirect actions |
| `src/routes/auth/callback/+server.ts` | Supabase OAuth callback + profile auto-creation |
| `src/routes/auth/test-login/+server.ts` | Dev-only endpoint for Playwright test auth |
| `src/routes/logout/+server.ts` | Sign-out handler |
| `src/routes/dashboard/+page.svelte` | User's events |
| `src/routes/dashboard/+page.server.ts` | Load user's events |
| `src/routes/events/new/+page.svelte` | Create event form |
| `src/routes/events/new/+page.server.ts` | Create event action |
| `src/routes/events/[id]/+page.svelte` | Event project gallery |
| `src/routes/events/[id]/+page.server.ts` | Load event + projects |
| `src/routes/events/[id]/submit/+page.svelte` | Submit/edit project form |
| `src/routes/events/[id]/submit/+page.server.ts` | Submit/edit project actions |
| `src/routes/events/[id]/manage/+page.svelte` | Organizer dashboard |
| `src/routes/events/[id]/manage/+page.server.ts` | Delete project + toggle event status |
| `src/routes/join/+page.svelte` | Join code entry |
| `src/routes/join/+page.server.ts` | Process join code |
| `src/routes/projects/[id]/+page.svelte` | Project detail |
| `src/routes/projects/[id]/+page.server.ts` | Load project + team |
| `supabase/migrations/20260417000000_initial_schema.sql` | All tables + profile trigger |
| `tests/e2e/helpers.ts` | Test auth helper |
| `tests/e2e/organizer-flow.spec.ts` | Create event e2e |
| `tests/e2e/attendee-flow.spec.ts` | Join + submit e2e |
| `tests/e2e/manage-flow.spec.ts` | Delete + close event e2e |
| `playwright.config.ts` | Playwright config |
| `.env.example` | Required env vars |
| `.env.test` | Test env vars (local Supabase) |

---

## Task 1: Scaffold — Restore SvelteKit Files and Install Dependencies

**Files:**
- Restore: all deleted SvelteKit files via `git restore`
- Modify: `package.json`
- Create: `.env.example`, `tailwind.config.js`, `postcss.config.js`

- [ ] **Step 1: Restore deleted files**

```bash
git restore .
```

- [ ] **Step 2: Install Supabase, Tailwind, and Playwright packages**

```bash
npm install @supabase/supabase-js @supabase/ssr
npm install -D supabase tailwindcss postcss autoprefixer @playwright/test
npx tailwindcss init -p
npx playwright install chromium
```

- [ ] **Step 3: Configure Tailwind**

Edit `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

- [ ] **Step 4: Add Tailwind directives to global CSS**

Create `src/app.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 5: Update `src/app.html` to import global CSS**

Replace content of `src/app.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%sveltekit.assets%/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    %sveltekit.head%
  </head>
  <body data-sveltekit-preload-data="hover">
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

- [ ] **Step 6: Install Supabase CLI and initialize local project**

```bash
npx supabase init
```

This creates a `supabase/` directory with `config.toml`.

- [ ] **Step 7: Create `.env.example`**

Create `.env.example`:

```
PUBLIC_SUPABASE_URL=https://your-project.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

- [ ] **Step 8: Create `.env` for local development**

Copy `.env.example` to `.env` and fill in real values from your Supabase project dashboard (Settings → API).

For local dev, run `npx supabase start` and use the printed local URLs:
```bash
npx supabase start
# Copy the API URL and anon/service_role keys printed to .env
```

- [ ] **Step 9: Update `svelte.config.js` to use Vercel adapter**

```bash
npm install -D @sveltejs/adapter-vercel
```

Replace `svelte.config.js`:

```js
import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(),
  },
};

export default config;
```

- [ ] **Step 10: Verify app starts**

```bash
npm run dev
```

Expected: SvelteKit dev server running at `http://localhost:5173`

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: install dependencies and configure Tailwind + Supabase + Playwright"
```

---

## Task 2: Database Schema

**Files:**
- Create: `supabase/migrations/20260417000000_initial_schema.sql`

- [ ] **Step 1: Write migration**

Create `supabase/migrations/20260417000000_initial_schema.sql`:

```sql
-- Profiles: extends auth.users with username + avatar
CREATE TABLE profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username   text UNIQUE NOT NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- Events: hackathon events created by organizers
CREATE TABLE events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  name         text NOT NULL,
  description  text NOT NULL,
  date         date NOT NULL,
  join_code    char(8) UNIQUE NOT NULL,
  status       text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at   timestamptz DEFAULT now()
);

-- Event members: organizers and attendees
CREATE TABLE event_members (
  event_id uuid NOT NULL REFERENCES events ON DELETE CASCADE,
  user_id  uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  role     text NOT NULL CHECK (role IN ('organizer', 'attendee')),
  joined_at timestamptz DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);

-- Projects: submissions per event
CREATE TABLE projects (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     uuid NOT NULL REFERENCES events ON DELETE CASCADE,
  name         text NOT NULL,
  description  text NOT NULL,
  video_url    text NOT NULL,
  github_url   text,
  demo_url     text,
  submitted_by uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  created_at   timestamptz DEFAULT now()
);

-- Project members: team members (must be event members)
CREATE TABLE project_members (
  project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  PRIMARY KEY (project_id, user_id)
);

-- Indexes
CREATE INDEX ON events (organizer_id);
CREATE INDEX ON event_members (user_id);
CREATE INDEX ON projects (event_id);
CREATE INDEX ON projects (submitted_by);

-- Auto-create profile on new auth user
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  base_username text;
  final_username text;
  counter int := 0;
BEGIN
  base_username := lower(
    regexp_replace(
      coalesce(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
      '[^a-z0-9]', '_', 'g'
    )
  );
  final_username := base_username;

  LOOP
    EXIT WHEN NOT EXISTS (SELECT 1 FROM profiles WHERE username = final_username);
    counter := counter + 1;
    final_username := base_username || counter::text;
  END LOOP;

  INSERT INTO profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    final_username,
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;

-- profiles: anyone can read, only owner can update
CREATE POLICY "profiles_read_all" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- events: anyone can read, authenticated users can create
CREATE POLICY "events_read_all" ON events FOR SELECT USING (true);
CREATE POLICY "events_insert_auth" ON events FOR INSERT WITH CHECK (auth.uid() = organizer_id);
CREATE POLICY "events_update_organizer" ON events FOR UPDATE USING (auth.uid() = organizer_id);

-- event_members: members can read their event's members, authenticated can insert self
CREATE POLICY "event_members_read" ON event_members FOR SELECT USING (true);
CREATE POLICY "event_members_insert_self" ON event_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "event_members_delete_organizer" ON event_members FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM events WHERE events.id = event_id AND events.organizer_id = auth.uid()
  ));

-- projects: anyone can read, attendees of the event can insert/update their own
CREATE POLICY "projects_read_all" ON projects FOR SELECT USING (true);
CREATE POLICY "projects_insert_attendee" ON projects FOR INSERT WITH CHECK (
  auth.uid() = submitted_by AND
  EXISTS (SELECT 1 FROM event_members WHERE event_id = projects.event_id AND user_id = auth.uid())
);
CREATE POLICY "projects_update_own" ON projects FOR UPDATE USING (auth.uid() = submitted_by);
CREATE POLICY "projects_delete_organizer_or_owner" ON projects FOR DELETE USING (
  auth.uid() = submitted_by OR
  EXISTS (SELECT 1 FROM events WHERE events.id = event_id AND events.organizer_id = auth.uid())
);

-- project_members: anyone can read, project submitter can manage
CREATE POLICY "project_members_read_all" ON project_members FOR SELECT USING (true);
CREATE POLICY "project_members_insert_submitter" ON project_members FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_id AND projects.submitted_by = auth.uid())
);
CREATE POLICY "project_members_delete_submitter" ON project_members FOR DELETE USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_id AND projects.submitted_by = auth.uid())
);
```

- [ ] **Step 2: Apply migration to local Supabase**

```bash
npx supabase db push
```

Expected: `Applying migration 20260417000000_initial_schema.sql... done`

- [ ] **Step 3: Verify tables exist**

```bash
npx supabase db diff
```

Expected: no diff (schema matches migration).

- [ ] **Step 4: Commit**

```bash
git add supabase/
git commit -m "feat: add initial database schema with RLS"
```

---

## Task 3: Auth Infrastructure

**Files:**
- Create: `src/app.d.ts`
- Modify: `src/hooks.server.ts` (create if not exists)
- Create: `src/lib/server/supabase.ts`
- Create: `src/routes/auth/callback/+server.ts`
- Create: `src/routes/auth/test-login/+server.ts`

- [ ] **Step 1: Write `src/app.d.ts`**

```typescript
import type { Session, SupabaseClient, User } from '@supabase/supabase-js'

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient
      safeGetSession(): Promise<{ session: Session | null; user: User | null }>
    }
    interface PageData {
      session: Session | null
      user: User | null
    }
  }
}

export {}
```

- [ ] **Step 2: Write `src/lib/server/supabase.ts`**

```typescript
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public'
import { SUPABASE_SERVICE_ROLE_KEY } from '$env/static/private'
import type { Cookies } from '@sveltejs/kit'

export function createSupabaseServerClient(cookies: Cookies) {
  return createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookies.set(name, value, { ...options, path: '/' })
        })
      },
    },
  })
}

export function createSupabaseAdminClient() {
  return createClient(PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
```

- [ ] **Step 3: Write `src/hooks.server.ts`**

```typescript
import type { Handle } from '@sveltejs/kit'
import { createSupabaseServerClient } from '$lib/server/supabase'

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.supabase = createSupabaseServerClient(event.cookies)

  event.locals.safeGetSession = async () => {
    const { data: { session } } = await event.locals.supabase.auth.getSession()
    if (!session) return { session: null, user: null }
    const { data: { user }, error } = await event.locals.supabase.auth.getUser()
    if (error) return { session: null, user: null }
    return { session, user }
  }

  return resolve(event, {
    filterSerializedResponseHeaders: (name) =>
      name === 'content-range' || name === 'x-supabase-api-version',
  })
}
```

- [ ] **Step 4: Write `src/routes/auth/callback/+server.ts`**

```typescript
import { redirect } from '@sveltejs/kit'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ url, locals: { supabase } }) => {
  const code = url.searchParams.get('code')
  const next = url.searchParams.get('next') ?? '/dashboard'

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) redirect(303, next)
  }

  redirect(303, '/login?error=oauth_failed')
}
```

- [ ] **Step 5: Write `src/routes/auth/test-login/+server.ts`**

This endpoint exists only for Playwright tests. It creates/signs in a test user, setting session cookies.

```typescript
import { dev } from '$app/environment'
import { error, json } from '@sveltejs/kit'
import { createSupabaseAdminClient } from '$lib/server/supabase'
import type { RequestHandler } from './$types'

export const POST: RequestHandler = async ({ request, locals: { supabase } }) => {
  if (!dev) error(404)

  const { email } = await request.json()
  const admin = createSupabaseAdminClient()

  await admin.auth.admin.createUser({
    email,
    password: 'test-password-123',
    email_confirm: true,
    user_metadata: { full_name: email.split('@')[0] },
  })

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: 'test-password-123',
  })

  if (signInError) error(500, signInError.message)

  return json({ ok: true })
}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npx svelte-check --tsconfig ./tsconfig.json
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add src/
git commit -m "feat: add Supabase auth infrastructure (hooks, callback, test-login)"
```

---

## Task 4: Shared Types and DB Helper Functions

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/utils/join-code.ts`
- Create: `src/lib/server/db/events.ts`
- Create: `src/lib/server/db/projects.ts`
- Create: `src/lib/server/db/members.ts`
- Create: `src/lib/server/db/profiles.ts`

- [ ] **Step 1: Write `src/lib/types.ts`**

```typescript
export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  created_at: string
}

export interface Event {
  id: string
  organizer_id: string
  name: string
  description: string
  date: string
  join_code: string
  status: 'open' | 'closed'
  created_at: string
}

export interface EventMember {
  event_id: string
  user_id: string
  role: 'organizer' | 'attendee'
  joined_at: string
}

export interface Project {
  id: string
  event_id: string
  name: string
  description: string
  video_url: string
  github_url: string | null
  demo_url: string | null
  submitted_by: string
  created_at: string
}

export interface ProjectMember {
  project_id: string
  user_id: string
}
```

- [ ] **Step 2: Write `src/lib/utils/join-code.ts`**

```typescript
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateJoinCode(): string {
  let code = ''
  const array = new Uint8Array(8)
  crypto.getRandomValues(array)
  for (const byte of array) {
    code += CHARS[byte % CHARS.length]
  }
  return code
}
```

- [ ] **Step 3: Write `src/lib/server/db/events.ts`**

```typescript
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Event } from '$lib/types'

export async function getEvent(supabase: SupabaseClient, id: string): Promise<Event | null> {
  const { data } = await supabase.from('events').select('*').eq('id', id).single()
  return data
}

export async function getEventByJoinCode(supabase: SupabaseClient, joinCode: string): Promise<Event | null> {
  const { data } = await supabase.from('events').select('*').eq('join_code', joinCode).single()
  return data
}

export async function getUserEvents(supabase: SupabaseClient, userId: string): Promise<{
  asOrganizer: Event[]
  asAttendee: Event[]
}> {
  const { data: memberships } = await supabase
    .from('event_members')
    .select('event_id, role, events(*)')
    .eq('user_id', userId)

  const asOrganizer: Event[] = []
  const asAttendee: Event[] = []

  for (const m of memberships ?? []) {
    const event = (m as any).events as Event
    if (m.role === 'organizer') asOrganizer.push(event)
    else asAttendee.push(event)
  }

  return { asOrganizer, asAttendee }
}

export async function createEvent(
  supabase: SupabaseClient,
  params: { organizerId: string; name: string; description: string; date: string; joinCode: string }
): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .insert({
      organizer_id: params.organizerId,
      name: params.name,
      description: params.description,
      date: params.date,
      join_code: params.joinCode,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function addOrganizerToEvent(supabase: SupabaseClient, eventId: string, userId: string) {
  await supabase.from('event_members').insert({ event_id: eventId, user_id: userId, role: 'organizer' })
}

export async function setEventStatus(supabase: SupabaseClient, eventId: string, status: 'open' | 'closed') {
  const { error } = await supabase.from('events').update({ status }).eq('id', eventId)
  if (error) throw new Error(error.message)
}
```

- [ ] **Step 4: Write `src/lib/server/db/projects.ts`**

```typescript
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Project } from '$lib/types'

export async function getProject(supabase: SupabaseClient, id: string): Promise<Project | null> {
  const { data } = await supabase.from('projects').select('*').eq('id', id).single()
  return data
}

export async function getEventProjects(supabase: SupabaseClient, eventId: string): Promise<Project[]> {
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function getAttendeeProject(
  supabase: SupabaseClient,
  eventId: string,
  userId: string
): Promise<Project | null> {
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('event_id', eventId)
    .eq('submitted_by', userId)
    .maybeSingle()
  return data
}

export async function upsertProject(
  supabase: SupabaseClient,
  params: {
    id?: string
    eventId: string
    submittedBy: string
    name: string
    description: string
    videoUrl: string
    githubUrl?: string
    demoUrl?: string
  }
): Promise<Project> {
  const payload = {
    event_id: params.eventId,
    submitted_by: params.submittedBy,
    name: params.name,
    description: params.description,
    video_url: params.videoUrl,
    github_url: params.githubUrl || null,
    demo_url: params.demoUrl || null,
  }

  if (params.id) {
    const { data, error } = await supabase
      .from('projects')
      .update(payload)
      .eq('id', params.id)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return data
  } else {
    const { data, error } = await supabase.from('projects').insert(payload).select().single()
    if (error) throw new Error(error.message)
    return data
  }
}

export async function deleteProject(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
```

- [ ] **Step 5: Write `src/lib/server/db/members.ts`**

```typescript
import type { SupabaseClient } from '@supabase/supabase-js'
import type { EventMember, Profile } from '$lib/types'

export async function getEventMembership(
  supabase: SupabaseClient,
  eventId: string,
  userId: string
): Promise<EventMember | null> {
  const { data } = await supabase
    .from('event_members')
    .select('*')
    .eq('event_id', eventId)
    .eq('user_id', userId)
    .maybeSingle()
  return data
}

export async function addAttendee(supabase: SupabaseClient, eventId: string, userId: string) {
  const { error } = await supabase
    .from('event_members')
    .insert({ event_id: eventId, user_id: userId, role: 'attendee' })
  if (error) throw new Error(error.message)
}

export async function getEventAttendees(supabase: SupabaseClient, eventId: string): Promise<Profile[]> {
  const { data } = await supabase
    .from('event_members')
    .select('profiles(*)')
    .eq('event_id', eventId)
    .eq('role', 'attendee')
  return (data ?? []).map((m: any) => m.profiles as Profile)
}

export async function getProjectMembers(supabase: SupabaseClient, projectId: string): Promise<Profile[]> {
  const { data } = await supabase
    .from('project_members')
    .select('profiles(*)')
    .eq('project_id', projectId)
  return (data ?? []).map((m: any) => m.profiles as Profile)
}

export async function setProjectMembers(
  supabase: SupabaseClient,
  projectId: string,
  userIds: string[]
) {
  await supabase.from('project_members').delete().eq('project_id', projectId)
  if (userIds.length > 0) {
    const rows = userIds.map((uid) => ({ project_id: projectId, user_id: uid }))
    const { error } = await supabase.from('project_members').insert(rows)
    if (error) throw new Error(error.message)
  }
}
```

- [ ] **Step 6: Write `src/lib/server/db/profiles.ts`**

```typescript
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Profile } from '$lib/types'

export async function getProfile(supabase: SupabaseClient, id: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', id).single()
  return data
}

export async function searchProfilesByUsername(
  supabase: SupabaseClient,
  query: string,
  limit = 10
): Promise<Profile[]> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .ilike('username', `%${query}%`)
    .limit(limit)
  return data ?? []
}
```

- [ ] **Step 7: Verify TypeScript compiles**

```bash
npx svelte-check --tsconfig ./tsconfig.json
```

Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add src/lib/
git commit -m "feat: add shared types, join-code util, and DB helper functions"
```

---

## Task 5: Root Layout and Login Page

**Files:**
- Create: `src/routes/+layout.server.ts`
- Create: `src/routes/+layout.svelte`
- Create: `src/routes/login/+page.server.ts`
- Create: `src/routes/login/+page.svelte`

- [ ] **Step 1: Write `src/routes/+layout.server.ts`**

```typescript
import type { LayoutServerLoad } from './$types'

export const load: LayoutServerLoad = async ({ locals: { safeGetSession } }) => {
  const { session, user } = await safeGetSession()
  return { session, user }
}
```

- [ ] **Step 2: Write `src/routes/+layout.svelte`**

```svelte
<script lang="ts">
  import '../app.css'
  import type { LayoutData } from './$types'

  export let data: LayoutData
</script>

<nav class="border-b px-6 py-3 flex items-center justify-between">
  <a href="/" class="font-semibold text-lg">HackSubmit</a>
  <div class="flex gap-4 items-center">
    {#if data.user}
      <a href="/dashboard" class="text-sm">Dashboard</a>
      <form method="POST" action="/logout">
        <button type="submit" class="text-sm text-gray-500">Sign out</button>
      </form>
    {:else}
      <a href="/login" class="text-sm">Sign in</a>
    {/if}
  </div>
</nav>

<main class="max-w-4xl mx-auto px-6 py-8">
  <slot />
</main>
```

- [ ] **Step 3: Write `src/routes/logout/+server.ts`**

Create `src/routes/logout/+server.ts`:

```typescript
import { redirect } from '@sveltejs/kit'
import type { RequestHandler } from './$types'

export const POST: RequestHandler = async ({ locals: { supabase } }) => {
  await supabase.auth.signOut()
  redirect(303, '/')
}
```

- [ ] **Step 4: Write `src/routes/login/+page.server.ts`**

```typescript
import { redirect } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { PUBLIC_SUPABASE_URL } from '$env/static/public'

export const load: PageServerLoad = async ({ locals: { safeGetSession }, url }) => {
  const { user } = await safeGetSession()
  if (user) redirect(303, '/dashboard')
  return { error: url.searchParams.get('error') }
}

export const actions: Actions = {
  google: async ({ locals: { supabase }, url }) => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${url.origin}/auth/callback` },
    })
    if (error) redirect(303, '/login?error=oauth_failed')
    redirect(303, data.url)
  },
  github: async ({ locals: { supabase }, url }) => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${url.origin}/auth/callback` },
    })
    if (error) redirect(303, '/login?error=oauth_failed')
    redirect(303, data.url)
  },
}
```

- [ ] **Step 5: Write `src/routes/login/+page.svelte`**

```svelte
<script lang="ts">
  import type { PageData } from './$types'
  export let data: PageData
</script>

<svelte:head><title>Sign in — HackSubmit</title></svelte:head>

<div class="max-w-sm mx-auto mt-16">
  <h1 class="text-2xl font-bold mb-2">Sign in</h1>
  <p class="text-gray-500 mb-8">Use your Google or GitHub account.</p>

  {#if data.error}
    <p class="text-red-600 text-sm mb-4">Authentication failed. Please try again.</p>
  {/if}

  <div class="flex flex-col gap-3">
    <form method="POST" action="?/google">
      <button
        type="submit"
        class="w-full border rounded px-4 py-2 text-sm font-medium hover:bg-gray-50"
      >
        Continue with Google
      </button>
    </form>

    <form method="POST" action="?/github">
      <button
        type="submit"
        class="w-full border rounded px-4 py-2 text-sm font-medium hover:bg-gray-50"
      >
        Continue with GitHub
      </button>
    </form>
  </div>
</div>
```

- [ ] **Step 6: Verify dev server renders login page**

```bash
npm run dev
```

Navigate to `http://localhost:5173/login`. Expect two sign-in buttons.

- [ ] **Step 7: Commit**

```bash
git add src/routes/
git commit -m "feat: add root layout, login page, and sign-out"
```

---

## Task 6: Playwright Setup

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/helpers.ts`
- Create: `.env.test`

- [ ] **Step 1: Write `playwright.config.ts`**

```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
```

- [ ] **Step 2: Write `tests/e2e/helpers.ts`**

```typescript
import type { Page } from '@playwright/test'

export async function loginAs(page: Page, email: string): Promise<void> {
  await page.request.post('/auth/test-login', {
    data: { email },
  })
  await page.reload()
}

export async function logout(page: Page): Promise<void> {
  await page.request.post('/logout')
  await page.reload()
}
```

- [ ] **Step 3: Create `.env.test`**

```
PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
PUBLIC_SUPABASE_ANON_KEY=<local-anon-key-from-supabase-start>
SUPABASE_SERVICE_ROLE_KEY=<local-service-role-key-from-supabase-start>
```

Fill in the keys printed by `npx supabase start`.

- [ ] **Step 4: Verify Playwright can start**

```bash
npx playwright test --list
```

Expected: lists 0 tests (no test files yet), no errors.

- [ ] **Step 5: Commit**

```bash
git add playwright.config.ts tests/ .env.test
git commit -m "chore: add Playwright config and test auth helper"
```

---

## Task 7: Landing Page

**Files:**
- Modify: `src/routes/+page.svelte`

- [ ] **Step 1: Write landing page**

Replace `src/routes/+page.svelte`:

```svelte
<svelte:head><title>HackSubmit — Hackathon Project Submissions</title></svelte:head>

<div class="text-center mt-16">
  <h1 class="text-4xl font-bold mb-4">Submit your hackathon project</h1>
  <p class="text-gray-500 text-lg mb-8 max-w-md mx-auto">
    The minimalist platform for hackathon organizers and participants.
  </p>
  <div class="flex gap-4 justify-center">
    <a
      href="/login"
      class="bg-black text-white px-6 py-2 rounded text-sm font-medium hover:bg-gray-800"
    >
      Get started
    </a>
    <a
      href="/join"
      class="border px-6 py-2 rounded text-sm font-medium hover:bg-gray-50"
    >
      Join an event
    </a>
  </div>
</div>
```

- [ ] **Step 2: Verify landing page renders**

```bash
npm run dev
```

Navigate to `http://localhost:5173`. Expect heading and two buttons.

- [ ] **Step 3: Commit**

```bash
git add src/routes/+page.svelte
git commit -m "feat: add landing page"
```

---

## Task 8: Dashboard

**Files:**
- Create: `src/routes/dashboard/+page.server.ts`
- Create: `src/routes/dashboard/+page.svelte`
- Create: `tests/e2e/dashboard.spec.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/e2e/dashboard.spec.ts`:

```typescript
import { test, expect } from '@playwright/test'
import { loginAs } from './helpers'

test('dashboard shows user events', async ({ page }) => {
  await loginAs(page, 'dash-user@test.com')
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await expect(page.getByText('Your events as organizer')).toBeVisible()
  await expect(page.getByText('Your events as attendee')).toBeVisible()
})

test('unauthenticated user redirected from dashboard', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page).toHaveURL('/login')
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx playwright test tests/e2e/dashboard.spec.ts
```

Expected: FAIL — route `/dashboard` returns 404 or unexpected content.

- [ ] **Step 3: Write `src/routes/dashboard/+page.server.ts`**

```typescript
import { redirect } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { getUserEvents } from '$lib/server/db/events'

export const load: PageServerLoad = async ({ locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const events = await getUserEvents(supabase, user.id)
  return { events }
}
```

- [ ] **Step 4: Write `src/routes/dashboard/+page.svelte`**

```svelte
<script lang="ts">
  import type { PageData } from './$types'
  export let data: PageData
</script>

<svelte:head><title>Dashboard — HackSubmit</title></svelte:head>

<div class="flex items-center justify-between mb-8">
  <h1 class="text-2xl font-bold">Dashboard</h1>
  <a
    href="/events/new"
    class="bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800"
  >
    Create event
  </a>
</div>

<section class="mb-8">
  <h2 class="text-lg font-semibold mb-4">Your events as organizer</h2>
  {#if data.events.asOrganizer.length === 0}
    <p class="text-gray-400 text-sm">No events yet. <a href="/events/new" class="underline">Create one.</a></p>
  {:else}
    <ul class="space-y-2">
      {#each data.events.asOrganizer as event}
        <li class="border rounded p-4 flex items-center justify-between">
          <div>
            <a href="/events/{event.id}" class="font-medium hover:underline">{event.name}</a>
            <p class="text-sm text-gray-500">{event.date} · {event.status}</p>
          </div>
          <a href="/events/{event.id}/manage" class="text-sm text-gray-500 hover:underline">Manage</a>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<section>
  <h2 class="text-lg font-semibold mb-4">Your events as attendee</h2>
  {#if data.events.asAttendee.length === 0}
    <p class="text-gray-400 text-sm">Not in any events yet. <a href="/join" class="underline">Join one.</a></p>
  {:else}
    <ul class="space-y-2">
      {#each data.events.asAttendee as event}
        <li class="border rounded p-4 flex items-center justify-between">
          <div>
            <a href="/events/{event.id}" class="font-medium hover:underline">{event.name}</a>
            <p class="text-sm text-gray-500">{event.date} · {event.status}</p>
          </div>
          <a href="/events/{event.id}/submit" class="text-sm text-gray-500 hover:underline">Submit project</a>
        </li>
      {/each}
    </ul>
  {/if}
</section>
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npx playwright test tests/e2e/dashboard.spec.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/routes/dashboard/ tests/e2e/dashboard.spec.ts
git commit -m "feat: add dashboard with user events"
```

---

## Task 9: Create Event

**Files:**
- Create: `src/routes/events/new/+page.server.ts`
- Create: `src/routes/events/new/+page.svelte`
- Create: `tests/e2e/organizer-flow.spec.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/e2e/organizer-flow.spec.ts`:

```typescript
import { test, expect } from '@playwright/test'
import { loginAs } from './helpers'

test('organizer can create an event and receive join code', async ({ page }) => {
  await loginAs(page, 'organizer@test.com')
  await page.goto('/events/new')

  await page.fill('input[name="name"]', 'Test Hackathon 2026')
  await page.fill('textarea[name="description"]', 'A great hackathon for testing.')
  await page.fill('input[name="date"]', '2026-06-01')
  await page.click('button[type="submit"]')

  await expect(page).toHaveURL(/\/events\/[a-z0-9-]+\/manage/)
  await expect(page.getByText('Test Hackathon 2026')).toBeVisible()
  await expect(page.getByText(/Join code/i)).toBeVisible()
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx playwright test tests/e2e/organizer-flow.spec.ts
```

Expected: FAIL — route `/events/new` not found.

- [ ] **Step 3: Write `src/routes/events/new/+page.server.ts`**

```typescript
import { redirect, fail } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { createEvent, addOrganizerToEvent } from '$lib/server/db/events'
import { generateJoinCode } from '$lib/utils/join-code'

export const load: PageServerLoad = async ({ locals: { safeGetSession } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')
  return {}
}

export const actions: Actions = {
  default: async ({ request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const data = await request.formData()
    const name = data.get('name')?.toString().trim()
    const description = data.get('description')?.toString().trim()
    const date = data.get('date')?.toString()

    if (!name || !description || !date) {
      return fail(400, { error: 'All fields are required.' })
    }

    let joinCode: string
    let attempts = 0
    let event
    while (attempts < 10) {
      joinCode = generateJoinCode()
      try {
        event = await createEvent(supabase, {
          organizerId: user.id,
          name,
          description,
          date,
          joinCode: joinCode!,
        })
        break
      } catch {
        attempts++
        if (attempts === 10) return fail(500, { error: 'Could not generate unique join code.' })
      }
    }

    await addOrganizerToEvent(supabase, event!.id, user.id)
    redirect(303, `/events/${event!.id}/manage`)
  },
}
```

- [ ] **Step 4: Write `src/routes/events/new/+page.svelte`**

```svelte
<script lang="ts">
  import type { ActionData } from './$types'
  export let form: ActionData
</script>

<svelte:head><title>Create Event — HackSubmit</title></svelte:head>

<div class="max-w-lg">
  <h1 class="text-2xl font-bold mb-6">Create event</h1>

  {#if form?.error}
    <p class="text-red-600 text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="space-y-4">
    <div>
      <label for="name" class="block text-sm font-medium mb-1">Event name</label>
      <input
        id="name"
        name="name"
        type="text"
        required
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="My Hackathon 2026"
      />
    </div>

    <div>
      <label for="description" class="block text-sm font-medium mb-1">Description</label>
      <textarea
        id="description"
        name="description"
        required
        rows="4"
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="What is this hackathon about?"
      ></textarea>
    </div>

    <div>
      <label for="date" class="block text-sm font-medium mb-1">Date</label>
      <input
        id="date"
        name="date"
        type="date"
        required
        class="w-full border rounded px-3 py-2 text-sm"
      />
    </div>

    <button
      type="submit"
      class="bg-black text-white px-6 py-2 rounded text-sm font-medium hover:bg-gray-800"
    >
      Create event
    </button>
  </form>
</div>
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npx playwright test tests/e2e/organizer-flow.spec.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/routes/events/new/ tests/e2e/organizer-flow.spec.ts
git commit -m "feat: create event with join code generation"
```

---

## Task 10: Event Gallery

**Files:**
- Create: `src/routes/events/[id]/+page.server.ts`
- Create: `src/routes/events/[id]/+page.svelte`

- [ ] **Step 1: Write `src/routes/events/[id]/+page.server.ts`**

```typescript
import { error } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { getEvent } from '$lib/server/db/events'
import { getEventProjects } from '$lib/server/db/projects'
import { getEventMembership } from '$lib/server/db/members'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const { user } = await safeGetSession()
  const projects = await getEventProjects(supabase, params.id)
  const membership = user ? await getEventMembership(supabase, params.id, user.id) : null

  return { event, projects, membership }
}
```

- [ ] **Step 2: Write `src/routes/events/[id]/+page.svelte`**

```svelte
<script lang="ts">
  import type { PageData } from './$types'
  export let data: PageData
</script>

<svelte:head><title>{data.event.name} — HackSubmit</title></svelte:head>

<div class="mb-8">
  <div class="flex items-start justify-between">
    <div>
      <h1 class="text-3xl font-bold mb-2">{data.event.name}</h1>
      <p class="text-gray-500 text-sm mb-3">{data.event.date} · {data.event.status}</p>
      <p class="text-gray-700">{data.event.description}</p>
    </div>
    {#if data.membership?.role === 'attendee'}
      <a
        href="/events/{data.event.id}/submit"
        class="ml-4 bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800 shrink-0"
      >
        Submit project
      </a>
    {:else if !data.membership}
      <a
        href="/join"
        class="ml-4 border px-4 py-2 rounded text-sm font-medium hover:bg-gray-50 shrink-0"
      >
        Join event
      </a>
    {/if}
  </div>
</div>

<h2 class="text-xl font-semibold mb-4">
  Projects ({data.projects.length})
</h2>

{#if data.projects.length === 0}
  <p class="text-gray-400">No projects submitted yet.</p>
{:else}
  <ul class="grid gap-4 sm:grid-cols-2">
    {#each data.projects as project}
      <li class="border rounded p-4">
        <a href="/projects/{project.id}" class="font-medium hover:underline">{project.name}</a>
        <p class="text-sm text-gray-500 mt-1 line-clamp-2">{project.description}</p>
        <div class="flex gap-3 mt-3">
          {#if project.github_url}
            <a href={project.github_url} target="_blank" rel="noopener" class="text-xs text-gray-500 hover:underline">GitHub</a>
          {/if}
          {#if project.demo_url}
            <a href={project.demo_url} target="_blank" rel="noopener" class="text-xs text-gray-500 hover:underline">Demo</a>
          {/if}
          <a href={project.video_url} target="_blank" rel="noopener" class="text-xs text-gray-500 hover:underline">Video</a>
        </div>
      </li>
    {/each}
  </ul>
{/if}
```

- [ ] **Step 3: Commit**

```bash
git add src/routes/events/
git commit -m "feat: add event gallery page"
```

---

## Task 11: Join Event

**Files:**
- Create: `src/routes/join/+page.server.ts`
- Create: `src/routes/join/+page.svelte`
- Create: `tests/e2e/attendee-flow.spec.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/e2e/attendee-flow.spec.ts`:

```typescript
import { test, expect } from '@playwright/test'
import { loginAs } from './helpers'

let joinCode: string

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage()
  await loginAs(page, 'organizer-for-attendee@test.com')
  await page.goto('/events/new')
  await page.fill('input[name="name"]', 'Attendee Test Event')
  await page.fill('textarea[name="description"]', 'Test event for attendees.')
  await page.fill('input[name="date"]', '2026-07-01')
  await page.click('button[type="submit"]')
  await page.waitForURL(/\/events\/.*\/manage/)
  joinCode = await page.locator('[data-testid="join-code"]').textContent() ?? ''
  await page.close()
})

test('attendee can join event with valid join code', async ({ page }) => {
  await loginAs(page, 'attendee@test.com')
  await page.goto('/join')
  await page.fill('input[name="code"]', joinCode)
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL(/\/events\/[a-z0-9-]+/)
  await expect(page.getByText('Attendee Test Event')).toBeVisible()
})

test('attendee sees error for invalid join code', async ({ page }) => {
  await loginAs(page, 'attendee2@test.com')
  await page.goto('/join')
  await page.fill('input[name="code"]', 'INVALID1')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/join')
  await expect(page.getByText(/invalid join code/i)).toBeVisible()
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx playwright test tests/e2e/attendee-flow.spec.ts
```

Expected: FAIL — `/join` route not found.

- [ ] **Step 3: Write `src/routes/join/+page.server.ts`**

```typescript
import { redirect, fail } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { getEventByJoinCode } from '$lib/server/db/events'
import { getEventMembership, addAttendee } from '$lib/server/db/members'

export const load: PageServerLoad = async ({ locals: { safeGetSession } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')
  return {}
}

export const actions: Actions = {
  default: async ({ request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const data = await request.formData()
    const code = data.get('code')?.toString().trim().toUpperCase()

    if (!code) return fail(400, { error: 'Please enter a join code.' })

    const event = await getEventByJoinCode(supabase, code)
    if (!event) return fail(400, { error: 'Invalid join code.' })

    if (event.status === 'closed') {
      return fail(400, { error: 'This event is no longer accepting participants.' })
    }

    const existing = await getEventMembership(supabase, event.id, user.id)
    if (existing) redirect(303, `/events/${event.id}`)

    await addAttendee(supabase, event.id, user.id)
    redirect(303, `/events/${event.id}`)
  },
}
```

- [ ] **Step 4: Write `src/routes/join/+page.svelte`**

```svelte
<script lang="ts">
  import type { ActionData } from './$types'
  export let form: ActionData
</script>

<svelte:head><title>Join Event — HackSubmit</title></svelte:head>

<div class="max-w-sm mx-auto mt-16">
  <h1 class="text-2xl font-bold mb-2">Join an event</h1>
  <p class="text-gray-500 mb-6 text-sm">Enter the join code shared by the organizer.</p>

  {#if form?.error}
    <p class="text-red-600 text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="space-y-4">
    <input
      name="code"
      type="text"
      required
      maxlength="8"
      class="w-full border rounded px-3 py-2 text-sm tracking-widest uppercase"
      placeholder="ABCD1234"
      autocomplete="off"
    />
    <button
      type="submit"
      class="w-full bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800"
    >
      Join
    </button>
  </form>
</div>
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npx playwright test tests/e2e/attendee-flow.spec.ts --grep "join event"
```

Expected: PASS for join tests. (Submit test still failing — implemented in next task.)

- [ ] **Step 6: Commit**

```bash
git add src/routes/join/ tests/e2e/attendee-flow.spec.ts
git commit -m "feat: join event via join code"
```

---

## Task 12: Submit Project

**Files:**
- Create: `src/routes/events/[id]/submit/+page.server.ts`
- Create: `src/routes/events/[id]/submit/+page.svelte`

- [ ] **Step 1: Write `src/routes/events/[id]/submit/+page.server.ts`**

```typescript
import { redirect, fail, error } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { getEvent } from '$lib/server/db/events'
import { getAttendeeProject, upsertProject } from '$lib/server/db/projects'
import { getEventMembership, getEventAttendees, setProjectMembers, getProjectMembers } from '$lib/server/db/members'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const membership = await getEventMembership(supabase, params.id, user.id)
  if (!membership || membership.role !== 'attendee') error(403, 'You must join this event to submit a project.')

  if (event.status === 'closed') error(403, 'This event is closed.')

  const project = await getAttendeeProject(supabase, params.id, user.id)
  const teamMembers = project ? await getProjectMembers(supabase, project.id) : []
  const eventAttendees = await getEventAttendees(supabase, params.id)

  return { event, project, teamMembers, eventAttendees }
}

export const actions: Actions = {
  default: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event || event.status === 'closed') return fail(400, { error: 'Event is closed.' })

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'attendee') return fail(403, { error: 'Not an attendee.' })

    const data = await request.formData()
    const name = data.get('name')?.toString().trim()
    const description = data.get('description')?.toString().trim()
    const videoUrl = data.get('video_url')?.toString().trim()
    const githubUrl = data.get('github_url')?.toString().trim() || undefined
    const demoUrl = data.get('demo_url')?.toString().trim() || undefined
    const teamMemberIds = data.getAll('team_members').map((v) => v.toString())

    if (!name || !description || !videoUrl) {
      return fail(400, { error: 'Name, description, and video URL are required.' })
    }

    const existing = await getAttendeeProject(supabase, params.id, user.id)

    const project = await upsertProject(supabase, {
      id: existing?.id,
      eventId: params.id,
      submittedBy: user.id,
      name,
      description,
      videoUrl,
      githubUrl,
      demoUrl,
    })

    const validTeamIds = teamMemberIds.filter((id) => id !== user.id)
    await setProjectMembers(supabase, project.id, validTeamIds)

    redirect(303, `/events/${params.id}`)
  },
}
```

- [ ] **Step 2: Write `src/routes/events/[id]/submit/+page.svelte`**

```svelte
<script lang="ts">
  import type { ActionData, PageData } from './$types'
  export let data: PageData
  export let form: ActionData
</script>

<svelte:head>
  <title>{data.project ? 'Edit' : 'Submit'} Project — {data.event.name}</title>
</svelte:head>

<div class="max-w-lg">
  <h1 class="text-2xl font-bold mb-6">
    {data.project ? 'Edit your project' : 'Submit your project'}
  </h1>

  {#if form?.error}
    <p class="text-red-600 text-sm mb-4">{form.error}</p>
  {/if}

  <form method="POST" class="space-y-4">
    <div>
      <label for="name" class="block text-sm font-medium mb-1">Project name</label>
      <input
        id="name"
        name="name"
        type="text"
        required
        value={data.project?.name ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
      />
    </div>

    <div>
      <label for="description" class="block text-sm font-medium mb-1">Description</label>
      <textarea
        id="description"
        name="description"
        required
        rows="4"
        class="w-full border rounded px-3 py-2 text-sm"
      >{data.project?.description ?? ''}</textarea>
    </div>

    <div>
      <label for="video_url" class="block text-sm font-medium mb-1">Demo video URL</label>
      <input
        id="video_url"
        name="video_url"
        type="url"
        required
        value={data.project?.video_url ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="https://youtube.com/watch?v=..."
      />
    </div>

    <div>
      <label for="github_url" class="block text-sm font-medium mb-1">GitHub URL <span class="text-gray-400">(optional)</span></label>
      <input
        id="github_url"
        name="github_url"
        type="url"
        value={data.project?.github_url ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="https://github.com/..."
      />
    </div>

    <div>
      <label for="demo_url" class="block text-sm font-medium mb-1">Live demo URL <span class="text-gray-400">(optional)</span></label>
      <input
        id="demo_url"
        name="demo_url"
        type="url"
        value={data.project?.demo_url ?? ''}
        class="w-full border rounded px-3 py-2 text-sm"
        placeholder="https://myproject.vercel.app"
      />
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Team members <span class="text-gray-400">(optional)</span></label>
      <p class="text-xs text-gray-500 mb-2">Select event attendees to add to your team.</p>
      <div class="border rounded px-3 py-2 space-y-1 max-h-40 overflow-y-auto">
        {#each data.eventAttendees as attendee}
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="team_members"
              value={attendee.id}
              checked={data.teamMembers.some((m) => m.id === attendee.id)}
            />
            {attendee.username}
          </label>
        {/each}
      </div>
    </div>

    <button
      type="submit"
      class="bg-black text-white px-6 py-2 rounded text-sm font-medium hover:bg-gray-800"
    >
      {data.project ? 'Save changes' : 'Submit project'}
    </button>
  </form>
</div>
```

- [ ] **Step 3: Add submit test to attendee flow and run**

Add this test to `tests/e2e/attendee-flow.spec.ts`:

```typescript
test('attendee can submit a project', async ({ page }) => {
  await loginAs(page, 'attendee@test.com')
  await page.goto(`/join`)
  await page.fill('input[name="code"]', joinCode)
  await page.click('button[type="submit"]')

  const eventUrl = page.url()
  await page.goto(eventUrl.replace('/events/', '/events/') + '/submit')

  await page.fill('input[name="name"]', 'My Awesome Project')
  await page.fill('textarea[name="description"]', 'This project does amazing things.')
  await page.fill('input[name="video_url"]', 'https://youtube.com/watch?v=test')
  await page.click('button[type="submit"]')

  await expect(page).toHaveURL(/\/events\/[a-z0-9-]+$/)
  await expect(page.getByText('My Awesome Project')).toBeVisible()
})
```

Run:

```bash
npx playwright test tests/e2e/attendee-flow.spec.ts
```

Expected: all 3 attendee tests PASS.

- [ ] **Step 4: Commit**

```bash
git add src/routes/events/ tests/e2e/attendee-flow.spec.ts
git commit -m "feat: submit and edit project with team members"
```

---

## Task 13: Project Detail Page

**Files:**
- Create: `src/routes/projects/[id]/+page.server.ts`
- Create: `src/routes/projects/[id]/+page.svelte`

- [ ] **Step 1: Write `src/routes/projects/[id]/+page.server.ts`**

```typescript
import { error } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { getProject } from '$lib/server/db/projects'
import { getProjectMembers } from '$lib/server/db/members'
import { getProfile } from '$lib/server/db/profiles'
import { getEvent } from '$lib/server/db/events'

export const load: PageServerLoad = async ({ params, locals: { supabase } }) => {
  const project = await getProject(supabase, params.id)
  if (!project) error(404, 'Project not found')

  const [event, submitter, teamMembers] = await Promise.all([
    getEvent(supabase, project.event_id),
    getProfile(supabase, project.submitted_by),
    getProjectMembers(supabase, project.id),
  ])

  return { project, event, submitter, teamMembers }
}
```

- [ ] **Step 2: Write `src/routes/projects/[id]/+page.svelte`**

```svelte
<script lang="ts">
  import type { PageData } from './$types'
  export let data: PageData
</script>

<svelte:head><title>{data.project.name} — HackSubmit</title></svelte:head>

<div class="mb-2">
  <a href="/events/{data.event?.id}" class="text-sm text-gray-500 hover:underline">
    ← {data.event?.name}
  </a>
</div>

<h1 class="text-3xl font-bold mb-3">{data.project.name}</h1>

<div class="flex gap-3 mb-6">
  <a
    href={data.project.video_url}
    target="_blank"
    rel="noopener"
    class="bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800"
  >
    Watch demo
  </a>
  {#if data.project.github_url}
    <a
      href={data.project.github_url}
      target="_blank"
      rel="noopener"
      class="border px-4 py-2 rounded text-sm font-medium hover:bg-gray-50"
    >
      GitHub
    </a>
  {/if}
  {#if data.project.demo_url}
    <a
      href={data.project.demo_url}
      target="_blank"
      rel="noopener"
      class="border px-4 py-2 rounded text-sm font-medium hover:bg-gray-50"
    >
      Live demo
    </a>
  {/if}
</div>

<p class="text-gray-700 whitespace-pre-wrap mb-8">{data.project.description}</p>

<section>
  <h2 class="text-lg font-semibold mb-3">Team</h2>
  <ul class="flex flex-wrap gap-2">
    {#if data.submitter}
      <li class="text-sm border rounded px-3 py-1">{data.submitter.username} <span class="text-gray-400">(lead)</span></li>
    {/if}
    {#each data.teamMembers as member}
      {#if member.id !== data.project.submitted_by}
        <li class="text-sm border rounded px-3 py-1">{member.username}</li>
      {/if}
    {/each}
  </ul>
</section>
```

- [ ] **Step 3: Commit**

```bash
git add src/routes/projects/
git commit -m "feat: add project detail page"
```

---

## Task 14: Organizer Manage Dashboard

**Files:**
- Create: `src/routes/events/[id]/manage/+page.server.ts`
- Create: `src/routes/events/[id]/manage/+page.svelte`
- Create: `tests/e2e/manage-flow.spec.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/e2e/manage-flow.spec.ts`:

```typescript
import { test, expect } from '@playwright/test'
import { loginAs } from './helpers'

let eventId: string

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage()
  await loginAs(page, 'manage-organizer@test.com')
  await page.goto('/events/new')
  await page.fill('input[name="name"]', 'Manage Test Event')
  await page.fill('textarea[name="description"]', 'For manage flow testing.')
  await page.fill('input[name="date"]', '2026-08-01')
  await page.click('button[type="submit"]')
  await page.waitForURL(/\/events\/(.+)\/manage/)
  eventId = page.url().match(/\/events\/(.+)\/manage/)![1]
  await page.close()
})

test('organizer sees manage dashboard with join code', async ({ page }) => {
  await loginAs(page, 'manage-organizer@test.com')
  await page.goto(`/events/${eventId}/manage`)
  await expect(page.getByText('Manage Test Event')).toBeVisible()
  await expect(page.getByTestId('join-code')).toBeVisible()
  await expect(page.getByText(/close event/i)).toBeVisible()
})

test('non-organizer cannot access manage page', async ({ page }) => {
  await loginAs(page, 'non-organizer@test.com')
  await page.goto(`/events/${eventId}/manage`)
  await expect(page).toHaveURL(`/events/${eventId}/manage`)
  await expect(page.getByText(/403|not authorized|forbidden/i)).toBeVisible()
})

test('organizer can close and reopen event', async ({ page }) => {
  await loginAs(page, 'manage-organizer@test.com')
  await page.goto(`/events/${eventId}/manage`)
  await page.click('button[name="action"][value="close"]')
  await expect(page.getByText(/event closed/i)).toBeVisible()
  await page.click('button[name="action"][value="open"]')
  await expect(page.getByText(/event open/i)).toBeVisible()
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx playwright test tests/e2e/manage-flow.spec.ts
```

Expected: FAIL — route not found.

- [ ] **Step 3: Write `src/routes/events/[id]/manage/+page.server.ts`**

```typescript
import { error, redirect, fail } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { getEvent, setEventStatus } from '$lib/server/db/events'
import { getEventProjects, deleteProject } from '$lib/server/db/projects'
import { getEventMembership } from '$lib/server/db/members'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const membership = await getEventMembership(supabase, params.id, user.id)
  if (!membership || membership.role !== 'organizer') error(403, 'Not authorized.')

  const projects = await getEventProjects(supabase, params.id)
  return { event, projects }
}

export const actions: Actions = {
  deleteProject: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event) error(404)

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'organizer') error(403)

    const data = await request.formData()
    const projectId = data.get('project_id')?.toString()
    if (!projectId) return fail(400, { error: 'Missing project ID.' })

    await deleteProject(supabase, projectId)
    return { success: true }
  },

  setStatus: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event) error(404)

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'organizer') error(403)

    const data = await request.formData()
    const action = data.get('action')?.toString()
    if (action !== 'open' && action !== 'close') return fail(400)

    await setEventStatus(supabase, params.id, action === 'close' ? 'closed' : 'open')
    return { success: true }
  },
}
```

- [ ] **Step 4: Write `src/routes/events/[id]/manage/+page.svelte`**

```svelte
<script lang="ts">
  import type { ActionData, PageData } from './$types'
  export let data: PageData
  export let form: ActionData
</script>

<svelte:head><title>Manage — {data.event.name}</title></svelte:head>

<div class="flex items-start justify-between mb-6">
  <div>
    <h1 class="text-2xl font-bold">{data.event.name}</h1>
    <p class="text-sm text-gray-500 mt-1">{data.event.date}</p>
  </div>
  <a href="/events/{data.event.id}" class="text-sm text-gray-500 hover:underline">View public page</a>
</div>

<div class="border rounded p-4 mb-6 flex items-center justify-between">
  <div>
    <p class="text-sm text-gray-500 mb-1">Join code</p>
    <p class="font-mono text-xl font-bold tracking-widest" data-testid="join-code">
      {data.event.join_code}
    </p>
  </div>
  <div class="text-right">
    <p class="text-sm text-gray-500 mb-1">Status</p>
    <span class="text-sm font-medium {data.event.status === 'open' ? 'text-green-600' : 'text-red-600'}">
      {data.event.status === 'open' ? 'Event open' : 'Event closed'}
    </span>
  </div>
</div>

<div class="flex gap-2 mb-8">
  {#if data.event.status === 'open'}
    <form method="POST" action="?/setStatus">
      <button
        type="submit"
        name="action"
        value="close"
        class="border rounded px-4 py-2 text-sm font-medium text-red-600 border-red-200 hover:bg-red-50"
      >
        Close event
      </button>
    </form>
  {:else}
    <form method="POST" action="?/setStatus">
      <button
        type="submit"
        name="action"
        value="open"
        class="border rounded px-4 py-2 text-sm font-medium text-green-600 border-green-200 hover:bg-green-50"
      >
        Reopen event
      </button>
    </form>
  {/if}
</div>

<h2 class="text-lg font-semibold mb-4">Submissions ({data.projects.length})</h2>

{#if form?.error}
  <p class="text-red-600 text-sm mb-4">{form.error}</p>
{/if}

{#if data.projects.length === 0}
  <p class="text-gray-400 text-sm">No submissions yet.</p>
{:else}
  <ul class="space-y-3">
    {#each data.projects as project}
      <li class="border rounded p-4 flex items-center justify-between">
        <div>
          <a href="/projects/{project.id}" class="font-medium hover:underline">{project.name}</a>
          <p class="text-sm text-gray-500 mt-0.5 line-clamp-1">{project.description}</p>
        </div>
        <form method="POST" action="?/deleteProject" class="ml-4">
          <input type="hidden" name="project_id" value={project.id} />
          <button
            type="submit"
            class="text-sm text-red-500 hover:underline"
            onclick="return confirm('Delete this project?')"
          >
            Delete
          </button>
        </form>
      </li>
    {/each}
  </ul>
{/if}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npx playwright test tests/e2e/manage-flow.spec.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/routes/events/ tests/e2e/manage-flow.spec.ts
git commit -m "feat: organizer manage dashboard with delete and close/open event"
```

---

## Task 15: Final Integration Test Pass

- [ ] **Step 1: Run all e2e tests**

```bash
npx playwright test
```

Expected: all tests PASS.

- [ ] **Step 2: Run TypeScript check**

```bash
npx svelte-check --tsconfig ./tsconfig.json
```

Expected: no errors.

- [ ] **Step 3: Build for production**

```bash
npm run build
```

Expected: build succeeds with no errors.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: final integration verification"
```

---

## Supabase OAuth Setup (Post-Deploy Checklist)

After deploying to Vercel:

1. In Supabase dashboard → Authentication → Providers:
   - Enable **Google**: add Client ID + Secret from Google Cloud Console
   - Enable **GitHub**: add Client ID + Secret from GitHub OAuth App

2. In Supabase dashboard → Authentication → URL Configuration:
   - Add `https://your-app.vercel.app/auth/callback` to Redirect URLs

3. Set production environment variables in Vercel:
   - `PUBLIC_SUPABASE_URL`
   - `PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

4. Push schema to production Supabase:

```bash
npx supabase db push --linked
```
