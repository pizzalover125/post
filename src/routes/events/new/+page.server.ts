import { redirect, fail } from '@sveltejs/kit'
import type { Actions, PageServerLoad } from './$types'
import { createEvent, addOrganizerToEvent } from '$lib/server/db/events'
import { generateJoinCode } from '$lib/utils/join-code'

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
    const name = data.get('name')?.toString().trim()
    const description = data.get('description')?.toString().trim()
    const date = data.get('date')?.toString()

    if (!name || !description || !date) {
      return fail(400, { error: 'All fields are required.' })
    }

    let joinCode: string
    let attempts = 0
    let event
    while (attempts < 10) {
      joinCode = generateJoinCode()
      try {
        event = await createEvent(supabase, {
          organizerId: user.id,
          name,
          description,
          date,
          joinCode: joinCode!,
        })
        break
      } catch {
        attempts++
        if (attempts === 10) return fail(500, { error: 'Could not generate unique join code.' })
      }
    }

    await addOrganizerToEvent(supabase, event!.id, user.id)
    redirect(303, `/events/${event!.id}/manage`)
  },
}
