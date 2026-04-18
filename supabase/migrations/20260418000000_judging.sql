-- supabase/migrations/20260418000000_judging.sql

-- ─── 1. Update events.status ────────────────────────────────────────────────
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_status_check;
UPDATE events SET status = 'submissions_open' WHERE status = 'open';
UPDATE events SET status = 'submissions_closed' WHERE status = 'closed';
ALTER TABLE events ADD CONSTRAINT events_status_check
  CHECK (status IN ('submissions_open', 'submissions_closed', 'judging_open', 'judging_closed'));
ALTER TABLE events ALTER COLUMN status SET DEFAULT 'submissions_open';

-- ─── 2. Update event_members.role ───────────────────────────────────────────
ALTER TABLE event_members DROP CONSTRAINT IF EXISTS event_members_role_check;
ALTER TABLE event_members ADD CONSTRAINT event_members_role_check
  CHECK (role IN ('organizer', 'attendee', 'judge'));

-- ─── 3. New tables ──────────────────────────────────────────────────────────
CREATE TABLE judge_invites (
  event_id   uuid NOT NULL REFERENCES events ON DELETE CASCADE,
  email      text NOT NULL,
  invited_at timestamptz DEFAULT now(),
  PRIMARY KEY (event_id, email)
);

CREATE TABLE judge_categories (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events ON DELETE CASCADE,
  name     text NOT NULL,
  position int  NOT NULL DEFAULT 0
);

CREATE TABLE scores (
  project_id  uuid NOT NULL REFERENCES projects  ON DELETE CASCADE,
  judge_id    uuid NOT NULL REFERENCES profiles   ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES judge_categories ON DELETE CASCADE,
  score       int  NOT NULL CHECK (score BETWEEN 1 AND 5),
  updated_at  timestamptz DEFAULT now(),
  PRIMARY KEY (project_id, judge_id, category_id)
);

-- ─── 4. Indexes ──────────────────────────────────────────────────────────────
CREATE INDEX ON judge_categories (event_id);
CREATE INDEX ON scores (project_id);
CREATE INDEX ON scores (judge_id);

-- ─── 5. RLS ──────────────────────────────────────────────────────────────────
ALTER TABLE judge_invites   ENABLE ROW LEVEL SECURITY;
ALTER TABLE judge_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores           ENABLE ROW LEVEL SECURITY;

-- judge_invites: only event organizer can read/write
CREATE POLICY "judge_invites_organizer" ON judge_invites
  USING  (EXISTS (SELECT 1 FROM events WHERE events.id = event_id AND events.organizer_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM events WHERE events.id = event_id AND events.organizer_id = auth.uid()));

-- judge_categories: anyone can read, organizer can write
CREATE POLICY "judge_categories_read_all"    ON judge_categories FOR SELECT USING (true);
CREATE POLICY "judge_categories_org_insert"  ON judge_categories FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM events WHERE events.id = event_id AND events.organizer_id = auth.uid())
);
CREATE POLICY "judge_categories_org_update"  ON judge_categories FOR UPDATE USING (
  EXISTS (SELECT 1 FROM events WHERE events.id = event_id AND events.organizer_id = auth.uid())
);
CREATE POLICY "judge_categories_org_delete"  ON judge_categories FOR DELETE USING (
  EXISTS (SELECT 1 FROM events WHERE events.id = event_id AND events.organizer_id = auth.uid())
);

-- scores: judges can read/write their own; organizer can read all for their event
CREATE POLICY "scores_judge_own" ON scores FOR ALL
  USING  (auth.uid() = judge_id)
  WITH CHECK (auth.uid() = judge_id);

CREATE POLICY "scores_organizer_read" ON scores FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM judge_categories jc
    JOIN events e ON e.id = jc.event_id
    WHERE jc.id = category_id AND e.organizer_id = auth.uid()
  )
);

-- ─── 6. Helper RPC: get user ID by email (SECURITY DEFINER) ─────────────────
CREATE OR REPLACE FUNCTION get_user_id_by_email(p_email text)
RETURNS uuid LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT id FROM auth.users WHERE email = p_email LIMIT 1;
$$;
REVOKE ALL ON FUNCTION get_user_id_by_email FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_user_id_by_email TO authenticated;
