import { error } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { getEvent } from '$lib/server/db/events'
import { getEventProjects } from '$lib/server/db/projects'
import { getEventMembership } from '$lib/server/db/members'
import { getResultsForOrganizer } from '$lib/server/db/scores'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const { user } = await safeGetSession()
  const [projects, membership] = await Promise.all([
    getEventProjects(supabase, params.id),
    user ? getEventMembership(supabase, params.id, user.id) : null,
  ])

  const results = event.status === 'judging_closed'
    ? await getResultsForOrganizer(supabase, params.id)
    : []

  return { event, projects, membership, results }
}
