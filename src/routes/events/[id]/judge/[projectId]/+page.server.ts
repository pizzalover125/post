import { error, fail, redirect } from '@sveltejs/kit'
import type { PageServerLoad, Actions } from './$types'
import { getEvent } from '$lib/server/db/events'
import { getProject } from '$lib/server/db/projects'
import { getEventMembership } from '$lib/server/db/members'
import { getCategories } from '$lib/server/db/categories'
import { getScoresForJudge, upsertScores } from '$lib/server/db/scores'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const membership = await getEventMembership(supabase, params.id, user.id)
  if (!membership || membership.role !== 'judge') {
    error(403, 'You are not a judge for this event')
  }

  const project = await getProject(supabase, params.projectId)
  if (!project || project.event_id !== params.id) error(404, 'Project not found')

  const [categories, allScores] = await Promise.all([
    getCategories(supabase, params.id),
    getScoresForJudge(supabase, params.id, user.id),
  ])

  const projectScores = allScores.filter((s) => s.project_id === params.projectId)

  return { event, project, categories, projectScores }
}

export const actions: Actions = {
  score: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event || event.status !== 'judging_open') {
      return fail(400, { error: 'Judging is not open' })
    }

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'judge') {
      return fail(403, { error: 'Not a judge for this event' })
    }

    const project = await getProject(supabase, params.projectId)
    if (!project || project.event_id !== params.id) {
      return fail(404, { error: 'Project not found' })
    }

    const categories = await getCategories(supabase, params.id)
    const formData   = await request.formData()

    const entries: { projectId: string; judgeId: string; categoryId: string; score: number }[] = []
    for (const cat of categories) {
      const raw   = formData.get(`score_${cat.id}`)?.toString()
      const score = parseInt(raw ?? '', 10)
      if (isNaN(score) || score < 1 || score > 5) {
        return fail(400, { error: `Score for "${cat.name}" must be between 1 and 5` })
      }
      entries.push({ projectId: params.projectId, judgeId: user.id, categoryId: cat.id, score })
    }

    try {
      await upsertScores(supabase, entries)
    } catch {
      return fail(500, { error: 'Failed to save scores' })
    }

    redirect(303, `/events/${params.id}/judge`)
  },
}
