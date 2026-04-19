import { redirect, fail } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { getEventByJoinCode } from '$lib/server/db/events'
import { getEventMembership, addAttendee } from '$lib/server/db/members'

export const load: PageServerLoad = async ({ locals: { safeGetSession } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')
  return {}
}

export const actions: Actions = {
  default: async ({ request, locals: { safeGetSession, supabase } }) => {
    const { user } = await safeGetSession()
    if (!user) redirect(303, '/login')

    const data = await request.formData()
    const code = data.get('code')?.toString().trim().toUpperCase()

    if (!code) return fail(400, { error: 'Please enter a join code.' })

    const event = await getEventByJoinCode(supabase, code)
    if (!event) return fail(400, { error: 'Invalid join code.' })

    if (event.status !== 'submissions_open') {
      return fail(400, { error: 'This event is no longer accepting participants.' })
    }

    const existing = await getEventMembership(supabase, event.id, user.id)
    if (existing) redirect(303, `/events/${event.id}`)

    await addAttendee(supabase, event.id, user.id)
    redirect(303, `/events/${event.id}`)
  },
}
