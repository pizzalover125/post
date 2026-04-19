CREATE POLICY "events_delete_organizer" ON events
  FOR DELETE USING (auth.uid() = organizer_id);
