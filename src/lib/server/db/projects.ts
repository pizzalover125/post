import type { SupabaseClient } from '@supabase/supabase-js'
import type { Project, ProjectWithSubmitter } from '$lib/types'

export async function getProject(supabase: SupabaseClient, id: string): Promise<Project | null> {
  const { data } = await supabase.from('projects').select('*').eq('id', id).single()
  return data
}

export async function getEventProjects(supabase: SupabaseClient, eventId: string): Promise<ProjectWithSubmitter[]> {
  const { data } = await supabase
    .from('projects')
    .select('*, submitter:profiles!submitted_by(username)')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })
  return (data ?? []).map((row: any) => ({
    ...row,
    submitted_by_username: row.submitter?.username ?? '',
    submitter: undefined,
  }))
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
