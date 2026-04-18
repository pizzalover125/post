-- Add is_onboarded to profiles
ALTER TABLE profiles ADD COLUMN is_onboarded boolean DEFAULT false;

-- Update handle_new_user to set is_onboarded to false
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

  INSERT INTO profiles (id, username, avatar_url, is_onboarded)
  VALUES (
    NEW.id,
    final_username,
    NEW.raw_user_meta_data->>'avatar_url',
    false
  );
  RETURN NEW;
END;
$$;
