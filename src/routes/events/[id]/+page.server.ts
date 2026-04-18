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
