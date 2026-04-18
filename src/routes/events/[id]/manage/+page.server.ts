import { error, fail, redirect } from '@sveltejs/kit'
import type { PageServerLoad, Actions } from './$types'
import { getEvent, setEventStatus, updateEvent } from '$lib/server/db/events'
import { getEventProjects, deleteProject, getProject } from '$lib/server/db/projects'
import { getEventMembership } from '$lib/server/db/members'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const membership = await getEventMembership(supabase, params.id, user.id)
  if (!membership || membership.role !== 'organizer') {
    error(403, 'Not authorized')
  }

  const projects = await getEventProjects(supabase, params.id)

  return { event, projects }
}

export const actions: Actions = {
  deleteProject: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event) return fail(404, { error: 'Event not found' })

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'organizer') {
      return fail(403, { error: 'Not authorized' })
    }

    const formData = await request.formData()
    const projectId = formData.get('project_id')?.toString()
    if (!projectId) return fail(400, { error: 'Missing project_id' })

    const project = await getProject(supabase, projectId)
    if (!project) return fail(404, { error: 'Project not found' })
    if (project.event_id !== params.id) return fail(400, { error: 'Project not found in this event' })

    try {
      await deleteProject(supabase, projectId)
    } catch (e) {
      return fail(500, { error: 'Failed to delete project' })
    }

    return { success: true }
  },

  editEvent: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event) return fail(404, { action: 'editEvent', error: 'Event not found' })

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'organizer') {
      return fail(403, { action: 'editEvent', error: 'Not authorized' })
    }

    const formData = await request.formData()
    const name = formData.get('name')?.toString().trim()
    const description = formData.get('description')?.toString().trim()
    const date = formData.get('date')?.toString().trim()

    if (!name) return fail(400, { action: 'editEvent', error: 'Name is required' })
    if (!date) return fail(400, { action: 'editEvent', error: 'Date is required' })

    try {
      await updateEvent(supabase, params.id, { name, description: description ?? '', date })
    } catch (e) {
      return fail(500, { action: 'editEvent', error: 'Failed to update event' })
    }

    return { action: 'editEvent', success: true }
  },

  setStatus: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event) return fail(404, { error: 'Event not found' })

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'organizer') {
      return fail(403, { error: 'Not authorized' })
    }

    const formData = await request.formData()
    const action = formData.get('action')?.toString()

    const transitions: Record<string, string> = {
      close_submissions:  'submissions_closed',
      reopen_submissions: 'submissions_open',
      open_judging:       'judging_open',
      close_judging:      'judging_closed',
    }

    const newStatus = transitions[action ?? '']
    if (!newStatus) return fail(400, { error: 'Invalid action' })

    try {
      await setEventStatus(supabase, params.id, newStatus as any)
    } catch (e) {
      return fail(500, { error: 'Failed to update event status' })
    }

    return { success: true }
  },
}
