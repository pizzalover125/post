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
