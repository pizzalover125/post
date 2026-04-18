import { redirect } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { getUserEvents } from '$lib/server/db/events'

export const load: PageServerLoad = async ({ locals: { safeGetSession, supabase } }) => {
  const { user } = await safeGetSession()
  if (!user) redirect(303, '/login')

  const events = await getUserEvents(supabase, user.id)
  return { events }
}
