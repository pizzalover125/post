import { error, fail, redirect } from '@sveltejs/kit'
import type { PageServerLoad, Actions } from './$types'
import { getProject, upsertProject, deleteProject } from '$lib/server/db/projects'
import { getProjectMembers } from '$lib/server/db/members'
import { getProfile } from '$lib/server/db/profiles'
import { getEvent } from '$lib/server/db/events'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const project = await getProject(supabase, params.id)
  if (!project) error(404, 'Project not found')

  const { user } = await safeGetSession()
  const [event, submitter, teamMembers] = await Promise.all([
    getEvent(supabase, project.event_id),
    getProfile(supabase, project.submitted_by),
    getProjectMembers(supabase, project.id),
  ])

  const isOwner = user?.id === project.submitted_by

  return { project, event, submitter, teamMembers, isOwner }
}

export const actions: Actions = {
  editProject: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const project = await getProject(supabase, params.id)
    if (!project) return fail(404, { action: 'editProject', error: 'Project not found' })
    if (project.submitted_by !== user.id) return fail(403, { action: 'editProject', error: 'Not your project' })

    const event = await getEvent(supabase, project.event_id)
    if (event?.status !== 'submissions_open') {
      return fail(400, { action: 'editProject', error: 'Submissions are closed' })
    }

    const formData    = await request.formData()
    const name        = formData.get('name')?.toString().trim()
    const description = formData.get('description')?.toString().trim()
    const videoUrl    = formData.get('video_url')?.toString().trim()
    const githubUrl   = formData.get('github_url')?.toString().trim()
    const demoUrl     = formData.get('demo_url')?.toString().trim()

    if (!name)     return fail(400, { action: 'editProject', error: 'Name is required' })
    if (!videoUrl) return fail(400, { action: 'editProject', error: 'Video URL is required' })

    try {
      await upsertProject(supabase, {
        id: params.id,
        eventId: project.event_id,
        submittedBy: user.id,
        name,
        description: description ?? '',
        videoUrl,
        githubUrl,
        demoUrl,
      })
    } catch {
      return fail(500, { action: 'editProject', error: 'Failed to save changes' })
    }

    return { action: 'editProject', success: true }
  },

  deleteProject: async ({ params, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const project = await getProject(supabase, params.id)
    if (!project) return fail(404, { error: 'Project not found' })
    if (project.submitted_by !== user.id) return fail(403, { error: 'Not your project' })

    const event = await getEvent(supabase, project.event_id)
    if (event?.status !== 'submissions_open') {
      return fail(400, { error: 'Submissions are closed' })
    }

    const eventId = project.event_id
    try {
      await deleteProject(supabase, params.id)
    } catch {
      return fail(500, { error: 'Failed to delete project' })
    }

    redirect(303, `/events/${eventId}`)
  },
}
