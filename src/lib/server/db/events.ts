import type { SupabaseClient } from '@supabase/supabase-js'
import type { Event, EventStatus } from '$lib/types'

export async function getEvent(supabase: SupabaseClient, id: string): Promise<Event | null> {
  const { data } = await supabase.from('events').select('*').eq('id', id).single()
  return data
}

export async function getEventByJoinCode(
  supabase: SupabaseClient,
  joinCode: string
): Promise<Event | null> {
  const { data } = await supabase.from('events').select('*').eq('join_code', joinCode).single()
  return data
}

export async function getUserEvents(
  supabase: SupabaseClient,
  userId: string
): Promise<{ asOrganizer: Event[]; asAttendee: Event[]; asJudge: Event[] }> {
  const { data: memberships } = await supabase
    .from('event_members')
    .select('event_id, role, events(*)')
    .eq('user_id', userId)

  const asOrganizer: Event[] = []
  const asAttendee: Event[] = []
  const asJudge: Event[] = []

  for (const m of memberships ?? []) {
    const event = (m as any).events as Event
    if (m.role === 'organizer') asOrganizer.push(event)
    else if (m.role === 'judge') asJudge.push(event)
    else asAttendee.push(event)
  }

  return { asOrganizer, asAttendee, asJudge }
}

export async function createEvent(
  supabase: SupabaseClient,
  params: {
    organizerId: string
    name: string
    description: string
    date: string
    joinCode: string
  }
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

export async function addOrganizerToEvent(
  supabase: SupabaseClient,
  eventId: string,
  userId: string
) {
  await supabase
    .from('event_members')
    .insert({ event_id: eventId, user_id: userId, role: 'organizer' })
}

export async function setEventStatus(
  supabase: SupabaseClient,
  eventId: string,
  status: EventStatus
) {
  const { error } = await supabase.from('events').update({ status }).eq('id', eventId)
  if (error) throw new Error(error.message)
}

export async function updateEvent(
  supabase: SupabaseClient,
  eventId: string,
  updates: { name: string; description: string; date: string }
) {
  const { error } = await supabase.from('events').update(updates).eq('id', eventId)
  if (error) throw new Error(error.message)
}

export async function deleteEvent(supabase: SupabaseClient, eventId: string) {
  const { error } = await supabase.from('events').delete().eq('id', eventId)
  if (error) throw new Error(error.message)
}
