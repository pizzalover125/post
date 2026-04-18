import { redirect, fail, error } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { getEvent } from '$lib/server/db/events'
import { getAttendeeProject, upsertProject } from '$lib/server/db/projects'
import { getEventMembership, getEventAttendees, setProjectMembers, getProjectMembers } from '$lib/server/db/members'

export const load: PageServerLoad = async ({ params, locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const event = await getEvent(supabase, params.id)
  if (!event) error(404, 'Event not found')

  const membership = await getEventMembership(supabase, params.id, user.id)
  if (!membership || membership.role !== 'attendee') error(403, 'You must join this event to submit a project.')

  if (event.status !== 'submissions_open') error(403, 'Submissions are not open.')

  const project = await getAttendeeProject(supabase, params.id, user.id)
  const teamMembers = project ? await getProjectMembers(supabase, project.id) : []
  const eventAttendees = await getEventAttendees(supabase, params.id)

  return { event, project, teamMembers, eventAttendees }
}

export const actions: Actions = {
  default: async ({ params, request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const event = await getEvent(supabase, params.id)
    if (!event || event.status !== 'submissions_open') return fail(400, { error: 'Submissions are not open.' })

    const membership = await getEventMembership(supabase, params.id, user.id)
    if (!membership || membership.role !== 'attendee') return fail(403, { error: 'Not an attendee.' })

    const data = await request.formData()
    const name = data.get('name')?.toString().trim()
    const description = data.get('description')?.toString().trim()
    const videoUrl = data.get('video_url')?.toString().trim()
    const githubUrl = data.get('github_url')?.toString().trim() || undefined
    const demoUrl = data.get('demo_url')?.toString().trim() || undefined
    const teamMemberIds = data.getAll('team_members').map((v) => v.toString())

    if (!name || !description || !videoUrl) {
      return fail(400, { error: 'Name, description, and video URL are required.' })
    }

    const existing = await getAttendeeProject(supabase, params.id, user.id)

    const project = await upsertProject(supabase, {
      id: existing?.id,
      eventId: params.id,
      submittedBy: user.id,
      name,
      description,
      videoUrl,
      githubUrl,
      demoUrl,
    })

    const validTeamIds = teamMemberIds.filter((id) => id !== user.id)
    await setProjectMembers(supabase, project.id, validTeamIds)

    redirect(303, `/events/${params.id}`)
  },
}
