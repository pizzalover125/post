import { error } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { getProject } from '$lib/server/db/projects'
import { getProjectMembers } from '$lib/server/db/members'
import { getProfile } from '$lib/server/db/profiles'
import { getEvent } from '$lib/server/db/events'

export const load: PageServerLoad = async ({ params, locals: { supabase } }) => {
  const project = await getProject(supabase, params.id)
  if (!project) error(404, 'Project not found')

  const [event, submitter, teamMembers] = await Promise.all([
    getEvent(supabase, project.event_id),
    getProfile(supabase, project.submitted_by),
    getProjectMembers(supabase, project.id),
  ])

  return { project, event, submitter, teamMembers }
}
