export type EventStatus =
  | 'submissions_open'
  | 'submissions_closed'
  | 'judging_open'
  | 'judging_closed'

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
  status: EventStatus
  created_at: string
}

export interface EventMember {
  event_id: string
  user_id: string
  role: 'organizer' | 'attendee' | 'judge'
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

export interface JudgeCategory {
  id: string
  event_id: string
  name: string
  position: number
}

export interface Score {
  project_id: string
  judge_id: string
  category_id: string
  score: number
  updated_at: string
}

export interface JudgeInvite {
  event_id: string
  email: string
  invited_at: string
}

export interface ProjectResult {
  projectId: string
  projectName: string
  avg: number
  total: number
}
