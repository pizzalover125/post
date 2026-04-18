export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  is_onboarded: boolean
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

export interface ProjectWithSubmitter extends Project {
  submitted_by_username: string
}
