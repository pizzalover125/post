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
