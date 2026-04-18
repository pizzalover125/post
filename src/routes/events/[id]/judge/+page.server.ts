import { error, redirect } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { getEvent } from '$lib/server/db/events'
import { getEventProjects } from '$lib/server/db/projects'
import { getEventMembership } from '$lib/server/db/members'
import { getCategories } from '$lib/server/db/categories'
import { getScoresForJudge } from '$lib/server/db/scores'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const membership = await getEventMembership(supabase, params.id, user.id)
  if (!membership || membership.role !== 'judge') {
    error(403, 'You are not a judge for this event')
  }

  const [projects, categories, allScores] = await Promise.all([
    getEventProjects(supabase, params.id),
    getCategories(supabase, params.id),
    getScoresForJudge(supabase, params.id, user.id),
  ])

  const scoreCountByProject: Record<string, number> = {}
  for (const s of allScores) {
    scoreCountByProject[s.project_id] = (scoreCountByProject[s.project_id] ?? 0) + 1
  }
  const scoredProjectIds = new Set(
    Object.entries(scoreCountByProject)
      .filter(([, count]) => count >= categories.length && categories.length > 0)
      .map(([id]) => id)
  )

  return {
    event,
    projects,
    categories,
    scoredProjectIds: [...scoredProjectIds],
  }
}
