import { error, fail, redirect } from '@sveltejs/kit'
import type { PageServerLoad, Actions } from './$types'
import { getEvent, setEventStatus, updateEvent, deleteEvent } from '$lib/server/db/events'
import { getEventProjects, deleteProject, getProject } from '$lib/server/db/projects'
import { getEventMembership } from '$lib/server/db/members'
import {
  getJudges,
  getPendingInvites,
  addJudgeByEmail,
  removeJudge,
  removePendingInvite,
} from '$lib/server/db/judges'
import { getCategories, addCategory, deleteCategory, moveCategory } from '$lib/server/db/categories'
import { getResultsForOrganizer } from '$lib/server/db/scores'
import type { EventStatus } from '$lib/types'

async function requireOrganizer(supabase: any, params: { id: string }, userId: string) {
  const event = await getEvent(supabase, params.id)
  if (!event) return { event: null, fail: fail(404, { error: 'Event not found' }) }

  const membership = await getEventMembership(supabase, params.id, userId)
  if (!membership || membership.role !== 'organizer') {
    return { event: null, fail: fail(403, { error: 'Not authorized' }) }
  }

  return { event, fail: null }
}

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const membership = await getEventMembership(supabase, params.id, user.id)
  if (!membership || membership.role !== 'organizer') error(403, 'Not authorized')

  const [projects, judges, pendingInvites, categories] = await Promise.all([
    getEventProjects(supabase, params.id),
    getJudges(supabase, params.id),
    getPendingInvites(supabase, params.id),
    getCategories(supabase, params.id),
  ])

  const results =
    event.status === 'judging_closed'
      ? await getResultsForOrganizer(supabase, params.id)
      : []

  return { event, projects, judges, pendingInvites, categories, results }
}

export const actions: Actions = {
  setStatus: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { event, fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData = await request.formData()
    const target = formData.get('target')?.toString() as EventStatus | undefined

    const VALID_TRANSITIONS: Record<EventStatus, EventStatus[]> = {
      submissions_open:   ['submissions_closed'],
      submissions_closed: ['submissions_open', 'judging_open'],
      judging_open:       ['judging_closed'],
      judging_closed:     [],
    }

    if (!target || !VALID_TRANSITIONS[event!.status]?.includes(target)) {
      return fail(400, { action: 'setStatus', error: 'Invalid status transition' })
    }

    if (target === 'judging_open') {
      const cats = await getCategories(supabase, params.id)
      if (cats.length === 0) {
        return fail(400, { action: 'setStatus', error: 'Add at least one scoring category before opening judging' })
      }
    }

    try {
      await setEventStatus(supabase, params.id, target)
    } catch {
      return fail(500, { action: 'setStatus', error: 'Failed to update status' })
    }

    return { action: 'setStatus', success: true }
  },

  editEvent: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData    = await request.formData()
    const name        = formData.get('name')?.toString().trim()
    const description = formData.get('description')?.toString().trim()
    const date        = formData.get('date')?.toString().trim()

    if (!name) return fail(400, { action: 'editEvent', error: 'Name is required' })
    if (!date) return fail(400, { action: 'editEvent', error: 'Date is required' })

    try {
      await updateEvent(supabase, params.id, { name, description: description ?? '', date })
    } catch {
      return fail(500, { action: 'editEvent', error: 'Failed to update event' })
    }

    return { action: 'editEvent', success: true }
  },

  deleteProject: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData  = await request.formData()
    const projectId = formData.get('project_id')?.toString()
    if (!projectId) return fail(400, { error: 'Missing project_id' })

    const project = await getProject(supabase, projectId)
    if (!project) return fail(404, { error: 'Project not found' })
    if (project.event_id !== params.id) return fail(400, { error: 'Project not in this event' })

    try {
      await deleteProject(supabase, projectId)
    } catch {
      return fail(500, { error: 'Failed to delete project' })
    }

    return { action: 'deleteProject', success: true }
  },

  addJudge: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData = await request.formData()
    const email = formData.get('email')?.toString().trim()

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail(400, { action: 'addJudge', error: 'Valid email required' })
    }

    const result = await addJudgeByEmail(supabase, params.id, email)
    if (result.status === 'error') {
      return fail(400, { action: 'addJudge', error: result.message ?? 'Failed to add judge' })
    }

    return {
      action: 'addJudge',
      success: true,
      message: result.status === 'invited'
        ? `Invite sent to ${email} — they will be added as a judge when they create an account`
        : `${email} added as a judge`,
    }
  },

  removeJudge: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData = await request.formData()
    const userId   = formData.get('user_id')?.toString()
    if (!userId) return fail(400, { action: 'removeJudge', error: 'Missing user_id' })

    try {
      await removeJudge(supabase, params.id, userId)
    } catch {
      return fail(500, { action: 'removeJudge', error: 'Failed to remove judge' })
    }

    return { action: 'removeJudge', success: true }
  },

  cancelInvite: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData = await request.formData()
    const email    = formData.get('email')?.toString()
    if (!email) return fail(400, { action: 'cancelInvite', error: 'Missing email' })

    try {
      await removePendingInvite(supabase, params.id, email)
    } catch {
      return fail(500, { action: 'cancelInvite', error: 'Failed to cancel invite' })
    }

    return { action: 'cancelInvite', success: true }
  },

  addCategory: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData = await request.formData()
    const name     = formData.get('name')?.toString().trim()

    if (!name) return fail(400, { action: 'addCategory', error: 'Category name required' })

    try {
      await addCategory(supabase, params.id, name)
    } catch {
      return fail(500, { action: 'addCategory', error: 'Failed to add category' })
    }

    return { action: 'addCategory', success: true }
  },

  deleteCategory: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData   = await request.formData()
    const categoryId = formData.get('category_id')?.toString()
    if (!categoryId) return fail(400, { action: 'deleteCategory', error: 'Missing category_id' })

    try {
      await deleteCategory(supabase, categoryId)
    } catch {
      return fail(500, { action: 'deleteCategory', error: 'Failed to delete category' })
    }

    return { action: 'deleteCategory', success: true }
  },

  moveCategory: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData   = await request.formData()
    const categoryId = formData.get('category_id')?.toString()
    const direction  = formData.get('direction')?.toString() as 'up' | 'down' | undefined

    if (!categoryId) return fail(400, { action: 'moveCategory', error: 'Missing category_id' })
    if (direction !== 'up' && direction !== 'down') {
      return fail(400, { action: 'moveCategory', error: 'Invalid direction' })
    }

    try {
      await moveCategory(supabase, params.id, categoryId, direction)
    } catch {
      return fail(500, { action: 'moveCategory', error: 'Failed to reorder category' })
    }

    return { action: 'moveCategory', success: true }
  },

  deleteEvent: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const { event, fail: authFail } = await requireOrganizer(supabase, params, user.id)
    if (authFail) return authFail

    const formData    = await request.formData()
    const confirmation = formData.get('confirmation')?.toString().trim()

    if (confirmation !== event!.name) {
      return fail(400, { action: 'deleteEvent', error: 'Event name does not match.' })
    }

    try {
      await deleteEvent(supabase, params.id)
    } catch {
      return fail(500, { action: 'deleteEvent', error: 'Failed to delete event.' })
    }

    redirect(303, '/dashboard')
  },
}
